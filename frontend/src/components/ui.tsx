import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 min-h-12 rounded-full px-6 py-3 font-label text-label-lg transition-colors duration-state-change disabled:opacity-50 disabled:pointer-events-none";

const variants = {
  primary: "bg-teal text-light-on-secondary hover:bg-light-secondary-container hover:text-navy shadow-sm",
  secondary:
    "border border-navy bg-light-surface-container text-navy hover:bg-soft-gray",
  danger: "bg-brand-red text-white hover:bg-status-red-text",
  ghost: "text-navy hover:bg-soft-gray",
  amber: "bg-amber text-on-amber hover:brightness-95 shadow-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  icon?: string;
  full?: boolean;
}

export function Button({
  variant = "primary",
  icon,
  full,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${buttonBase} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} className="text-title-md" />}
      {children}
    </button>
  );
}

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: keyof typeof variants;
  icon?: string;
  full?: boolean;
}

export function LinkButton({
  href,
  variant = "primary",
  icon,
  full,
  className = "",
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={`${buttonBase} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} className="text-title-md" />}
      {children}
    </Link>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl bg-light-surface-container border border-light-outline-variant p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        {eyebrow && (
          <span className="font-label text-label-md text-teal uppercase tracking-wide">
            {eyebrow}
          </span>
        )}
        <h1 className="font-headline text-headline-lg text-navy text-balance">{title}</h1>
        {subtitle && <p className="font-body text-body-md text-light-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-light-outline bg-light-surface-container-low px-6 py-12 text-center">
      <span className="w-14 h-14 rounded-full bg-soft-gray flex items-center justify-center">
        <Icon name={icon} className="text-headline-md text-light-on-surface-variant" />
      </span>
      <h3 className="font-title text-title-md text-navy">{title}</h3>
      {description && (
        <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function LoadingState({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-light-on-surface-variant">
      <span className="w-8 h-8 rounded-full border-2 border-light-outline border-t-teal animate-spin" />
      <span className="font-body text-body-sm">{label}</span>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-status-red-bg text-status-red-text px-4 py-3">
      <Icon name="error" className="text-title-md shrink-0" />
      <p className="font-body text-body-sm">{message}</p>
    </div>
  );
}

export function SuccessBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-status-green-bg text-status-green-text px-4 py-3">
      <Icon name="check_circle" className="text-title-md shrink-0" />
      <p className="font-body text-body-sm">{message}</p>
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-label-md text-navy">{label}</span>
      {children}
      {hint && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full min-h-12 rounded-DEFAULT border border-light-outline bg-light-surface-container px-4 py-2.5 font-body text-body-md text-charcoal placeholder:text-light-on-surface-variant focus:border-teal focus-visible:ring-2 focus-visible:ring-teal focus:outline-none";

export const textareaClass = `${inputClass} min-h-28 resize-y py-3`;
