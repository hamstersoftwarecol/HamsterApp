"use client";

import { searchPlaces, type Place } from "@hamsterapp/core-places";
import { formatPlaceLabel } from "@hamsterapp/feature-flight-search";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

type PlaceComboboxProps = {
  label: string;
  placeholder: string;
  value: Place | null;
  onChange: (place: Place | null) => void;
  error?: string;
};

/** Autocompletado de ciudades y aeropuertos (HU-002), con el patrón ARIA de combobox. */
export const PlaceCombobox = ({ label, placeholder, value, onChange, error }: PlaceComboboxProps) => {
  const id = useId();
  const listId = `${id}-lista`;
  const errorId = `${id}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  const results = useMemo(() => searchPlaces(query), [query]);
  const showList = isOpen && query.trim().length >= 2;
  const inputValue = isEditing ? query : value ? formatPlaceLabel(value) : "";

  const select = (place: Place) => {
    onChange(place);
    setIsEditing(false);
    setIsOpen(false);
    setQuery("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!showList) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      const place = results[activeIndex];
      if (place) {
        event.preventDefault();
        select(place);
      }
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor={id} className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[activeIndex] ? `${listId}-${activeIndex}` : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        placeholder={placeholder}
        value={inputValue}
        onFocus={(event) => {
          setIsEditing(true);
          setQuery("");
          setIsOpen(true);
          event.currentTarget.select();
        }}
        onBlur={() => {
          setIsEditing(false);
          setIsOpen(false);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className={`w-full rounded-sm border bg-surface-000 px-3 py-3 text-base font-semibold text-ink placeholder:font-normal placeholder:text-ink-secondary ${
          error ? "border-danger-ink" : "border-line"
        }`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-danger-ink">
          {error}
        </p>
      )}
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-80 overflow-auto rounded-md border border-line bg-surface-000 py-1 shadow-lg"
        >
          {results.length === 0 && (
            <li className="px-3 py-3 text-sm text-ink-secondary">No encontramos ese lugar. Prueba con la ciudad o el código del aeropuerto.</li>
          )}
          {results.map((place, index) => (
            <li
              key={`${place.type}-${place.code}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => {
                event.preventDefault();
                select(place);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 ${
                index === activeIndex ? "bg-brand-soft" : ""
              } ${place.type === "airport" && place.cityGroup ? "pl-7" : ""}`}
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {place.type === "city" ? `${place.cityName} · Todos los aeropuertos` : place.cityName}
                </span>
                <span className="block truncate text-sm text-ink-secondary">
                  {place.type === "city" ? place.countryName : `${place.name}, ${place.countryName}`}
                </span>
              </span>
              <span className="shrink-0 font-mono text-sm font-semibold text-ink-secondary">{place.code}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
