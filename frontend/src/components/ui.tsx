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
  "inline-flex items-center justify-center gap-2 min-h-11 rounded-full px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:pointer-events-none";

const primaryCls =
  "bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm";

const variants = {
  primary: primaryCls,
  secondary:
    "border border-light-outline-variant bg-light-surface-container text-light-primary hover:bg-accent-soft",
  danger: "bg-brand-red text-white hover:brightness-90 shadow-sm",
  ghost: "text-light-primary hover:bg-accent-soft",
  amber: primaryCls,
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
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`rounded-lg bg-gradient-to-b from-light-surface-container to-light-surface-container-low border border-light-outline-variant p-5 shadow-card ${
        interactive ? "card-lift" : ""
      } ${className}`}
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
    <header className="flex flex-col gap-gutter-lg border-b border-light-outline-variant pb-gutter-lg sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col items-start gap-gutter-sm max-w-2xl">
        {eyebrow && (
          <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 font-label text-label-sm text-light-primary">
            {eyebrow}
          </span>
        )}
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{subtitle}</p>
        )}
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
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-light-outline bg-light-surface-container-low px-6 py-12 text-center">
      <span className="w-14 h-14 rounded-full bg-accent-soft flex items-center justify-center">
        <Icon name={icon} className="text-headline-md text-accent" />
      </span>
      <h3 className="font-title text-title-md text-light-primary">{title}</h3>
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
      <span className="w-8 h-8 rounded-full border-2 border-light-outline-variant border-t-accent animate-spin" />
      <span className="font-body text-body-sm">{label}</span>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-md bg-status-red-bg text-status-red-text px-4 py-3">
      <Icon name="error" className="text-title-md shrink-0" />
      <p className="font-body text-body-sm">{message}</p>
    </div>
  );
}

export function SuccessBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-md bg-status-green-bg text-status-green-text px-4 py-3">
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
      <span className="font-label text-label-sm text-light-on-surface">{label}</span>
      {children}
      {hint && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-accent focus:bg-light-surface-container focus:outline-none focus:ring-2 focus:ring-accent";

export const textareaClass = `${inputClass} min-h-28 resize-y py-3`;
