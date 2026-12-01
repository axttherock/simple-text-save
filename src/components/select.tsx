// Branded dropdown that replaces the browser's grey menu: ivory panel, ink border, oxblood tick on the chosen option.
// Follows the WAI-ARIA "select-only combobox" pattern: keyboard (arrows, Home/End, Enter/Space, Esc, Tab, type-ahead),
// screen-reader labels and values, and a hidden input so it still submits inside a <form>.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type SelectOption = string | { value: string; label: string };

const norm = (o: SelectOption) => (typeof o === "string" ? { value: o, label: o } : o);

export function Select({
  id,
  name,
  value,
  onChange,
  options,
  labelId,
  placeholder = "Choose one",
  invalid,
  describedBy,
  required,
}: {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  labelId: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  required?: boolean;
}) {
  const auto = useId();
  const boxId = id ?? `sel-${auto}`;
  const listId = `${boxId}-list`;
  const opts = options.map(norm);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", t: 0 });
  const selectedIndex = opts.findIndex((o) => o.value === value);
  const current = selectedIndex >= 0 ? opts[selectedIndex] : null;

  const openList = (start = selectedIndex >= 0 ? selectedIndex : 0) => {
    const r = box.current?.getBoundingClientRect();
    setUp(!!r && window.innerHeight - r.bottom < 280 && r.top > window.innerHeight - r.bottom);
    setActive(start);
    setOpen(true);
  };
  const choose = (k: number) => {
    const o = opts[k];
    if (o) onChange(o.value);
    setOpen(false);
    box.current?.focus({ preventScroll: true });
  };

  // Close on a tap or click outside.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-k="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = opts.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        openList(e.key === "End" ? last : e.key === "Home" ? 0 : undefined);
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); setActive((a) => Math.min(last, a + 1)); return;
      case "ArrowUp": e.preventDefault(); setActive((a) => Math.max(0, a - 1)); return;
      case "Home": e.preventDefault(); setActive(0); return;
      case "End": e.preventDefault(); setActive(last); return;
      case "PageDown": e.preventDefault(); setActive((a) => Math.min(last, a + 8)); return;
      case "PageUp": e.preventDefault(); setActive((a) => Math.max(0, a - 8)); return;
      case "Enter": case " ": e.preventDefault(); choose(active); return;
      case "Escape": e.preventDefault(); setOpen(false); return;
      case "Tab": choose(active); return;
    }
    // Type-ahead: jump to the first option starting with the typed letters.
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.t < 600 ? typed.current.text : "") + e.key.toLowerCase(), t: now };
      const hit = opts.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <div className={`ui-select${open ? " is-open" : ""}`} ref={root}>
      {name && <input type="hidden" name={name} value={value} required={required} />}
      <div
        ref={box}
        id={boxId}
        role="combobox"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${boxId}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        className={`ui-select-btn${current ? "" : " is-empty"}`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKey}
      >
        <span>{current ? current.label : placeholder}</span>
        <span className="ui-select-chev" aria-hidden="true" />
      </div>
      {open && (
        <ul ref={list} id={listId} role="listbox" aria-labelledby={labelId} className={`ui-select-list${up ? " is-up" : ""}`} tabIndex={-1}>
          {opts.map((o, k) => (
            <li
              key={o.value}
              id={`${boxId}-o${k}`}
              data-k={k}
              role="option"
              aria-selected={o.value === value}
              className={`ui-select-opt${k === active ? " is-active" : ""}`}
              onPointerEnter={() => setActive(k)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(k)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
