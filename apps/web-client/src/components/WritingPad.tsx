import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

interface Keystroke {
    pressTime: number;
    releaseTime: number;
    dwellTime: number;
    flightTime: number;
}

export const WritingPad = () => {
    const [text, setText] = useState('');
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [lastMetrics, setLastMetrics] = useState<Keystroke | null>(null);
    const [isAiLikely, setIsAiLikely] = useState<boolean | null>(null);
    const [isPasted, setIsPasted] = useState(false);
    const [corrections, setCorrections] = useState(0);
    const [totalKeys, setTotalKeys] = useState(0);
    const [lastKey, setLastKey] = useState<string>('-');
    const [allFlightTimes, setAllFlightTimes] = useState<number[]>([]);

    const keystrokeBuffer = useRef<Keystroke[]>([]);
    const lastReleaseTime = useRef<number | null>(null);
    const keyMap = useRef<Map<string, number>>(new Map());

    useEffect(() => {
        const startBackendSession = async () => {
            try {
                const response = await axios.post('http://localhost:5000/api/sessions/start', {
                    userId: "user_" + Math.random().toString(36).substr(2, 9)
                });
                setSessionId(response.data.sessionId);
            } catch (err) {
                console.error("Backend offline", err);
            }
        };
        startBackendSession();
    }, []);

    const calculateConfidence = () => {
        if (totalKeys < 5) return 0;
        let score = 70; 
        if (isPasted) score -= 60;

        const rhythm = calculateRhythm();
        if (rhythm === "HUMAN") score += 15;
        if (rhythm === "ROBOTIC") score -= 30;

        if (corrections > 0) score += 10;

        return Math.max(0, Math.min(100, score));
    };

    const flushBufferToBackend = async (forcedPaste = false) => {
        if (keystrokeBuffer.current.length === 0 && !forcedPaste) return;
        if (!sessionId) return;

        const dataToSend = [...keystrokeBuffer.current];
        keystrokeBuffer.current = [];

        try {
            await axios.post('http://localhost:5000/api/sessions/update', {
                sessionId,
                keystrokes: dataToSend,
                isPasted: isPasted || forcedPaste
            });
        } catch (err) {
            keystrokeBuffer.current = [...dataToSend, ...keystrokeBuffer.current];
        }
    };

    const calculateRhythm = () => {
        if (allFlightTimes.length < 5) return "ANALYZING";
        const avg = allFlightTimes.reduce((a, b) => a + b) / allFlightTimes.length;
        const variance = allFlightTimes.map(x => Math.pow(x - avg, 2)).reduce((a, b) => a + b) / allFlightTimes.length;
        if (variance < 300) return "ROBOTIC";
        if (variance < 1000) return "FLUID";
        return "HUMAN";
    };

    const handleKeyUp = (e: React.KeyboardEvent) => {
        const pressTime = keyMap.current.get(e.key);

        if (e.key === 'Backspace' || e.key === 'Delete') {
            setCorrections(prev => prev + 1);
        }

        if (pressTime) {
            const releaseTime = performance.now();
            const dwell = Math.max(0, Math.round(releaseTime - pressTime)); 
            const flight = lastReleaseTime.current ? Math.round(Math.abs(pressTime - lastReleaseTime.current)) : 0;
            const newKeyData: Keystroke = { pressTime, releaseTime, dwellTime: dwell, flightTime: flight };

            setLastMetrics(newKeyData);
            setTotalKeys(prev => prev + 1);
            setLastKey(e.key.length === 1 ? e.key : '!!!');
            if (flight > 0) setAllFlightTimes(prev => [...prev, flight].slice(-20));

            const currentConf = calculateConfidence();
            setIsAiLikely(currentConf < 50 || isPasted);

            keystrokeBuffer.current.push(newKeyData);
            if (keystrokeBuffer.current.length >= 10) flushBufferToBackend();

            lastReleaseTime.current = releaseTime;
            keyMap.current.delete(e.key);
        }
    };

    const handleDownloadReport = () => {
        const report = {
            verification_summary: {
                session_id: sessionId,
                timestamp: new Date().toISOString(),
                verdict: isAiLikely ? "FAILED / AI-SUSPECTED" : "VERIFIED HUMAN",
                confidence_score: `${calculateConfidence()}%`
            },
            behavioral_indicators: {
                total_keystrokes: totalKeys,
                corrections_made: corrections,
                typing_rhythm: calculateRhythm(),
                paste_detected: isPasted
            },
            forensic_note: isPasted
                ? "Non-human text entry detected via system clipboard."
                : "Keystroke dynamics align with human motor-skill variance."
        };
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ViNotes-Report-${sessionId?.slice(-6)}.json`;
        link.click();
    };

    return (
        <div className="p-8 max-w-4xl mx-auto min-h-screen bg-white">
            <div className="flex justify-between items-end mb-8 border-b-2 border-slate-100 pb-6">
                <div>
                    <div className="flex items-center space-x-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${sessionId ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
                        
                    </div>
                </div>
                <div className="flex space-x-10 text-right">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Total Keys: </span>
                        <span className="text-2xl font-mono font-bold text-slate-800">{totalKeys}</span>
                    </div>
                    <div className="flex flex-col border-l border-slate-200 pl-10">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Confidence Score: </span>
                        <span className={`text-2xl font-mono font-black ${calculateConfidence() > 50 ? 'text-green-600' : 'text-red-600'}`}>
                            {calculateConfidence()}%
                        </span>
                    </div>
                </div>
            </div>

            <textarea
                className="w-full h-64 p-6 border-2 border-slate-100 rounded-3xl shadow-inner focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none font-mono text-lg leading-relaxed transition-all mb-8 placeholder-slate-300"
                placeholder="Begin input for authentication..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => !keyMap.current.has(e.key) && keyMap.current.set(e.key, performance.now())}
                onKeyUp={handleKeyUp}
                onPaste={() => { setIsPasted(true); setIsAiLikely(true); flushBufferToBackend(true); }}
            />

            <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
                    <StatItem label="Dwell Time: " value={`${lastMetrics?.dwellTime || 0}ms`} color="text-emerald-400" />
                    <StatItem label="Flight Time: " value={`${lastMetrics?.flightTime || 0}ms`} color="text-sky-400" />
                    <StatItem label="Typing Rhythm: " value={calculateRhythm()} color="text-purple-400" />
                    <StatItem label="Buffer Status: " value={`${keystrokeBuffer.current.length}/10`} color="text-orange-400" />
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between mt-8 gap-6">
                    <div className="flex items-center space-x-12">
                        <StatItem label="Error Corrections: " value={corrections} color="text-rose-400" />
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Authenticity: </span>
                            <span className={`text-lg font-black tracking-tight ${isAiLikely ? 'text-red-400' : 'text-green-400'}`}>
                                {totalKeys < 5 ? 'ANALYZING...' : (isPasted ? ' NON-HUMAN ENTRY' : ' VERIFIED HUMAN')}
                            </span>
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-[11px] font-bold rounded-xl transition-all border border-slate-700 uppercase tracking-widest"
                        >
                            Reset
                        </button>
                        <button
                            onClick={handleDownloadReport}
                            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-[11px] font-bold rounded-xl transition-all shadow-lg shadow-blue-900/40 uppercase tracking-widest"
                        >
                            Download Report
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatItem = ({ label, value, color }: any) => (
    <div className="flex flex-col">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{label}</span>
        <span className={`text-xl font-mono font-bold ${color} leading-none`}>{value}</span>
    </div>
);