"use client";

type Student = {
  kind: "student" | "guest";
  studentId: string;
  name: string;
  schoolId: string;
  classId: string | null;
  className?: string | null;
  studentNumber?: string | null;
  group?: unknown;
};

let student: Student | null = null;
let confirmed = false;
let version = 0;
let pending: AbortController | undefined;
let lastSnapshot: string | undefined;
let users = 0;

export function lessonRoot(): URL {
  const mounted = location.pathname.match(/^\/lesson-app\/[^/]+(?:\/_teacher\/[^/]+)?(?:\/|$)/);
  if (mounted) return new URL(mounted[0].replace(/\/$/, "") + "/", location.origin);
  const configured = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  return new URL(configured + "/", location.origin);
}

function stable(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
  const record = value as Record<string, unknown>;
  return "{" + Object.keys(record).sort().map((key) => JSON.stringify(key) + ":" + stable(record[key])).join(",") + "}";
}

export function getLessonIdentity() {
  return { confirmed, student };
}

export async function refreshLessonIdentity() {
  const current = ++version;
  pending?.abort();
  const controller = new AbortController();
  pending = controller;
  student = null;
  confirmed = false;
  try {
    const response = await fetch(new URL("_identity", lessonRoot()), {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("identity_unavailable");
    const snapshot = await response.json();
    if (current !== version) return getLessonIdentity();
    student = snapshot.student ?? null;
    confirmed = true;
  } catch {
    if (current === version) {
      student = null;
      confirmed = false;
    }
  }
  return getLessonIdentity();
}

function receiveIdentity(event: MessageEvent) {
  if (event.source !== window.parent || event.origin !== location.origin) return;
  if (event.data?.type !== "rdfz:lesson-identity-changed") return;
  const key = stable(event.data.student ?? null);
  if (key === lastSnapshot) return;
  lastSnapshot = key;
  void refreshLessonIdentity();
}

export function initializeLessonIdentity() {
  users++;
  if (users === 1) {
    window.addEventListener("message", receiveIdentity);
    void refreshLessonIdentity();
  }
  return () => {
    users--;
    if (users === 0) {
      window.removeEventListener("message", receiveIdentity);
      pending?.abort();
      version++;
      student = null;
      confirmed = false;
      lastSnapshot = undefined;
    }
  };
}

// Call only in a user-initiated handler. The user retries the operation after login.
export function requestLessonLogin() {
  window.frameElement?.dispatchEvent(new CustomEvent("rdfz:lesson-identity"));
}

export function requireLessonStudent() {
  if (confirmed && student) return student;
  requestLessonLogin();
  return null;
}
