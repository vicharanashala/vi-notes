import { WritingPad } from './components/WritingPad';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-blue-600">Vi-Notes: Authenticity Verification Platform</h1>
      </header>

      <main className="w-full max-w-4xl bg-white shadow-xl rounded-2xl overflow-hidden">
        {/* We no longer pass sessionId here; WritingPad handles it now! */}
        <WritingPad />
      </main>
    </div>
  );
}

export default App;