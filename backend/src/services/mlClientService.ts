import axios, { AxiosError } from 'axios';
import { env } from '../config/env';
import { logger } from '../config/logger';
import type { ISession } from '../models/Session';
import type { AnalysisResult } from '../types/session.types';

const mlClient = axios.create({
  baseURL: env.ML_SERVICE_URL,
  timeout: 45000,  // Extended to 45s for longer texts
  headers: { 'Content-Type': 'application/json' },
});

export const analyseSession = async (session: ISession): Promise<AnalysisResult> => {
  try {
    const payload = {
      session_id: session._id.toString(),
      content: session.content,
      keystroke_events: (session.keystrokeEvents || []).map((e: any) => ({
        key: e.key,
        eventType: e.eventType,
        timestamp: e.timestamp,
        dwellTime: e.dwellTime ?? null,
        flightTime: e.flightTime ?? null,
      })),
      paste_events: (session.pasteEvents || []).map((e: any) => ({
        timestamp: e.timestamp,
        charCount: e.charCount,
        wordCount: e.wordCount,
        position: e.position,
      })),
      metadata: {
        totalDuration: session.metadata?.totalDuration ?? 0,
        totalKeystrokes: session.metadata?.totalKeystrokes ?? 0,
        totalCharacters: session.metadata?.totalCharacters ?? session.content.length,
        totalWords: session.metadata?.totalWords ?? 0,
        pasteCount: session.metadata?.pasteCount ?? 0,
        pastedCharacters: session.metadata?.pastedCharacters ?? 0,
        avgTypingSpeed: session.metadata?.avgTypingSpeed ?? 0,
        avgDwellTime: session.metadata?.avgDwellTime ?? 0,
        avgFlightTime: session.metadata?.avgFlightTime ?? 0,
        backspaceCount: session.metadata?.backspaceCount ?? 0,
        pauseSegments: (session.metadata?.pauseSegments ?? []).map((p: any) => ({
          startTime: p.startTime,
          duration: p.duration,
          positionInDocument: p.positionInDocument,
        })),
      },
    };

    const { data } = await mlClient.post<{ result: AnalysisResult }>('/analyse', payload);
    
    if (!data.result) {
      throw new Error('ML service returned empty result');
    }
    
    return data.result;
  } catch (error) {
    const axiosErr = error as AxiosError;
    if (axiosErr.response) {
      logger.error(`ML service returned ${axiosErr.response.status}:`, axiosErr.response.data);
    } else if (axiosErr.code === 'ECONNREFUSED' || axiosErr.code === 'ECONNABORTED') {
      logger.warn('ML service unavailable — returning fallback result');
    } else {
      logger.error('ML service unexpected error:', error);
    }

    // Graceful fallback when ML service is down
    return {
      authenticityScore: 50,
      confidence: 0,
      flags: [
        {
          type: 'ML_SERVICE_UNAVAILABLE',
          severity: 'LOW',
          description: 'The ML analysis service was unavailable. Score is indeterminate. Please try again.',
          evidence: {},
        },
      ],
      behavioralScore: 50,
      textualScore: 50,
      dnaMatchScore: null,
      verdict: 'INSUFFICIENT_DATA',
    } as AnalysisResult;
  }
};
