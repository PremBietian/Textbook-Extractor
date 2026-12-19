export const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePdfFile(file: { name: string; type?: string; size: number }): ValidationResult {
  const lowerName = file.name.toLowerCase();
  const isPdfExtension = lowerName.endsWith(".pdf");
  const isPdfMime = !file.type || file.type === "application/pdf";

  if (!isPdfExtension || !isPdfMime) {
    return {
      valid: false,
      error: "Please select a valid PDF document (.pdf).",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "This PDF file appears to be empty.",
    };
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 25 MB upload limit. Choose a smaller PDF or split by chapter.",
    };
  }

  return { valid: true };
}

export function validateChatMessage(message: string): ValidationResult {
  const trimmed = message.trim();
  if (!trimmed) {
    return { valid: false, error: "Type a question before sending." };
  }
  if (trimmed.length > 2000) {
    return { valid: false, error: "Keep your question under 2,000 characters." };
  }
  return { valid: true };
}

export function validateQuestionCounts(counts: {
  twoMark: number;
  fiveMark: number;
  tenMark: number;
}): ValidationResult {
  const total = counts.twoMark + counts.fiveMark + counts.tenMark;
  if (total < 1) {
    return { valid: false, error: "Select at least 1 question across 2, 5, or 10 marks." };
  }
  if (total > 12) {
    return { valid: false, error: "Generate up to 12 questions at a time for best quality." };
  }
  return { valid: true };
}
