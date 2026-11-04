// Client-side checks that mirror the API's document limits, so errors show before upload.
export const MAX_DOCUMENTS = 3;
export const MAX_DOCUMENT_MB = 5;
export const DOCUMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png";

const FORMATS = ["pdf", "jpg", "jpeg", "png"];

const extensionOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

export interface DocumentCheck {
  accepted: File[];
  errors: string[];
}

// `existing` is how many files the booking already holds
export function checkDocuments(files: File[], existing = 0): DocumentCheck {
  const accepted: File[] = [];
  const errors: string[] = [];
  for (const file of files) {
    if (!FORMATS.includes(extensionOf(file.name))) {
      errors.push(`${file.name}: use PDF, JPG or PNG`);
    } else if (file.size > MAX_DOCUMENT_MB * 1024 * 1024) {
      errors.push(`${file.name}: must not exceed ${MAX_DOCUMENT_MB} MB`);
    } else if (existing + accepted.length >= MAX_DOCUMENTS) {
      errors.push(`${file.name}: at most ${MAX_DOCUMENTS} documents`);
    } else {
      accepted.push(file);
    }
  }
  return { accepted, errors };
}

export const formatFileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
