import { useCallback, useEffect, useState, useRef } from "react";
import { AlertTriangle, MousePointerClick, Keyboard, Activity, ShieldCheck } from "lucide-react";
import type { Note } from "../types";
import { 
  ReactFlow, 
  Background, 
  Controls, 
  applyNodeChanges, 
  applyEdgeChanges, 
  addEdge, 
  type Node, 
  type Edge, 
  type NodeChange, 
  type EdgeChange, 
  type Connection 
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import ShapeNode from "./ShapeNode";

const nodeTypes = {
  shape: ShapeNode,
};

import { extractTextFromNodes, generateAuthenticityReport } from "../utils/analyticsEngine";
import AuthenticityReport from "./AuthenticityReport";
import type { KeystrokeLog } from "../types";

interface Props {
  note: Note;
  updateNote: (note: Note) => void;
  insertSignal: { type: string, payload: any } | null;
  theme: 'light' | 'dark';
}

export default function Editor({ note, updateNote, insertSignal, theme }: Props) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [title, setTitle] = useState(note.title);

  // Analytics State
  const [keystrokes, setKeystrokes] = useState<KeystrokeLog[]>([]);
  const [mouseMoves, setMouseMoves] = useState(0);
  const [pasteCount, setPasteCount] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean, message: string }>({ visible: false, message: "" });
  const toastTimeoutRef = useRef<any>(null);

  useEffect(() => {
    setTitle(note.title);
    try {
      if (note.content) {
        const parsed = JSON.parse(note.content);
        setNodes(parsed.nodes || []);
        setEdges(parsed.edges || []);
        
      // Restore analytics if present, or reset if it's a new load
        if (parsed.analytics) {
          setKeystrokes(parsed.analytics.keystrokes || []);
          setMouseMoves(parsed.analytics.mouseMoves || 0);
          setPasteCount(parsed.analytics.pasteCount || 0);
        } else {
          setKeystrokes([]);
          setMouseMoves(0);
          setPasteCount(0);
        }
      } else {
        setNodes([]);
        setEdges([]);
        setKeystrokes([]);
        setMouseMoves(0);
        setPasteCount(0);
      }
    } catch (e) {
      setNodes([]);
      setEdges([]);
    }
  }, [note.id]);

  // Save current analytics structure
  const getAnalytics = useCallback(() => {
    return { keystrokes, mouseMoves, pasteCount };
  }, [keystrokes, mouseMoves, pasteCount]);

  // Global Listeners for Telemetry
  useEffect(() => {
    const handleMouse = () => setMouseMoves((prev) => prev + 1);
    
    // Keystroke logic - capturing complex typing dynamics
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid tracking Ctrl/Meta combinations as normal text input unless it's paste
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      
      setKeystrokes((prev) => [...prev, {
        key: e.key,
        timestamp: Date.now(),
        type: "down"
      }]);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      
      setKeystrokes((prev) => [...prev, {
        key: e.key,
        timestamp: Date.now(),
        type: "up"
      }]);
    };

    const handlePaste = () => {
      setPasteCount((prev) => prev + 1);
      
      // Beautiful non-blocking Toast
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      setToast({ visible: true, message: "Paste detected! (Possible AI)" });
      toastTimeoutRef.current = setTimeout(() => {
        setToast({ visible: false, message: "" });
      }, 3000);
    };

    window.addEventListener("mousemove", handleMouse, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("paste", handlePaste);

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("paste", handlePaste);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!insertSignal) return;
    
    const newNode: Node = {
      id: `${insertSignal.type}-${Date.now()}`,
      position: { x: window.innerWidth / 3, y: window.innerHeight / 3 },
      data: {
        shape: insertSignal.type === "shape" ? insertSignal.payload : (insertSignal.type === "text" ? "text" : "square"),
        label: insertSignal.type === "text" ? "Text Block" : "",
        image: insertSignal.type === "image" ? insertSignal.payload : null,
        color: insertSignal.type === "image" ? "bg-transparent" : "bg-neutral-800",
      },
      type: "shape",
      style: { width: 150, height: 150 },
    };

    setNodes((nds) => [...nds, newNode]);
  }, [insertSignal]);

  // Unified Autosave: syncs changes gracefully
  useEffect(() => {
    const timeout = setTimeout(() => {
      // Only stringify if there are actual nodes or we've done an edit
      if (nodes.length > 0 || edges.length > 0 || title !== "Untitled Document") {
        updateNote({ 
          ...note, 
          title,
          content: JSON.stringify({ nodes, edges, analytics: getAnalytics() }) 
        });
      }
    }, 800);
    return () => clearTimeout(timeout);
  }, [nodes, edges, title]); // Removed getAnalytics from deps so mouseMove doesn't spam saves.

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  const onConnect = useCallback((connection: Connection) => {
    setEdges((eds) => addEdge({ ...connection, animated: true, type: 'smoothstep' }, eds));
  }, []);

  const typingSpeed = () => {
    if (keystrokes.length < 2) return 0;
    
    const firstDown = keystrokes.find(k => k.type === "down");
    const lastDown = [...keystrokes].reverse().find(k => k.type === "down");
    if (!firstDown || !lastDown) return 0;
    
    const diffSeconds = (lastDown.timestamp - firstDown.timestamp) / 1000;
    if (diffSeconds === 0) return 0;
    
    const charsTotal = title.length + extractTextFromNodes(nodes).length;
    return (charsTotal / Math.max(diffSeconds, 1)).toFixed(2);
  };

  return (
    <div className="flex-1 h-full w-full bg-neutral-50 dark:bg-neutral-950 relative overflow-hidden transition-colors">
      
      {/* Title Bar Overlay */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6 pointer-events-none">
        <input
          value={title}
          onChange={handleTitleChange}
          placeholder="Document Title..."
          className="text-4xl font-bold bg-transparent text-neutral-900 dark:text-white border-none outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-700 pointer-events-auto shadow-sm drop-shadow-md transition-colors"
        />
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        className="w-full h-full"
      >
        <Background color={theme === 'dark' ? "#ffffff" : "#000000"} gap={16} size={1} variant={"dots" as any} className={theme === 'dark' ? "opacity-5" : "opacity-10"} />
        <Controls 
          className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/10 fill-neutral-900 dark:fill-white !text-neutral-900 dark:!text-white [&_button]:!bg-transparent [&_button]:!border-neutral-200 dark:[&_button]:!border-white/10 hover:[&_button]:!bg-neutral-100 dark:hover:[&_button]:!bg-white/10" 
        />
      </ReactFlow>

      {/* Analytics Navigation Bar (Bottom) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between gap-6 px-6 py-2.5 rounded-full bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200 dark:border-white/10 shadow-2xl text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400 pointer-events-auto transition-colors">
        <div className="flex items-center gap-2" title="Speed">
          <Activity size={14} className="text-indigo-500 dark:text-indigo-400" />
          <span className="text-neutral-800 dark:text-white min-w-[30px]">{typingSpeed()}</span> chars/sec
        </div>
        <div className="w-[1px] h-4 bg-neutral-200 dark:bg-white/10" />
        <div className="flex items-center gap-2" title="Keystrokes">
          <Keyboard size={14} className="text-emerald-500 dark:text-emerald-400" />
          <span className="text-neutral-800 dark:text-white">{keystrokes.length}</span> strokes
        </div>
        <div className="w-[1px] h-4 bg-neutral-200 dark:bg-white/10" />
        <div className="flex items-center gap-2" title="Mouse Tracking">
          <MousePointerClick size={14} className="text-blue-500 dark:text-blue-400" />
          <span className="text-neutral-800 dark:text-white">{mouseMoves}</span> moves
        </div>
        <div className="w-[1px] h-4 bg-neutral-200 dark:bg-white/10" />
        <div className={`flex items-center gap-2 ${pasteCount > 0 ? 'text-rose-500 dark:text-rose-400' : 'text-neutral-500 dark:text-neutral-500'}`} title="Detected Pastes">
          <AlertTriangle size={14} />
          <span className={pasteCount > 0 ? "text-rose-600 dark:text-rose-300" : ""}>{pasteCount > 0 ? `${pasteCount} Pastes!` : "Zero Pastes"}</span>
        </div>
      </div>

      {/* Notification Toast */}
      {toast.visible && (
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 shadow-xl shadow-rose-500/20 text-white font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <AlertTriangle size={18} />
          {toast.message}
        </div>
      )}

      {/* Authenticity Report Button */}
      <div className="absolute bottom-4 right-6 z-50 pointer-events-auto">
        <button 
          onClick={() => setShowReport(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
        >
          <ShieldCheck size={18} />
          Authenticity Report
        </button>
      </div>

      {/* Authenticity Report Modal */}
      {showReport && (
        <AuthenticityReport 
          metrics={generateAuthenticityReport(keystrokes, extractTextFromNodes(nodes), pasteCount)} 
          onClose={() => setShowReport(false)} 
          theme={theme}
        />
      )}
    </div>
  );
}