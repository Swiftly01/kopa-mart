import { LODGE_LIMITS } from "@/constant/familyHouse";

const BYTES_PER_MB = 1024 * 1024;

const extensionOf = (name: string) =>
  name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";

export interface PhotoCheck {
  accepted: File[];
  problems: string[];
}

// keeps the files the API will accept and explains why the others were dropped
export function checkLodgePhotos(currentCount: number, files: File[]): PhotoCheck {
  const accepted: File[] = [];
  const problems: string[] = [];
  const formats: readonly string[] = LODGE_LIMITS.photoFormats;

  for (const file of files) {
    if (!formats.includes(extensionOf(file.name))) {
      problems.push(`${file.name}: use JPG, PNG, HEIC or WEBP`);
    } else if (file.size > LODGE_LIMITS.maxPhotoMb * BYTES_PER_MB) {
      problems.push(`${file.name}: must not exceed ${LODGE_LIMITS.maxPhotoMb} MB`);
    } else if (currentCount + accepted.length >= LODGE_LIMITS.maxPhotos) {
      problems.push(`${file.name}: a lodge can have at most ${LODGE_LIMITS.maxPhotos} photos`);
    } else {
      accepted.push(file);
    }
  }
  return { accepted, problems };
}

export const formatFileSize = (bytes: number) =>
  `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;

export const PHOTO_ACCEPT = ".jpg,.jpeg,.png,.heic,.webp";
