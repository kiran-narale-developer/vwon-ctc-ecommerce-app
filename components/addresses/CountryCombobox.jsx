"use client";

import { useId, useMemo, useState } from "react";
import { filterCountries } from "@/lib/addresses/countries";

export default function CountryCombobox({
  id = "country",
  name = "country",
  value,
  onChange,
  error,
  testId = "address-country",
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const typedValue = String(value || "");
  const matches = useMemo(() => filterCountries(typedValue), [typedValue]);
  const showSuggestions = open && typedValue.trim().length > 0 && matches.length > 0;

  function selectCountry(country) {
    onChange(country);
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(matches.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open && matches[activeIndex]) {
      event.preventDefault();
      selectCountry(matches[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="country-combobox">
      <label htmlFor={id}>Country</label>
      <div className="country-input-wrap">
        <input
          id={id}
          name={name}
          value={typedValue}
          autoComplete="off"
          role="combobox"
          aria-expanded={showSuggestions}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          data-testid={testId}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(event.target.value.trim().length > 0);
            setActiveIndex(0);
          }}
          onFocus={() => {
            if (typedValue.trim()) {
              setOpen(true);
            }
          }}
          onBlur={() => {
            window.setTimeout(() => setOpen(false), 120);
          }}
          onKeyDown={handleKeyDown}
        />
        {showSuggestions ? (
          <ul id={listId} className="country-list" role="listbox">
            {matches.map((country, index) => (
              <li key={country} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={country === typedValue || index === activeIndex}
                  className={index === activeIndex ? "is-active" : undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectCountry(country)}
                >
                  {country}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
