import { createHmac, timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

import { PRODUCTS_TAG } from "@/lib/commerce";

/**
 * Shopify webhook endpoint: refreshes cached catalog data when products change.
 *
 * In Shopify admin → Settings → Notifications → Webhooks, point
 * "Product creation / update / deletion" at https://<your-site>/api/revalidate
 * and put the webhook signing secret in SHOPIFY_WEBHOOK_SECRET.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) {
    return Response.json({ error: "SHOPIFY_WEBHOOK_SECRET is not set" }, { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get("x-shopify-hmac-sha256") ?? "";
  const digest = createHmac("sha256", secret).update(body, "utf8").digest("base64");

  const valid =
    signature.length === digest.length &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
  if (!valid) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  const topic = request.headers.get("x-shopify-topic") ?? "";
  if (topic.startsWith("products/")) {
    revalidateTag(PRODUCTS_TAG, "max");
  }

  return Response.json({ revalidated: true, topic });
}
