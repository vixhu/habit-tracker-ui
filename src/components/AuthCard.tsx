import type { ReactNode } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";

export default function AuthCard({
  title,
  children,
  alternate,
}: {
  title: string;
  children: ReactNode;
  alternate?: { href: string; text: string; label: string };
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <Card className="w-full max-w-[420px] bg-surface p-6">
        <h1 className="mb-6 text-[32px] font-medium leading-none tracking-[-0.8px]">{title}</h1>
        {children}
        {alternate ? (
          <p className="mt-4 text-[14px] text-text">
            {alternate.text}{" "}
            <Link href={alternate.href} className="underline">
              {alternate.label}
            </Link>
          </p>
        ) : null}
      </Card>
    </main>
  );
}
