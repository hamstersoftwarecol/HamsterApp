import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-brand text-brand-on hover:brightness-110 active:brightness-95",
  secondary: "border border-line bg-surface-000 text-ink hover:bg-surface-100",
  ghost: "text-brand hover:bg-brand-soft",
};

export const Button = ({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${className}`}
    {...props}
  />
);
