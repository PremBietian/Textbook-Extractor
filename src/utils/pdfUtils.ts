import type { Chapter, TextbookPage } from "../types/study";

const CHAPTER_HEADING_RE =
  /^(?:chapter|unit|module|section|part)\s+(\d+|[ivxlcdm]+)\s*[:.\-–—]?\s*(.*)$/i;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function cleanFileTitle(fileName: string): string {
  const withoutExt = fileName.replace(/\.pdf$/i, "");
  const normalized = withoutExt.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!normalized) return "Untitled Textbook";
  return normalized
    .split(" ")
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ""))
    .join(" ");
}

function buildPreview(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "No readable text preview found in this section.";
  if (cleaned.length <= 160) return cleaned;
  return `${cleaned.slice(0, 157).trimEnd()}...`;
}

export function detectChaptersFromPages(pages: TextbookPage[]): Chapter[] {
  if (pages.length === 0) return [];

  const detectedStarts: Array<{ pageNumber: number; title: string }> = [];

  for (const page of pages) {
    const lines = page.text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 4 && line.length <= 110);

    for (const line of lines.slice(0, 8)) {
      const match = line.match(CHAPTER_HEADING_RE);
      if (match) {
        const suffix = match[2]?.trim();
        const label = suffix ? `Chapter ${match[1]}: ${suffix}` : `Chapter ${match[1]}`;
        const alreadyNear = detectedStarts.some(
          (entry) => Math.abs(entry.pageNumber - page.pageNumber) === 0,
        );
        if (!alreadyNear) {
          detectedStarts.push({ pageNumber: page.pageNumber, title: label });
        }
        break;
      }
    }
  }

  if (detectedStarts.length === 0) {
    const maxPagesPerChunk = pages.length <= 6 ? pages.length : Math.min(8, Math.ceil(pages.length / 3));
    const chapters: Chapter[] = [];
    let partIndex = 1;
    for (let i = 0; i < pages.length; i += maxPagesPerChunk) {
      const slice = pages.slice(i, i + maxPagesPerChunk);
      const pageStart = slice[0].pageNumber;
      const pageEnd = slice[slice.length - 1].pageNumber;
      const combined = slice.map((p) => p.text).join(" ");
      chapters.push({
        id: `ch-${partIndex}`,
        number: partIndex,
        title: pages.length <= 6 ? `Full Document (pp. ${pageStart}–${pageEnd})` : `Section ${partIndex} (pp. ${pageStart}–${pageEnd})`,
        pageStart,
        pageEnd,
        wordCount: slice.reduce((acc, p) => acc + p.wordCount, 0),
        summaryPreview: buildPreview(combined),
      });
      partIndex += 1;
    }
    return chapters;
  }

  return detectedStarts.map((start, idx) => {
    const nextStart = detectedStarts[idx + 1]?.pageNumber;
    const pageStart = start.pageNumber;
    const pageEnd = nextStart ? Math.max(pageStart, nextStart - 1) : pages[pages.length - 1].pageNumber;
    const slice = pages.filter((p) => p.pageNumber >= pageStart && p.pageNumber <= pageEnd);
    const combined = slice.map((p) => p.text).join(" ");
    return {
      id: `ch-${idx + 1}`,
      number: idx + 1,
      title: start.title,
      pageStart,
      pageEnd,
      wordCount: slice.reduce((acc, p) => acc + p.wordCount, 0),
      summaryPreview: buildPreview(combined),
    };
  });
}

export function buildChapterContext(
  pages: TextbookPage[],
  pageStart: number,
  pageEnd: number,
  maxChars = 22000,
): string {
  const relevant = pages.filter((p) => p.pageNumber >= pageStart && p.pageNumber <= pageEnd);
  const parts: string[] = [];
  let length = 0;

  for (const page of relevant) {
    const block = `[Page ${page.pageNumber}]\n${page.text.trim()}`;
    if (length + block.length > maxChars && parts.length > 0) {
      break;
    }
    parts.push(block);
    length += block.length + 2;
  }

  return parts.join("\n\n").slice(0, maxChars);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}
