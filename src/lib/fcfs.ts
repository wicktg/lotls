export type ParsedTweetUrl = {
  handle: string;
  statusId: string;
  /** Canonical x.com URL for user display */
  canonicalUrl: string;
  /** twitter.com URL expected by X's oEmbed endpoint */
  oembedTargetUrl: string;
};

const TWEET_URL_RE =
  /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d{5,25})(?:[/?#].*)?$/i;

const EVM_ADDRESS_RE = /\b(0x[a-fA-F0-9]{40})\b/g;
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export function parseTweetUrl(raw: string): ParsedTweetUrl | null {
  const trimmed = raw.trim();
  const match = trimmed.match(TWEET_URL_RE);
  if (!match) return null;
  const [, handle, statusId] = match;
  return {
    handle,
    statusId,
    canonicalUrl: `https://x.com/${handle}/status/${statusId}`,
    oembedTargetUrl: `https://twitter.com/${handle}/status/${statusId}`,
  };
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(parseInt(num, 10)));
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function isValidEvmAddress(addr: string): boolean {
  if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) return false;
  if (addr.toLowerCase() === ZERO_ADDRESS) return false;
  return true;
}

export function extractAuthorHandle(authorUrl: string): string | null {
  const match = authorUrl
    .trim()
    .match(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/?(?:[?#].*)?$/i);
  return match ? `@${match[1]}` : null;
}

export function extractEvmWallet(text: string): string | null {
  const matches = text.match(EVM_ADDRESS_RE);
  if (!matches) return null;
  for (const candidate of matches) {
    if (isValidEvmAddress(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function shortWallet(addr: string): string {
  if (!addr || addr.length < 12) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}
