// Session data preparation and management
export interface KeystrokeEvent {
  key: string;
  timestamp: number;
  eventType: 'keydown' | 'keyup';
  cursorPosition: number;
}

export interface SessionData {
  content: string;
  startTime: Date;
  endTime: Date;
  keystrokes: KeystrokeEvent[];
  pasteEvents: PasteEvent[];
  sessionId?: string;
  userId?: string;
}

export interface PasteEvent {
  timestamp: number;
  length: number;
  position: number;
}

export interface SessionToSave {
  userId: string;
  content: string;
  startTime: string;
  endTime: string;
  totalTime: number;
  keystrokeCount: number;
  deleteCount: number;
  pasteCount: number;
  avgTypingSpeed: number;
  keystrokesData: KeystrokeEvent[];
  pasteEventsData: PasteEvent[];
}

class SessionManager {
  private currentSession: SessionData | null = null;
  private keystrokeBuffer: KeystrokeEvent[] = [];
  private pasteBuffer: PasteEvent[] = [];
  private deleteCount: number = 0;
  private sessionStartTime: Date | null = null;

  startSession(userId: string): void {
    this.sessionStartTime = new Date();
    this.keystrokeBuffer = [];
    this.pasteBuffer = [];
    this.deleteCount = 0;
    
    this.currentSession = {
      content: '',
      startTime: this.sessionStartTime,
      endTime: new Date(),
      keystrokes: [],
      pasteEvents: []
    };
    
    console.log('Session started at:', this.sessionStartTime);
  }

  recordKeystroke(key: string, eventType: 'keydown' | 'keyup', cursorPosition: number): void {
    const keystroke: KeystrokeEvent = {
      key,
      timestamp: Date.now(),
      eventType,
      cursorPosition
    };
    
    this.keystrokeBuffer.push(keystroke);
    
    // Track deletions
    if (key === 'Backspace' || key === 'Delete') {
      this.deleteCount++;
    }
    
    if (this.currentSession) {
      this.currentSession.keystrokes = [...this.keystrokeBuffer];
    }
  }

  recordPasteEvent(length: number, position: number): void {
    const pasteEvent: PasteEvent = {
      timestamp: Date.now(),
      length,
      position
    };
    
    this.pasteBuffer.push(pasteEvent);
    
    if (this.currentSession) {
      this.currentSession.pasteEvents = [...this.pasteBuffer];
    }
  }

  updateContent(content: string): void {
    if (this.currentSession) {
      this.currentSession.content = content;
    }
  }

  endSession(): SessionToSave | null {
    if (!this.currentSession || !this.sessionStartTime) {
      console.error('No active session to end');
      return null;
    }
    
    const endTime = new Date();
    this.currentSession.endTime = endTime;
    const totalTime = (endTime.getTime() - this.sessionStartTime.getTime()) / 1000; // in seconds
    
    // Calculate average typing speed (keystrokes per minute)
    const keystrokeCount = this.keystrokeBuffer.length;
    const avgTypingSpeed = totalTime > 0 ? (keystrokeCount / totalTime) * 60 : 0;
    
    const sessionToSave: SessionToSave = {
      userId: '', // Will be set by the caller
      content: this.currentSession.content,
      startTime: this.sessionStartTime.toISOString(),
      endTime: endTime.toISOString(),
      totalTime,
      keystrokeCount,
      deleteCount: this.deleteCount,
      pasteCount: this.pasteBuffer.length,
      avgTypingSpeed,
      keystrokesData: this.keystrokeBuffer,
      pasteEventsData: this.pasteBuffer
    };
    
    console.log('Session ended. Stats:', {
      totalTime: `${totalTime}s`,
      keystrokes: keystrokeCount,
      deletes: this.deleteCount,
      pastes: this.pasteBuffer.length,
      avgSpeed: `${avgTypingSpeed.toFixed(2)} keys/min`
    });
    
    return sessionToSave;
  }

  getCurrentSession(): SessionData | null {
    return this.currentSession;
  }
  
  clearSession(): void {
    this.currentSession = null;
    this.keystrokeBuffer = [];
    this.pasteBuffer = [];
    this.deleteCount = 0;
    this.sessionStartTime = null;
  }
}

export const sessionManager = new SessionManager();