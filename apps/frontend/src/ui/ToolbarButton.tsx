import { cn } from "@/utils/cn";

interface ToolbarButtonProps {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  rightButton?: boolean;
}

export function ToolbarButton({
  active,
  disabled,
  onClick,
  title,
  children,
  rightButton,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group/toolbar-button relative px-2.5 py-1.5 rounded-lg font-mono text-sm transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed",
        active
          ? "bg-primary text-primary-foreground"
          : "text-text-muted hover:bg-overlay hover:text-text",
      )}
    >
      {children}
      <div
        className={cn(
          "absolute z-20 mt-2 px-2 py-1 rounded text-xs font-mono bg-primary whitespace-nowrap text-primary-foreground opacity-0 transition-opacity pointer-events-none group-hover/toolbar-button:opacity-100",
          !rightButton && "top-full left-1/2 -translate-x-1/2",
          rightButton && "top-full right-0",
        )}
      >
        <span
          className={cn(
            "absolute -z-1 -top-1 w-3 h-3 bg-primary rotate-45",
            !rightButton && "left-1/2 -translate-x-1/2",
            rightButton && "right-3",
          )}
        />
        <span className="capitalize">{title}</span>
      </div>
    </button>
  );
}
