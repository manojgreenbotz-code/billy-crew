"use client";

import { useMemo, useState } from "react";

import { formatMoney } from "@/lib/commerce/format";
import type { Product } from "@/lib/commerce/types";

import { useCart } from "./CartProvider";
import styles from "./AddToCart.module.css";

export function AddToCart({ product }: { product: Product }) {
  const { addItem, isPending, error } = useCart();

  // Start with the first in-stock value of every option.
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const firstAvailable = product.variants.find((v) => v.availableForSale) ?? product.variants[0];
    return Object.fromEntries(firstAvailable?.selectedOptions.map((o) => [o.name, o.value]) ?? []);
  });

  const variant = useMemo(
    () =>
      product.variants.find((v) => v.selectedOptions.every((o) => selected[o.name] === o.value)) ??
      null,
    [product.variants, selected],
  );

  const isAvailable = (name: string, value: string) =>
    product.variants.some(
      (v) =>
        v.availableForSale &&
        v.selectedOptions.every((o) => (o.name === name ? o.value === value : selected[o.name] === o.value)),
    );

  const canAdd = !!variant?.availableForSale && !isPending;

  return (
    <div className={styles.wrap}>
      {variant && (
        <p className={styles.price}>
          {formatMoney(variant.price)}
          {variant.compareAtPrice && <s>{formatMoney(variant.compareAtPrice)}</s>}
        </p>
      )}

      {product.options.map((option) => (
        <fieldset key={option.id} className={styles.option}>
          <legend>{option.name}</legend>
          <div className={styles.values}>
            {option.values.map((value) => {
              const available = isAvailable(option.name, value);
              const active = selected[option.name] === value;
              return (
                <button
                  key={value}
                  type="button"
                  className={styles.value}
                  aria-pressed={active}
                  disabled={!available}
                  onClick={() => setSelected((s) => ({ ...s, [option.name]: value }))}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <button
        type="button"
        className={styles.add}
        disabled={!canAdd}
        onClick={() => variant && addItem(variant.id)}
      >
        {isPending ? "Adding…" : variant?.availableForSale ? "Add to bag" : "Sold out"}
      </button>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
