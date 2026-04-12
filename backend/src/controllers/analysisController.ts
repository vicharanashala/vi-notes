import { Response, NextFunction } from 'express';
import { Session } from '../models/Session';
import { Report } from '../models/Report';
import { AuthRequest } from '../middleware/authMiddleware';
import { analyseSession } from '../services/mlClientService';
import { computeSessionMetadata } from '../utils/scoreCalculator';
import { logger } from '../config/logger';
import crypto from 'crypto';

export const triggerAnalysis = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.userId });
    if (!session) {
      res.status(404).json({ success: false, message: 'Session not found' });
      return;
    }

    const wordCount = session.content.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 20) {
      res.status(400).json({
        success: false,
        message: `Session needs at least 20 words for analysis (currently ${wordCount} words)`,
      });
      return;
    }

    // Ensure session metadata is computed if missing
    if (!session.metadata || !session.metadata.totalWords) {
      session.metadata = computeSessionMetadata(
        session.keystrokeEvents as any,
        session.pasteEvents as any,
        session.content
      ) as any;
    }

    logger.info(`Starting analysis for session ${session._id} (${wordCount} words)`);
    const analysis = await analyseSession(session);

    session.analysis = analysis as any;
    session.status = 'ANALYSED';
    await session.save();

    // Create/update report
    const shareToken = crypto.randomBytes(16).toString('hex');
    const report = await Report.findOneAndUpdate(
      { sessionId: session._id },
      { sessionId: session._id, userId: req.userId, analysis, shareToken, generatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({ success: true, analysis, reportId: report._id, shareToken });
  } catch (err) {
    logger.error('Analysis error:', err);
    next(err);
  }
};

export const getReport = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const report = await Report.findOne({
      sessionId: req.params.sessionId,
      userId: req.userId,
    }).populate('sessionId', 'title content metadata completedAt');

    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found' });
      return;
    }
    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

export const getPublicReport = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const report = await Report.findOne({ shareToken: req.params.token }).populate(
      'sessionId',
      'title metadata completedAt'
    );
    if (!report) {
      res.status(404).json({ success: false, message: 'Report not found' });
      return;
    }
    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
};
