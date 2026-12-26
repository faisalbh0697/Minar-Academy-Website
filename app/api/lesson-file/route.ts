import { NextRequest, NextResponse } from "next/server";

import { isAllowedMediaHost } from "@/lib/allowedMediaHost";

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[/\\?%*:|"<>]/g, "_")
    .replace(/\s+/g, " ");
  return cleaned || "lesson-material";
}

function asciiFileName(name: string): string {
  const ascii = name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_").trim();
  return ascii || "lesson-material";
}

function contentDisposition(
  kind: "inline" | "attachment",
  fileName: string
): string {
  return `${kind}; filename="${asciiFileName(fileName)}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

function inferContentType(fileName: string, upstreamType: string | null): string {
  const upstream = (upstreamType ?? "").split(";")[0]?.trim() ?? "";
  if (upstream && upstream !== "application/octet-stream") {
    return upstream;
  }
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".doc")) return "application/msword";
  if (lower.endsWith(".docx")) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (lower.endsWith(".zip")) return "application/zip";
  return upstream || "application/octet-stream";
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url");
  if (!rawUrl) {
    return NextResponse.json({ error: "Missing url" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "Invalid url" }, { status: 400 });
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return NextResponse.json({ error: "Invalid protocol" }, { status: 400 });
  }

  if (!isAllowedMediaHost(parsed.hostname)) {
    return NextResponse.json({ error: "Forbidden host" }, { status: 403 });
  }

  const disposition =
    request.nextUrl.searchParams.get("disposition") === "attachment"
      ? "attachment"
      : "inline";
  const fileName = sanitizeFileName(
    request.nextUrl.searchParams.get("filename") ||
      parsed.pathname.split("/").pop() ||
      "lesson-material"
  );

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: { Accept: "*/*" },
      next: { revalidate: 3600 },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Failed to fetch file" },
        { status: upstream.status }
      );
    }

    const body = await upstream.arrayBuffer();
    const contentType = inferContentType(
      fileName,
      upstream.headers.get("Content-Type")
    );

    return new NextResponse(body, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": contentDisposition(disposition, fileName),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "Proxy fetch failed" }, { status: 502 });
  }
}
