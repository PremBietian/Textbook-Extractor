import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { Textbook, TextbookPage } from "../types/study";
import { cleanFileTitle, countWords, detectChaptersFromPages } from "./pdfUtils";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractionProgress {
  stage: "reading" | "extracting" | "indexing" | "complete";
  percent: number;
  detail: string;
}

function reconstructPageLines(items: unknown[]): string {
  const lines: string[] = [];
  let currentLine = "";
  let lastY: number | null = null;

  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== "object") continue;
    const item = rawItem as { str?: string; transform?: number[]; hasEOL?: boolean };
    if (typeof item.str !== "string") continue;

    const y = Array.isArray(item.transform) && item.transform.length >= 6 ? item.transform[5] : null;
    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = item.str;
    } else {
      currentLine += currentLine && item.str && !currentLine.endsWith(" ") && !item.str.startsWith(" ")
        ? ` ${item.str}`
        : item.str;
    }

    if (item.hasEOL) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = "";
      lastY = null;
    } else if (y !== null) {
      lastY = y;
    }
  }

  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines.join("\n");
}

export async function extractTextbookFromPdf(
  file: File,
  subject: string,
  customTitle: string,
  onProgress: (progress: ExtractionProgress) => void,
): Promise<Textbook> {
  onProgress({ stage: "reading", percent: 12, detail: "Reading PDF file structure..." });
  const arrayBuffer = await file.arrayBuffer();

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;

  const totalPages = pdf.numPages;
  const maxPagesToRead = Math.min(totalPages, 120);
  const pages: TextbookPage[] = [];

  for (let pageNum = 1; pageNum <= maxPagesToRead; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = reconstructPageLines(content.items);
    pages.push({
      pageNumber: pageNum,
      text: pageText,
      wordCount: countWords(pageText),
    });

    const pct = 18 + Math.round((pageNum / maxPagesToRead) * 64);
    onProgress({
      stage: "extracting",
      percent: pct,
      detail: `Extracting text from page ${pageNum} of ${maxPagesToRead}...`,
    });
  }

  onProgress({ stage: "indexing", percent: 90, detail: "Detecting chapters and indexing page references..." });
  const chapters = detectChaptersFromPages(pages);
  const totalWords = pages.reduce((sum, p) => sum + p.wordCount, 0);

  if (totalWords === 0) {
    throw new Error(
      "No selectable text was found in this PDF. It may be a scanned image PDF. Try a text-based PDF textbook.",
    );
  }

  const finalTitle = customTitle.trim() || cleanFileTitle(file.name);

  onProgress({ stage: "complete", percent: 100, detail: "Textbook ready for study." });

  return {
    id: `tb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: finalTitle,
    fileName: file.name,
    subject: subject.trim() || "General Studies",
    fileSizeBytes: file.size,
    pageCount: totalPages,
    wordCount: totalWords,
    uploadedAt: new Date().toISOString(),
    chapters,
    pages,
  };
}
