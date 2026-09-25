"use client";

import { useRef } from "react";

import type { AyiLineItem, AyiNumericValue } from "@/components/ayi/types";

interface AddItemsListProps {
  id: string;
  label: string;
  items: AyiLineItem[];
  onChange: (items: AyiLineItem[]) => void;
  onTotalChange?: (total: AyiNumericValue) => void;
  suggestions?: string[];
  currencySymbol?: string;
  addLabel?: string;
  helpText?: string;
  maxItems?: number;
}

function newItem(id: string, label = ""): AyiLineItem {
  return { id, label, value: null };
}

function totalItems(items: AyiLineItem[]): number {
  return items.reduce((sum, item) => sum + (item.value ?? 0), 0);
}

export default function AddItemsList({
  id,
  label,
  items,
  onChange,
  onTotalChange,
  suggestions = [],
  currencySymbol = "$",
  addLabel = "Add another item",
  helpText,
  maxItems = 12,
}: AddItemsListProps) {
  const total = totalItems(items);
  const nextItemId = useRef(0);

  function publish(nextItems: AyiLineItem[]) {
    onChange(nextItems);
    onTotalChange?.({ value: totalItems(nextItems), source: "itemized" });
  }

  function addItem(labelText = "") {
    if (items.length >= maxItems) return;
    nextItemId.current += 1;
    publish([...items, newItem(`${id}-${items.length}-${nextItemId.current}`, labelText)]);
  }

  function updateItem(itemId: string, patch: Partial<AyiLineItem>) {
    publish(items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)));
  }

  function removeItem(itemId: string) {
    publish(items.filter((item) => item.id !== itemId));
  }

  return (
    <fieldset className="ayi-items-list">
      <legend>{label}</legend>
      {helpText && <p className="ayi-field-help">{helpText}</p>}

      {suggestions.length > 0 && (
        <div className="ayi-item-suggestions" aria-label="Common items">
          {suggestions.map((suggestion) => (
            <button
              type="button"
              className="ayi-item-suggestion"
              onClick={() => addItem(suggestion)}
              disabled={items.length >= maxItems}
              key={suggestion}
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}

      <div className="ayi-item-rows">
        {items.map((item, index) => (
          <div className="ayi-item-row" key={item.id}>
            <label className="ayi-sr-only" htmlFor={`${item.id}-label`}>
              Item {index + 1} name
            </label>
            <input
              id={`${item.id}-label`}
              type="text"
              value={item.label}
              placeholder="What is it?"
              onChange={(event) => updateItem(item.id, { label: event.target.value })}
            />
            <div className="ayi-item-value">
              <span aria-hidden="true">{currencySymbol}</span>
              <label className="ayi-sr-only" htmlFor={`${item.id}-value`}>
                Item {index + 1} amount
              </label>
              <input
                id={`${item.id}-value`}
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                value={item.value ?? ""}
                placeholder="0"
                onChange={(event) => {
                  const parsed = event.target.value === "" ? null : Number(event.target.value);
                  updateItem(item.id, {
                    value: parsed !== null && Number.isFinite(parsed) ? parsed : null,
                  });
                }}
              />
            </div>
            <button
              type="button"
              className="ayi-item-remove"
              onClick={() => removeItem(item.id)}
              aria-label={`Remove ${item.label || `item ${index + 1}`}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="ayi-items-footer">
        <button
          type="button"
          className="btn btn-ghost btn-inline"
          onClick={() => addItem()}
          disabled={items.length >= maxItems}
        >
          + {addLabel}
        </button>
        <p className="ayi-items-total" aria-live="polite">
          <span>Total</span>
          <strong>
            {currencySymbol}
            {total.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </strong>
          <span className="ayi-source-badge ayi-source-badge-itemized">Added from your list</span>
        </p>
      </div>
    </fieldset>
  );
}
