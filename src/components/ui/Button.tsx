import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const variants = {
  primary: "border-[#1a1412] bg-[#1a1412] text-white hover:border-[#33302e] hover:bg-[#33302e]",
  ghost: "border-black/25 bg-transparent text-[#1a1412] hover:bg-black/5",
  danger: "border-[#481f16] bg-[#210e0a] text-white hover:bg-[#481f16]",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  href?: string;
  children: ReactNode;
};

const classNameFor = (variant: keyof typeof variants, className?: string) =>
  [
    "inline-flex h-11 items-center justify-center gap-2 border px-5 text-[14px] font-medium leading-none",
    "rounded-full transition-colors duration-150",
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
