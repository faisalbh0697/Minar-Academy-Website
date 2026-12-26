import { downloadLessonMaterialFile } from "@/lib/lessonMaterial";
import { publicApiBaseUrl, publicAppKey } from "@/lib/publicEnv";

type DownloadLessonResourceInput = {
  courseSlug: string;
  lessonId: number;
  resourceId: number;
  filePath: string;
  fileName: string;
  accessToken?: string | null;
};

function triggerBlobDownload(blob: Blob, fileName: string) {
  const objectUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName.trim() || "lesson-material";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(objectUrl);
}

async function downloadFromApi(
  input: DownloadLessonResourceInput
): Promise<boolean> {
  const token = input.accessToken?.trim();
  if (!token || !publicApiBaseUrl || !publicAppKey) return false;
  if (!input.courseSlug || !input.lessonId || !input.resourceId) return false;

  const endpoint = `${publicApiBaseUrl}/course/${encodeURIComponent(
    input.courseSlug
  )}/lessons/${input.lessonId}/resources/${input.resourceId}/download`;

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      "app-key": publicAppKey,
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 404) return false;
  if (!response.ok) {
    throw new Error("Download failed");
  }

  triggerBlobDownload(await response.blob(), input.fileName);
  return true;
}

export async function downloadLessonResource(
  input: DownloadLessonResourceInput
): Promise<void> {
  try {
    const downloaded = await downloadFromApi(input);
    if (downloaded) return;
  } catch (err) {
    // Fall back to the same-origin proxy when the API route is not deployed yet.
    if (!(err instanceof TypeError)) {
      throw err;
    }
  }

  downloadLessonMaterialFile(input.filePath, input.fileName);
}
