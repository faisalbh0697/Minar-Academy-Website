"use client";

import { courseLessonHref } from "@/lib/courseLessonNav";

export function readLessonIdFromLocation(): number | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("lesson");
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export function writeLessonUrl(
  courseSlug: string,
  lessonId: number | null,
  mode: "push" | "replace"
): void {
  const url = courseLessonHref(courseSlug, lessonId);
  const state = { lessonId };
  if (mode === "push") window.history.pushState(state, "", url);
  else window.history.replaceState(state, "", url);
}

export function lastOpenedLessonKey(studentId: string, courseSlug: string): string {
  return `last-lesson:${studentId}:${courseSlug}`;
}

export function readLastOpenedLessonId(
  studentId: string,
  courseSlug: string
): number | null {
  if (typeof window === "undefined" || !studentId) return null;
  try {
    const raw = localStorage.getItem(lastOpenedLessonKey(studentId, courseSlug));
    const id = Number(raw);
    return Number.isFinite(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function writeLastOpenedLessonId(
  studentId: string,
  courseSlug: string,
  lessonId: number
): void {
  if (typeof window === "undefined" || !studentId || lessonId <= 0) return;
  try {
    localStorage.setItem(
      lastOpenedLessonKey(studentId, courseSlug),
      String(lessonId)
    );
  } catch {
    // Private mode / quota.
  }
}
