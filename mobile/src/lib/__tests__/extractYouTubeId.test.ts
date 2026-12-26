jest.mock("@/i18n", () => ({
  t: (key: string) => key,
}));

jest.mock("@/lib/env", () => ({
  apiBaseUrl: "https://api.minaracademy.com/v1",
}));

import { extractYouTubeId } from "@/lib/format";

describe("extractYouTubeId", () => {
  it("reads ids from the lesson source shapes the API returns", () => {
    expect(extractYouTubeId("https://youtu.be/vHXkebRshWk")).toBe("vHXkebRshWk");
    expect(extractYouTubeId("https://www.youtube.com/watch?v=vHXkebRshWk")).toBe(
      "vHXkebRshWk"
    );
    expect(
      extractYouTubeId(
        '<iframe src="https://www.youtube.com/embed/vHXkebRshWk"></iframe>'
      )
    ).toBe("vHXkebRshWk");
  });

  it("reads nocookie and extra query params so the app player still finds the video", () => {
    expect(
      extractYouTubeId("https://www.youtube-nocookie.com/embed/vHXkebRshWk")
    ).toBe("vHXkebRshWk");
    expect(
      extractYouTubeId("https://www.youtube.com/watch?feature=share&v=vHXkebRshWk")
    ).toBe("vHXkebRshWk");
  });
});
