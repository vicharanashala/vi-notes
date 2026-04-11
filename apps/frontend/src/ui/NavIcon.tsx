import { cn } from "@/utils/cn";

interface NavIconProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
  srText?: string;
}

export function NavIcon({ children, className, text, srText, ...props }: NavIconProps) {
  return (
    <button
      className={cn(
        "group/toggle-theme relative flex justify-center items-center size-10 rounded-full text-sm font-mono border-2 bg-primary/5 hover:bg-primary/10 active:bg-primary/20 transition-colors cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
      {srText && <span className="sr-only">{srText}</span>}

      <div className="absolute z-20 top-full mt-3 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-xs font-mono bg-primary text-primary-foreground opacity-0 group-hover/toggle-theme:opacity-100 transition-opacity pointer-events-none">
        <span className="absolute -z-1 -top-1 left-1/2 -translate-x-1/2 w-5 h-5 bg-primary rotate-45" />
        <span className="capitalize">{text}</span>
      </div>
    </button>
  );
}
