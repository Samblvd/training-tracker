"use client";

import { useLayoutEffect } from "react";
import { initializeLessonIdentity, lessonRoot } from "@/lib/lesson-identity";

export function LessonIntegration() {
  useLayoutEffect(() => {
    const disposeIdentity = initializeLessonIdentity();
    const configuredBase = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
    const root = lessonRoot();

    const normalize = (anchor: HTMLAnchorElement) => {
      const raw = anchor.getAttribute("href");
      if (!raw) return false;
      const url = new URL(raw, document.baseURI);
      if (url.origin !== location.origin) return false;
      let target: string | undefined;
      if (url.pathname === `${configuredBase}/settings` || url.pathname === `${configuredBase}/settings/`) {
        target = "settings/index.html";
      } else if (url.pathname === `${configuredBase}/` || url.pathname === configuredBase) {
        target = "index.html";
      }
      if (target) {
        const destination = new URL(target, root);
        destination.search = url.search;
        destination.hash = url.hash;
        anchor.setAttribute("href", destination.href);
        anchor.dataset.lessonNavigation = "true";
      }
      return anchor.dataset.lessonNavigation === "true";
    };

    const updateLinks = () => {
      document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(normalize);
    };
    updateLinks();
    const observer = new MutationObserver(updateLinks);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["href"],
    });

    // Use the mounted anchor's real HTML destination instead of Next's client route.
    const navigate = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (anchor instanceof HTMLAnchorElement && normalize(anchor)) {
        event.stopPropagation();
      }
    };
    document.addEventListener("click", navigate, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("click", navigate, true);
      disposeIdentity();
    };
  }, []);
  return null;
}
