"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { hand } from "@/components/tick-font";
import { bootHeytickLanding } from "./boot";
import { heytickMarkup } from "./markup";
import "./landing.css";

function isAppHref(href: string) {
  return href === "/login" || href.startsWith("/login?") || href === "/register" || href.startsWith("/register?");
}

export default function HeytickLanding() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    router.prefetch("/login");
    router.prefetch("/register");
    return bootHeytickLanding((href) => router.push(href));
  }, [router]);

  return (
    <div
      ref={rootRef}
      className={`heytick-root antialiased selection:bg-yellow-200 selection:text-stone-900 ${hand.variable}`}
      onClick={(event) => {
        const link = (event.target as HTMLElement).closest("a");
        if (!link) return;
        const href = link.getAttribute("href");
        if (!href || !isAppHref(href)) return;
        event.preventDefault();
        router.push(href);
      }}
      dangerouslySetInnerHTML={{ __html: heytickMarkup }}
    />
  );
}
