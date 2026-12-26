import { normalizeMediaUrl } from "@/lib/mediaUrl";

export type LessonMaterialDisposition = "inline" | "attachment";

export function resolveLessonMaterialUrl(
  filePath: string | null | undefined
): string | null {
  if (!filePath?.trim()) return null;
  return normalizeMediaUrl(filePath) ?? filePath.trim();
}

export function lessonMaterialProxyUrl(
  filePath: string,
  disposition: LessonMaterialDisposition,
  fileName?: string
): string | null {
  const fileUrl = resolveLessonMaterialUrl(filePath);
  if (!fileUrl) return null;

  const params = new URLSearchParams({
    url: fileUrl,
    disposition,
  });
  if (fileName?.trim()) {
    params.set("filename", fileName.trim());
  }
  return `/api/lesson-file?${params.toString()}`;
}

export function viewLessonMaterial(filePath: string, fileName?: string): void {
  const href = lessonMaterialProxyUrl(filePath, "inline", fileName);
  if (!href) return;
  window.open(href, "_blank", "noopener,noreferrer");
}

export function downloadLessonMaterialFile(
  filePath: string,
  fileName: string
): void {
  const href = lessonMaterialProxyUrl(filePath, "attachment", fileName);
  if (!href) {
    throw new Error("Missing material URL");
  }

  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = fileName.trim() || "lesson-material";
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
