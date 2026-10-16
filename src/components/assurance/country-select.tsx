import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { COUNTRIES, type CountryPrice } from "@/lib/country-pricing";

export function CountrySelect({ value, onChange }: { value: CountryPrice; onChange: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => COUNTRIES.findIndex((c) => c.code === value.code));
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      list.current?.focus();
      list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, active]);

  function openList() {
    setActive(Math.max(0, COUNTRIES.findIndex((c) => c.code === value.code)));
    setOpen(true);
  }
  function pick(i: number) {
    onChange(COUNTRIES[i].code);
    setOpen(false);
    button.current?.focus();
  }
  function typeahead(key: string) {
    const now = Date.now();
    typed.current.text = (now - typed.current.at > 700 ? "" : typed.current.text) + key.toLowerCase();
    typed.current.at = now;
    const i = COUNTRIES.findIndex((c) => c.name.toLowerCase().startsWith(typed.current.text));
    if (i >= 0) setActive(i);
  }
  function onButtonKey(e: KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      openList();
      typeahead(e.key);
    }
  }
  function onListKey(e: KeyboardEvent) {
    const last = COUNTRIES.length - 1;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(last, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(last); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); button.current?.focus(); }
    else if (e.key === "Tab") { setOpen(false); }
    else if (e.key.length === 1 && /\S/.test(e.key)) { typeahead(e.key); }
  }

  return (
    <div className="a-cs" ref={root}>
      <span className="a-cs-label" id={`${id}-label`}>Prices for</span>
      <button
        ref={button}
        type="button"
        id="country"
        className="a-cs-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onButtonKey}
      >
        <span id={`${id}-value`}>
          <span aria-hidden="true">{value.flag}</span> {value.name} <code>{value.currency}</code>
        </span>
        <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      {open && (
        <ul
          ref={list}
          className="a-cs-list"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-o${active}`}
          onKeyDown={onListKey}
        >
          {COUNTRIES.map((c, i) => {
            const selected = c.code === value.code;
            return (
              <li
                key={c.code}
                id={`${id}-o${i}`}
                data-i={i}
                data-code={c.code}
                role="option"
                aria-selected={selected}
                className={`${selected ? "is-sel" : ""}${i === active ? " is-active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(i)}
              >
                <span className="a-cs-flag" aria-hidden="true">{c.flag}</span>
                <span className="a-cs-name">{c.name}</span>
                <code>{c.currency}</code>
                <span className="a-cs-check" aria-hidden="true">{selected ? "✓" : ""}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
