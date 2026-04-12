import { useCallback, useRef } from "react";

function getCaretPositionInElement(rootElement) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return 0;

  const range = selection.getRangeAt(0);
  const preRange = range.cloneRange();
  preRange.selectNodeContents(rootElement);
  preRange.setEnd(range.endContainer, range.endOffset);
  return preRange.toString().length;
}

export function usePasteDetector(onPasteDetected) {
  const pasteEventsRef = useRef([]);

  const handlePaste = useCallback(
    (e) => {
      e.preventDefault();

      const pastedText = e.clipboardData?.getData("text/plain") || "";
      const characterCount = pastedText.length;

      if (characterCount === 0) return;

      const editorRoot = e.currentTarget;
      const position = getCaretPositionInElement(editorRoot);

      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);
      range.deleteContents();

      const pastedSpan = document.createElement("span");
      pastedSpan.className = "pasted-text";
      pastedSpan.textContent = pastedText;

      range.insertNode(pastedSpan);

      // Keep caret outside the colored pasted span so new typing stays normal.
      const trailingNode = document.createTextNode("\u200B");
      pastedSpan.parentNode?.insertBefore(trailingNode, pastedSpan.nextSibling);

      const newRange = document.createRange();
      newRange.setStart(trailingNode, trailingNode.length);
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);

      // Record ONLY metadata (never store the actual pasted text)
      const pasteEventMetadata = {
        timestamp: Date.now(),
        characterCount,
        position,
      };

      pasteEventsRef.current.push(pasteEventMetadata);

      if (onPasteDetected) {
        onPasteDetected(pasteEventMetadata);
      }
    },
    [onPasteDetected],
  );

  return {
    handlePaste,
    pasteEvents: pasteEventsRef.current,
  };
}
