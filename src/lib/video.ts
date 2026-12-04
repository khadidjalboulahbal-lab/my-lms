// Turns a YouTube or Vimeo link into the address used to show the video on our page.
// Returns null for anything else.
export function videoEmbedUrl(link: string | null | undefined): string | null {
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, "");

  let youtubeId: string | null = null;
  if (host === "youtu.be") youtubeId = url.pathname.slice(1);
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") youtubeId = url.searchParams.get("v");
    const m = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/);
    if (m) youtubeId = m[1];
  }
  if (youtubeId && /^[\w-]{6,20}$/.test(youtubeId)) {
    return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    // vimeo.com/123456789, vimeo.com/123456789/abcdef (unlisted), player.vimeo.com/video/123456789
    const m = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
    if (m) {
      const hash = m[2] ?? url.searchParams.get("h");
      return `https://player.vimeo.com/video/${m[1]}${hash ? `?h=${hash}` : ""}`;
    }
  }
  return null;
}
