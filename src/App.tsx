import { Editor } from "./components/Editor";
import { Report } from "./components/Report";
import { useEventTracker } from "./hooks/useEventTracker";
import { analyze } from "./utils/analyzer";

function App() {
  const { events, addEvent } = useEventTracker();
  const result = analyze(events);

  return (
    <main className="app">
      <header>
        <h1>Vi Notes - Behavioral Integrity</h1>
        <p>Pattern monitored: tab switch followed by sudden large input.</p>
      </header>

      <div className="layout">
        <Editor onEvent={addEvent} />
        <Report events={events} result={result} />
      </div>
    </main>
  );
}

export default App;
