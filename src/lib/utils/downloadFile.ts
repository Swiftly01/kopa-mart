// Trigger a browser download for a blob
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();

  // Clean up the temporary link and object URL
  link.remove();
  URL.revokeObjectURL(url);
}
