import { useState, useRef, useEffect, useCallback } from "react";

interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: Date;
  events: SessionEvent[];
}
interface SessionEvent {
  type: "keystroke" | "paste";
  timestamp: number;
  duration?: number;
  pastedLength?: number;
}

const FONT_FAMILIES = [
  "Georgia",
  "Times New Roman",
  "Garamond",
  "Palatino Linotype",
  "Book Antiqua",
  "Baskerville",
  "Didact Gothic",
  "EB Garamond",
  "Lora",
  "Merriweather",
  "Playfair Display",
  "Cormorant Garamond",
  "Libre Baskerville",
  "Courier New",
  "Inconsolata",
  "Source Code Pro",
  "Roboto",
  "Open Sans",
  "Nunito",
  "Raleway",
  "Caveat",
  "Satisfy",
  "Dancing Script",
  "Pacifico",
];

const FONT_SIZES = [8,9,10,11,12,13,14,15,16,18,20,22,24,26,28,32,36,42,48,60,72,96];

const TEXT_COLORS = [
  "#000000","#1a1a2e","#2c2c54","#ffffff","#f5f5f5",
  "#c0392b","#e74c3c","#e67e22","#f39c12","#f1c40f",
  "#27ae60","#2ecc71","#2980b9","#3498db","#8e44ad",
  "#9b59b6","#16a085","#1abc9c","#d35400","#7f8c8d",
];

const HIGHLIGHT_COLORS = [
  "#fff9c4","#fff176","#f9a825",
  "#c8e6c9","#a5d6a7","#66bb6a",
  "#bbdefb","#90caf9","#42a5f5",
  "#f8bbd0","#f48fb1","#ec407a",
  "#e1bee7","#ce93d8","transparent",
];

export default function Editor() {
  const [notes, setNotes] = useState<Note[]>([
    { id: 1, title: "Untitled Document", content: "", createdAt: new Date(), events: [] },
  ]);
  const [activeId, setActiveId] = useState(1);
  const [sessionTime, setSessionTime] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [colorPicker, setColorPicker] = useState<"text"|"highlight"|null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const keyDownTimes = useRef<Record<string,number>>({});
  const nextId = useRef(2);

  const activeNote = notes.find((n) => n.id === activeId)!;
  const pasteCount = activeNote.events.filter((e) => e.type === "paste").length;
  const authScore = Math.max(0, 100 - pasteCount * 15);
  const scoreColor = authScore > 80 ? "#4fc3f7" : authScore > 55 ? "#ffb74d" : "#ef5350";

  useEffect(() => {
    const t = setInterval(() => setSessionTime((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = (s: number) => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const createNote = () => {
    const id = nextId.current++;
    setNotes((p) => [{ id, title: "Untitled Document", content: "", createdAt: new Date(), events: [] }, ...p]);
    setActiveId(id);
    setTimeout(() => editorRef.current?.focus(), 80);
  };

  const deleteNote = (id: number) => {
    if (notes.length === 1) return;
    setNotes((p) => p.filter((n) => n.id !== id));
    setActiveId((p) => (p === id ? notes.find((n) => n.id !== id)!.id : p));
  };

  const updateTitle = (title: string) =>
    setNotes((p) => p.map((n) => (n.id === activeId ? { ...n, title } : n)));

  const addEvent = useCallback(
    (ev: SessionEvent) =>
      setNotes((p) => p.map((n) => (n.id === activeId ? { ...n, events: [...n.events, ev] } : n))),
    [activeId]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => { keyDownTimes.current[e.code] = Date.now(); };
  const handleKeyUp = (e: React.KeyboardEvent) => {
    const d = keyDownTimes.current[e.code];
    if (!d) return;
    addEvent({ type: "keystroke", timestamp: Date.now(), duration: Date.now() - d });
    delete keyDownTimes.current[e.code];
  };
  const handlePaste = (e: React.ClipboardEvent) => {
    const len = e.clipboardData.getData("text").length;
    addEvent({ type: "paste", timestamp: Date.now(), pastedLength: len });
    showToast(`⚠  Paste detected — ${len} characters`);
  };
  const handleInput = () => {
    if (!editorRef.current) return;
    setNotes((p) => p.map((n) => (n.id === activeId ? { ...n, content: editorRef.current!.innerHTML } : n)));
  };

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== activeNote.content)
      editorRef.current.innerHTML = activeNote.content;
  }, [activeId]); // eslint-disable-line

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
  };

  const applyFontSize = (s: number) => {
    exec("fontSize","7");
    editorRef.current?.querySelectorAll('font[size="7"]').forEach((el) => {
      (el as HTMLElement).removeAttribute("size");
      (el as HTMLElement).style.fontSize = `${s}px`;
    });
  };

  const plainText = editorRef.current?.innerText ?? "";
  const wordCount = plainText.trim() === "" ? 0 : plainText.trim().split(/\s+/).length;
  const charCount = plainText.length;
  const keystrokeCount = activeNote.events.filter((e) => e.type === "keystroke").length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,300;0,700;1,300&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:ital,wght@0,300;0,600;1,300&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Inconsolata:wght@400;600&family=Source+Code+Pro:wght@400;600&family=Nunito:wght@300;400;600&family=Raleway:wght@300;400;600&family=Caveat:wght@500;700&family=Satisfy&family=Dancing+Script:wght@500;700&family=Pacifico&family=DM+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        /* ── OUTER: deep navy-charcoal textured bg ── */
        .vi-shell {
          width: 100vw; height: 100vh;
          display: flex; align-items: center; justify-content: center;
          background:
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0.08'/%3E%3C/filter%3E%3Crect width='500' height='500' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E"),
            radial-gradient(ellipse at 25% 35%, #1a1f2e 0%, #0d1117 55%),
            radial-gradient(ellipse at 78% 68%, #161b27 0%, #090d14 60%);
          background-size: 500px 500px, 100% 100%, 100% 100%;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        /* ── FLOATING CARD — deep navy glass ── */
        .vi-card {
          width: min(1280px, 97vw);
          height: min(820px, 96vh);
          border-radius: 16px;
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.06),
            0 40px 100px rgba(0,0,0,0.75),
            0 8px 28px rgba(0,0,0,0.55);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background:
            url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0.05'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23n)' opacity='0.07'/%3E%3C/svg%3E"),
            linear-gradient(150deg, #1c2133 0%, #151929 45%, #111624 100%);
          background-size: 400px 400px, 100% 100%;
        }

        /* ── TOP MENU BAR ── */
        .vi-topbar {
          height: 46px; flex-shrink: 0;
          display: flex; align-items: center; padding: 0 20px; gap: 2px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(0,0,0,0.22);
        }
        .vi-logo {
          font-family: 'Cormorant Garamond', serif; font-size: 18px; font-weight: 600;
          color: #c8d8f8; margin-right: 22px; letter-spacing: 0.8px; flex-shrink: 0;
        }
        .vi-menu-item {
          font-size: 12px; color: rgba(180,200,240,0.45); padding: 4px 10px;
          border-radius: 5px; cursor: pointer; transition: all 0.15s; user-select: none;
        }
        .vi-menu-item:hover { background: rgba(255,255,255,0.06); color: rgba(200,220,255,0.85); }
        .vi-session {
          margin-left: auto; font-size: 11px; color: rgba(160,185,230,0.3);
          display: flex; align-items: center; gap: 8px;
        }
        .vi-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #4fc3f7; box-shadow: 0 0 7px #4fc3f7;
          animation: blink 2s infinite;
        }
        @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0.2;} }

        /* ── TOOLBAR ── */
        .vi-toolbar {
          height: 40px; flex-shrink: 0;
          display: flex; align-items: center; padding: 0 14px; gap: 1px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(0,0,0,0.16);
          overflow-x: auto; position: relative;
        }
        .vi-toolbar::-webkit-scrollbar { display: none; }

        .tb-sep { width:1px; height:20px; background:rgba(255,255,255,0.09); margin:0 5px; flex-shrink:0; }

        .tb-btn {
          background: transparent; border: none;
          color: rgba(180,205,245,0.6);
          height: 28px; min-width: 28px; border-radius: 5px;
          cursor: pointer; font-size: 12px; padding: 0 6px;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.12s, color 0.12s; flex-shrink: 0;
          font-family: 'DM Sans', sans-serif; white-space: nowrap; gap: 2px;
        }
        .tb-btn:hover { background: rgba(255,255,255,0.08); color: #ddeeff; }

        .tb-select {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
          color: #aac4e8; border-radius: 5px; font-size: 11px; padding: 2px 5px;
          cursor: pointer; outline: none; font-family: 'DM Sans', sans-serif;
          flex-shrink: 0; height: 28px;
        }
        .tb-select option { background: #151929; color: #aac4e8; }

        /* color picker popup */
        .c-popup {
          position: absolute; top: 40px; z-index: 999;
          background: #111827; border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px; padding: 10px; display: flex;
          flex-wrap: wrap; gap: 5px; width: 178px;
          box-shadow: 0 16px 48px rgba(0,0,0,0.65);
        }
        .c-label { width:100%; font-size:9px; text-transform:uppercase; letter-spacing:1px; color:rgba(160,185,230,0.45); margin-bottom:3px; }
        .c-dot {
          width: 22px; height: 22px; border-radius: 4px;
          cursor: pointer; border: 2px solid rgba(255,255,255,0.08);
          transition: transform 0.1s, border-color 0.1s;
        }
        .c-dot:hover { transform: scale(1.22); border-color: rgba(255,255,255,0.6); }

        /* ── BODY ── */
        .vi-body { display: flex; flex: 1; overflow: hidden; }

        /* ── SIDEBAR ── */
        .vi-sidebar {
          width: 215px; flex-shrink: 0;
          display: flex; flex-direction: column;
          border-right: 1px solid rgba(255,255,255,0.05);
          background: rgba(0,0,0,0.2);
        }
        .sb-head {
          padding: 13px 13px 10px;
          display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .sb-head-title {
          font-size: 10px; text-transform: uppercase; letter-spacing: 1.3px;
          color: rgba(160,185,230,0.4); font-weight: 500;
        }
        .sb-new-btn {
          width: 22px; height: 22px; border-radius: 6px;
          background: rgba(79,195,247,0.14); border: 1px solid rgba(79,195,247,0.28);
          color: #4fc3f7; font-size: 17px; font-weight: 700; line-height: 1;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .sb-new-btn:hover { background: rgba(79,195,247,0.24); transform: scale(1.1); }

        .sb-list { flex: 1; overflow-y: auto; padding: 8px; }
        .sb-list::-webkit-scrollbar { width: 3px; }
        .sb-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.07); border-radius: 2px; }

        .sb-note {
          padding: 9px 10px; border-radius: 7px; cursor: pointer;
          transition: background 0.13s; border: 1px solid transparent;
          margin-bottom: 3px; position: relative;
        }
        .sb-note:hover { background: rgba(255,255,255,0.04); }
        .sb-note.active { background: rgba(79,195,247,0.08); border-color: rgba(79,195,247,0.18); }
        .sb-note-title {
          font-size: 12px; font-weight: 500; color: #c8d8f0;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px;
        }
        .sb-note-time { font-size: 10px; color: rgba(160,185,230,0.28); }
        .sb-del {
          position: absolute; right: 7px; top: 50%; transform: translateY(-50%);
          background: rgba(239,83,80,0.12); border: none; color: #ef5350;
          width: 18px; height: 18px; border-radius: 3px; font-size: 10px;
          cursor: pointer; display: none; align-items: center; justify-content: center;
        }
        .sb-note:hover .sb-del { display: flex; }

        /* stats */
        .sb-stats {
          padding: 12px 13px; border-top: 1px solid rgba(255,255,255,0.05);
          display: flex; flex-direction: column; gap: 6px;
        }
        .sb-stat { display: flex; justify-content: space-between; font-size: 10.5px; }
        .sb-sk { color: rgba(160,185,230,0.35); }
        .sb-sv { color: #9ab8d8; font-weight: 500; }
        .sb-sv.warn { color: #ffb74d; }
        .sb-sv.good { color: #4fc3f7; }
        .auth-label { display: flex; justify-content: space-between; font-size: 10.5px; margin-bottom: 5px; }
        .auth-bg { height: 4px; background: rgba(255,255,255,0.06); border-radius: 99px; overflow: hidden; }
        .auth-fill { height: 100%; border-radius: 99px; transition: width 0.6s, background 0.6s; }

        /* ── WORKSPACE ── */
        .vi-workspace { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

        /* doc title */
        .doc-title-bar {
          padding: 16px 0 0; display: flex; justify-content: center; flex-shrink: 0;
        }
        .doc-title-input {
          background: transparent; border: none; outline: none;
          font-family: 'Cormorant Garamond', serif; font-size: 21px; font-weight: 600;
          color: rgba(210,225,255,0.75); text-align: center;
          width: 600px; max-width: 92%;
          border-bottom: 1px solid rgba(255,255,255,0.07); padding-bottom: 6px;
          transition: border-color 0.2s; letter-spacing: 0.3px;
        }
        .doc-title-input:focus { border-bottom-color: rgba(79,195,247,0.3); }
        .doc-title-input::placeholder { color: rgba(255,255,255,0.12); }

        /* scroll area — page grows here */
        .doc-scroll {
          flex: 1; overflow-y: auto;
          padding: 22px 32px 56px;
          display: flex; flex-direction: column; align-items: center;
          /* soft vignette bg */
          background: radial-gradient(ellipse at 50% 0%, rgba(79,195,247,0.03) 0%, transparent 65%);
        }
        .doc-scroll::-webkit-scrollbar { width: 5px; }
        .doc-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.07); border-radius: 3px; }

        /* ── THE CLASSIC WHITE PAPER ──
           Key fix: no fixed min-height, padding-bottom gives breathing room,
           and the writing area itself grows the page naturally. */
        .paper {
          width: 100%; max-width: 680px;
          /* NO min-height — grows with content */
          background: #fdfcf9;
          border-radius: 2px;
          padding: 64px 80px 80px;
          position: relative;
          box-shadow:
            0 0 0 1px rgba(0,0,0,0.06),
            0 2px 6px rgba(0,0,0,0.08),
            0 12px 48px rgba(0,0,0,0.48),
            0 28px 72px rgba(0,0,0,0.28);
          /* very faint ruled lines — classic notebook feel */
          background-image:
            repeating-linear-gradient(
              transparent, transparent 29px,
              rgba(0,0,80,0.025) 29px, rgba(0,0,80,0.025) 30px
            );
        }

        /* subtle left margin — classic red rule */
        .paper::before {
          content:''; position:absolute; left:58px; top:0; bottom:0;
          width:1px; background: rgba(210,60,60,0.15);
          pointer-events: none;
        }

        /* top decoration — thin gold rule across top */
        .paper::after {
          content:''; position:absolute; top:24px; left:40px; right:40px;
          height:1px; background: linear-gradient(to right, transparent, rgba(180,150,80,0.25) 20%, rgba(180,150,80,0.25) 80%, transparent);
          pointer-events: none;
        }

        /* ── EDITABLE WRITING AREA ──
           min-height just sets a comfortable starting size,
           content makes it grow beyond that freely */
        .writing {
          outline: none;
          min-height: 480px;   /* starting height, grows beyond this */
          font-family: 'EB Garamond', Georgia, serif;
          font-size: 16.5px; line-height: 1.95;
          color: #1a1a1a; word-break: break-word;
          caret-color: #1a3a5c;
        }
        .writing:empty::before {
          content: attr(data-placeholder);
          color: rgba(0,0,0,0.18); font-style: italic; pointer-events: none;
        }
        /* headings inside paper */
        .writing h1 { font-family: 'Cormorant Garamond',serif; font-size:28px; font-weight:600; margin:24px 0 8px; color:#111; }
        .writing h2 { font-family: 'Cormorant Garamond',serif; font-size:22px; font-weight:600; margin:20px 0 6px; color:#1a1a1a; }
        .writing h3 { font-family: 'Cormorant Garamond',serif; font-size:18px; font-weight:600; margin:16px 0 4px; color:#222; }
        .writing p  { margin: 0 0 6px; }
        .writing hr { border:none; border-top:1px solid rgba(0,0,0,0.12); margin:20px 0; }
        .writing ul, .writing ol { padding-left: 24px; margin: 6px 0; }
        .writing blockquote {
          border-left: 3px solid rgba(26,60,100,0.25);
          padding-left: 16px; color: #444; font-style: italic; margin: 12px 0;
        }

        /* status bar */
        .vi-statusbar {
          height: 28px; flex-shrink: 0;
          background: rgba(0,0,0,0.28); border-top: 1px solid rgba(255,255,255,0.04);
          display: flex; align-items: center; padding: 0 16px; gap: 18px;
          font-size: 10.5px; color: rgba(160,185,230,0.32);
        }
        .vi-statusbar .hi { color: rgba(160,185,230,0.6); display:flex; align-items:center; gap:6px; }

        /* toast */
        .toast-wrap { position:fixed; bottom:32px; left:50%; transform:translateX(-50%); z-index:9999; pointer-events:none; }
        .toast {
          background:#1a0e00; border:1px solid #b45309; color:#ffb74d;
          padding:8px 18px; border-radius:8px; font-size:12px;
          font-family:'DM Sans',sans-serif; white-space:nowrap;
          opacity:0; transform:translateY(8px); transition:opacity 0.25s,transform 0.25s;
        }
        .toast.show { opacity:1; transform:translateY(0); }
      `}</style>

      <div className="vi-shell" onClick={() => setColorPicker(null)}>
        <div className="vi-card">

          {/* TOP MENU BAR */}
          <div className="vi-topbar">
            <span className="vi-logo">Vi‑Notes</span>
            {["File","Edit","View","Insert","Format","Tools","Help"].map((m) => (
              <span key={m} className="vi-menu-item">{m}</span>
            ))}
            <div className="vi-session">
              <div className="vi-dot" />
              <span>Monitoring · {fmt(sessionTime)}</span>
            </div>
          </div>

          {/* TOOLBAR */}
          <div className="vi-toolbar" onClick={(e) => e.stopPropagation()}>

            <button className="tb-btn" title="Undo" onClick={() => exec("undo")}>↩</button>
            <button className="tb-btn" title="Redo" onClick={() => exec("redo")}>↪</button>
            <div className="tb-sep" />

            <select className="tb-select" style={{ width:158 }}
              onChange={(e) => exec("fontName", e.target.value)}>
              {FONT_FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>

            <select className="tb-select" style={{ width:56 }} defaultValue={16}
              onChange={(e) => applyFontSize(Number(e.target.value))}>
              {FONT_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <div className="tb-sep" />

            <button className="tb-btn" title="Bold" onClick={() => exec("bold")} style={{ fontWeight:700 }}>B</button>
            <button className="tb-btn" title="Italic" onClick={() => exec("italic")} style={{ fontStyle:"italic" }}>I</button>
            <button className="tb-btn" title="Underline" onClick={() => exec("underline")} style={{ textDecoration:"underline" }}>U</button>
            <button className="tb-btn" title="Strikethrough" onClick={() => exec("strikeThrough")} style={{ textDecoration:"line-through" }}>S</button>
            <button className="tb-btn" title="Superscript" onClick={() => exec("superscript")} style={{ fontSize:10 }}>X²</button>
            <button className="tb-btn" title="Subscript" onClick={() => exec("subscript")} style={{ fontSize:10 }}>X₂</button>

            <div className="tb-sep" />

            {/* Text color */}
            <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
              <button className="tb-btn" title="Text Color"
                onClick={(e) => { e.stopPropagation(); setColorPicker((p) => p==="text" ? null : "text"); }}>
                <span style={{ fontWeight:700, borderBottom:"2.5px solid #ef5350" }}>A</span>
                <span style={{ fontSize:8, marginLeft:1 }}>▾</span>
              </button>
              {colorPicker === "text" && (
                <div className="c-popup" style={{ left:0 }}>
                  <div className="c-label">Text Color</div>
                  {TEXT_COLORS.map((c) => (
                    <div key={c} className="c-dot" style={{ background:c }}
                      onClick={(e) => { e.stopPropagation(); exec("foreColor",c); setColorPicker(null); }} />
                  ))}
                </div>
              )}
            </div>

            {/* Highlight */}
            <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
              <button className="tb-btn" title="Highlight"
                onClick={(e) => { e.stopPropagation(); setColorPicker((p) => p==="highlight" ? null : "highlight"); }}>
                <span style={{ background:"#fff176", padding:"0 3px", borderRadius:2, color:"#111", fontSize:11 }}>ab</span>
                <span style={{ fontSize:8, marginLeft:1 }}>▾</span>
              </button>
              {colorPicker === "highlight" && (
                <div className="c-popup" style={{ left:0 }}>
                  <div className="c-label">Highlight</div>
                  {HIGHLIGHT_COLORS.map((c) => (
                    <div key={c} className="c-dot"
                      style={{ background: c, border: c==="transparent" ? "2px dashed rgba(255,255,255,0.3)" : "2px solid rgba(0,0,0,0.1)" }}
                      onClick={(e) => { e.stopPropagation(); exec("hiliteColor",c); setColorPicker(null); }} />
                  ))}
                </div>
              )}
            </div>

            <div className="tb-sep" />

            <button className="tb-btn" title="Align Left" onClick={() => exec("justifyLeft")}>⬅</button>
            <button className="tb-btn" title="Center" onClick={() => exec("justifyCenter")}>≡</button>
            <button className="tb-btn" title="Align Right" onClick={() => exec("justifyRight")}>➡</button>
            <button className="tb-btn" title="Justify" onClick={() => exec("justifyFull")}>☰</button>

            <div className="tb-sep" />

            <button className="tb-btn" title="Bullet List" onClick={() => exec("insertUnorderedList")}>• ≡</button>
            <button className="tb-btn" title="Numbered List" onClick={() => exec("insertOrderedList")}>1.≡</button>
            <button className="tb-btn" title="Decrease Indent" onClick={() => exec("outdent")}>⇤</button>
            <button className="tb-btn" title="Increase Indent" onClick={() => exec("indent")}>⇥</button>

            <div className="tb-sep" />

            <button className="tb-btn" title="Heading 1" onClick={() => exec("formatBlock","h1")}>H1</button>
            <button className="tb-btn" title="Heading 2" onClick={() => exec("formatBlock","h2")}>H2</button>
            <button className="tb-btn" title="Heading 3" onClick={() => exec("formatBlock","h3")}>H3</button>
            <button className="tb-btn" title="Blockquote" onClick={() => exec("formatBlock","blockquote")}>❝</button>
            <button className="tb-btn" title="Paragraph" onClick={() => exec("formatBlock","p")}>¶</button>

            <div className="tb-sep" />
            <button className="tb-btn" title="Clear Formatting" onClick={() => exec("removeFormat")}>Tx</button>
            <button className="tb-btn" title="Horizontal Rule" onClick={() => exec("insertHorizontalRule")}>―</button>
          </div>

          {/* BODY */}
          <div className="vi-body">

            {/* SIDEBAR */}
            <div className="vi-sidebar">
              <div className="sb-head">
                <span className="sb-head-title">Documents</span>
                <button className="sb-new-btn" onClick={createNote} title="New Document">+</button>
              </div>
              <div className="sb-list">
                {notes.map((note) => (
                  <div key={note.id}
                    className={`sb-note ${note.id === activeId ? "active" : ""}`}
                    onClick={() => setActiveId(note.id)}>
                    <div className="sb-note-title">{note.title || "Untitled Document"}</div>
                    <div className="sb-note-time">
                      {note.createdAt.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
                    </div>
                    <button className="sb-del"
                      onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}>✕</button>
                  </div>
                ))}
              </div>
              <div className="sb-stats">
                <div className="sb-stat"><span className="sb-sk">Words</span><span className="sb-sv">{wordCount}</span></div>
                <div className="sb-stat"><span className="sb-sk">Characters</span><span className="sb-sv">{charCount}</span></div>
                <div className="sb-stat"><span className="sb-sk">Keystrokes</span><span className="sb-sv">{keystrokeCount}</span></div>
                <div className="sb-stat">
                  <span className="sb-sk">Pastes</span>
                  <span className={`sb-sv ${pasteCount > 0 ? "warn" : "good"}`}>
                    {pasteCount === 0 ? "None ✓" : `${pasteCount} ⚠`}
                  </span>
                </div>
                <div className="sb-stat"><span className="sb-sk">Session</span><span className="sb-sv">{fmt(sessionTime)}</span></div>
                <div style={{ marginTop:6 }}>
                  <div className="auth-label">
                    <span className="sb-sk">Auth Score</span>
                    <span style={{ color:scoreColor, fontWeight:600 }}>{authScore}%</span>
                  </div>
                  <div className="auth-bg">
                    <div className="auth-fill" style={{ width:`${authScore}%`, background:scoreColor }} />
                  </div>
                </div>
              </div>
            </div>

            {/* WORKSPACE */}
            <div className="vi-workspace">
              <div className="doc-title-bar">
                <input className="doc-title-input"
                  value={activeNote.title}
                  onChange={(e) => updateTitle(e.target.value)}
                  placeholder="Document title…" />
              </div>

              {/* page scroll area — paper grows here */}
              <div className="doc-scroll">
                <div className="paper">
                  <div
                    ref={editorRef}
                    className="writing"
                    contentEditable
                    suppressContentEditableWarning
                    data-placeholder="Start writing here…"
                    onInput={handleInput}
                    onKeyDown={handleKeyDown}
                    onKeyUp={handleKeyUp}
                    onPaste={handlePaste}
                  />
                </div>
              </div>

              <div className="vi-statusbar">
                <span className="hi">
                  <span style={{ width:6, height:6, borderRadius:"50%", background:"#4fc3f7", boxShadow:"0 0 7px #4fc3f7", display:"inline-block", flexShrink:0 }} />
                  Monitoring active
                </span>
                <span>{wordCount} words · {charCount} chars</span>
                {pasteCount > 0 && <span style={{ color:"#ffb74d" }}>⚠ {pasteCount} paste{pasteCount!==1?"s":""} detected</span>}
                <span style={{ marginLeft:"auto" }}>
                  Auth Score: <strong style={{ color:scoreColor }}>{authScore}%</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="toast-wrap">
        <div className={`toast ${toastMsg ? "show" : ""}`}>{toastMsg}</div>
      </div>
    </>
  );
}