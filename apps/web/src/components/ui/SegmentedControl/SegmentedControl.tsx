type Option<Value extends string> = { value: Value; label: string };

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

/** Grupo de radios con apariencia de pestañas: accesible con teclado y lector de pantalla. */
export const SegmentedControl = <Value extends string>({ label, options, value, onChange }: SegmentedControlProps<Value>) => (
  <fieldset className="inline-flex rounded-full border border-line bg-surface-100 p-1">
    <legend className="sr-only">{label}</legend>
    {options.map((option) => (
      <label
        key={option.value}
        className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${
          option.value === value ? "bg-brand text-brand-on" : "text-ink-secondary hover:text-ink"
        }`}
      >
        <input
          type="radio"
          className="sr-only"
          name={label}
          value={option.value}
          checked={option.value === value}
          onChange={() => onChange(option.value)}
        />
        {option.label}
      </label>
    ))}
  </fieldset>
);
