import { useState, useEffect } from 'react';

export const useFocusTracker = () => {
    const [events, setEvents] = useState([]);
    const [start, setStart] = useState(null);

    useEffect(() => {
        const handleVisibility = () => {
            const now = Date.now();
            if (document.hidden) {
                setStart(now);
            } else {
                if (start) {
                    const duration = (now - start) / 1000;
                    if (duration > 0.5) {
                        setEvents(prev => [...prev, { startTime: new Date(start), duration: duration.toFixed(2) }]);
                    }
                    setStart(null);
                }
            }
        };
        document.addEventListener("visibilitychange", handleVisibility);
        return () => document.removeEventListener("visibilitychange", handleVisibility);
    }, [start]);

    return events;
};