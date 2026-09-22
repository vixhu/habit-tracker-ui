import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const variants = {
  primary: "border-transparent bg-primary text-on-primary hover:bg-accent-hover",
  ghost: "border-border bg-transparent text-text hover:bg-surface-2",
  danger: "border-transparent bg-text text-on-primary hover:bg-text",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  href?: string;
  children: ReactNode;
};

const classNameFor = (variant: keyof typeof variants, className?: string) =>
  [
    "inline-flex items-center justify-center gap-2 border px-5 text-[15px] font-medium leading-none",
    "min-h-10 rounded-full transition-colors duration-150 max-md:min-h-11",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

export default function Button({ variant = "primary", href, className, children, type = "button", ...props }: Props) {
  const classes = classNameFor(variant, className);
  if (href) {
    return (
      <Link href={href} className={classes}>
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
