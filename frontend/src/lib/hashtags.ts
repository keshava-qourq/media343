// Shared hashtag parsing for post text (AC-027, AC-028).
//
// A hashtag is "#" followed by one or more letters, digits or underscores.
// Matching is case-insensitive: "#Bread" and "#bread" are the same hashtag
// and both route to the same hashtag page.

const HASHTAG_PATTERN = /#[A-Za-z0-9_]+/g;

export interface TextSegment {
  /** The literal text of this segment, including the leading "#" when it is a hashtag. */
  text: string;
  /** The lowercased hashtag (without "#") this segment is a link for, or null for plain text. */
  hashtag: string | null;
}

/** Every distinct hashtag in `text`, lowercased, in the order first seen. */
export function extractHashtags(text: string): string[] {
  const matches = String(text ?? "").match(HASHTAG_PATTERN) || [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const match of matches) {
    const tag = match.slice(1).toLowerCase();
    if (!seen.has(tag)) {
      seen.add(tag);
      tags.push(tag);
    }
  }
  return tags;
}

/** Splits post text into plain-text and hashtag segments, in order, for rendering. */
export function splitHashtagSegments(text: string): TextSegment[] {
  return String(text ?? "")
    .split(/(#[A-Za-z0-9_]+)/g)
    .filter((part) => part.length > 0)
    .map((part) =>
      part.charAt(0) === "#"
        ? { text: part, hashtag: part.slice(1).toLowerCase() }
        : { text: part, hashtag: null },
    );
}

/** The in-app path of a hashtag's page, given a hashtag without its leading "#". */
export function hashtagPath(tag: string): string {
  return "/hashtag/" + encodeURIComponent(String(tag ?? "").toLowerCase());
}
