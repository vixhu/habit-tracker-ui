import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const variants = {
  primary: "border-[#1c1917] bg-[#fde047] text-[#1c1917] shadow-[3px_3px_0_#1c1917] hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_#1c1917]",
  ghost: "border-[#1c1917] bg-white text-[#1c1917] shadow-[3px_3px_0_#1c1917] hover:-translate-x-px hover:-translate-y-px",
  danger: "border-[#1c1917] bg-[#1c1917] text-white shadow-[3px_3px_0_#1c1917] hover:bg-[#fde047] hover:text-[#1c1917]",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  href?: string;
  children: ReactNode;
};

const classNameFor = (variant: keyof typeof variants, className?: string) =>
  [
    "inline-flex h-11 items-center justify-center gap-2 border-2 px-5 text-[14px] font-bold leading-none",
    "rounded-xl transition duration-150",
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
