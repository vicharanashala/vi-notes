export default function Footer() {
  return (
    <footer className="border-t dark:border-stone-800 py-8 px-6">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <span className="font-serif font-bold">Vi Notes</span>
        <span className="font-mono text-xs text-muted">© {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
