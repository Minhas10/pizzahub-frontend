import Link from "next/link";
import clsx from "clsx";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--color-primary)] text-[var(--color-cream)] hover:bg-[var(--color-primary-dark)] active:scale-[0.98] shadow-sm",
  secondary:
    "border-2 border-[var(--color-secondary)] text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-cream)] dark:border-[var(--color-cream)]/45 dark:text-[var(--color-cream)] dark:hover:bg-[var(--color-secondary)] dark:hover:text-[var(--color-cream)] active:scale-[0.98]",
  outline:
    "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] active:scale-[0.98]",
  ghost:
    "text-[var(--color-text)] hover:bg-[var(--color-border)]/45 active:scale-[0.98]",
};

const SIZE_CLASSES = {
  sm: "px-4 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3 text-base",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  type = "button",
  className = "",
  ...props
}) {
  const classes = clsx(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
