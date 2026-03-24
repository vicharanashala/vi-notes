// client/features/pasteDetection.ts

export interface PasteDetectionResult {
  isPaste: boolean;
  pastedTextLength: number;
  isLargePaste: boolean;
}

const LARGE_PASTE_THRESHOLD = 50; // tweak if needed

/**
 * Detect paste using keyboard event (Ctrl+V / Cmd+V)
 */
export const detectPasteShortcut = (event: KeyboardEvent): boolean => {
  return (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "v"
  );
};

/**
 * Detect paste using clipboard event
 */
export const handlePasteEvent = (
  event: ClipboardEvent
): PasteDetectionResult => {
  const pastedText = event.clipboardData?.getData("text") || "";

  return {
    isPaste: true,
    pastedTextLength: pastedText.length,
    isLargePaste: pastedText.length > LARGE_PASTE_THRESHOLD,
  };
};

/**
 * Detect suspicious large inserts (fallback detection)
 */
export const detectLargeInsert = (
  previousText: string,
  currentText: string
): PasteDetectionResult => {
  const diff = currentText.length - previousText.length;

  return {
    isPaste: diff > 1,
    pastedTextLength: diff,
    isLargePaste: diff > LARGE_PASTE_THRESHOLD,
  };
};