interface LoadingScreenProps {
  loadingText?: string;
}

export function LoadingScreen({ loadingText = "Loading…" }: LoadingScreenProps) {
  return (
    <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center gap-4 backdrop-blur-xs">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-secondary animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <p className="font-mono text-xs text-text-subtle uppercase tracking-widest">{loadingText}</p>
    </div>
  );
}

// Top bar for page transitions (thin progress bar at top)
export function NavigationProgress() {
  return (
    <div className="fixed top-0 inset-x-0 z-9999 h-0.5 bg-border overflow-hidden">
      <div className="h-full bg-secondary animate-progress origin-left" />
    </div>
  );
}
