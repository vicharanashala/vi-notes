import React, { useEffect } from "react";

type AlertProps = {
  message: string | null;
  type?: "info" | "warning" | "error";
  onDismiss?: () => void;
  durationMs?: number;
};

const Alert = ({ message, type = "warning", onDismiss, durationMs = 5000 }: AlertProps) => {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onDismiss && onDismiss(), durationMs);
    return () => clearTimeout(t);
  }, [message, durationMs, onDismiss]);

  if (!message) return null;

  return (
    <div className={`alert alert--${type}`} role="status">
      <div className="alert__message">{message}</div>
      <button className="alert__close" onClick={() => onDismiss && onDismiss()} aria-label="Dismiss">
        ×
      </button>
    </div>
  );
};

export default Alert;
