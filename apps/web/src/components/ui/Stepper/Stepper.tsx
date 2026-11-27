type StepperProps = {
  label: string;
  hint?: string;
  value: number;
  canDecrement: boolean;
  canIncrement: boolean;
  onDecrement: () => void;
  onIncrement: () => void;
};

const stepButton =
  "flex size-9 items-center justify-center rounded-full border border-line text-lg font-semibold text-brand transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:text-ink-secondary disabled:opacity-40";

export const Stepper = ({ label, hint, value, canDecrement, canIncrement, onDecrement, onIncrement }: StepperProps) => (
  <div className="flex items-center justify-between gap-4 py-2">
    <div>
      <p className="font-semibold">{label}</p>
      {hint && <p className="text-sm text-ink-secondary">{hint}</p>}
    </div>
    <div className="flex items-center gap-3">
      <button type="button" className={stepButton} onClick={onDecrement} disabled={!canDecrement} aria-label={`Quitar ${label.toLowerCase()}`}>
        −
      </button>
      <span className="w-5 text-center font-mono tabular-nums" aria-live="polite" aria-label={`${value} ${label.toLowerCase()}`}>
        {value}
      </span>
      <button type="button" className={stepButton} onClick={onIncrement} disabled={!canIncrement} aria-label={`Agregar ${label.toLowerCase()}`}>
        +
      </button>
    </div>
  </div>
);
