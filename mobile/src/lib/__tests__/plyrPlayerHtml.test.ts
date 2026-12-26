import { buildPlyrPlayerHtml } from "@/lib/plyrPlayerHtml";

describe("buildPlyrPlayerHtml", () => {
  const html = buildPlyrPlayerHtml({
    provider: "youtube",
    videoId: "vHXkebRshWk",
    autoPlay: true,
    title: "Free class",
  });

  it("inlines Plyr so playback does not depend on a CDN", () => {
    expect(html).toContain("Plyr");
    expect(html).not.toContain("cdn.jsdelivr.net");
    expect(html).not.toContain("cdnjs.cloudflare.com");
    expect(html).not.toContain("/vendor/plyr/plyr.min.js");
  });

  it("keeps the full 16:9 frame instead of cropping the YouTube iframe", () => {
    expect(html).toContain("top: 0 !important");
    expect(html).toContain("height: 100% !important");
    expect(html).not.toContain("top: -6%");
    expect(html).not.toContain("top: -50%");
    expect(html).not.toContain("height: 112%");
    expect(html).not.toContain("height: 200%");
  });

  it("uses youtube.com embeds and rebuilds after stall or error", () => {
    expect(html).toContain("noCookie: false");
    expect(html).toContain('recover("stall")');
    expect(html).toContain('recover("error")');
    expect(html).toContain("vHXkebRshWk");
  });
});
