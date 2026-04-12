import { Response, NextFunction } from 'express';
import { Session } from '../models/Session';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/authMiddleware';
import { createSessionSchema, updateSessionSchema } from '../utils/validators';
import { computeSessionMetadata } from '../utils/scoreCalculator';

export const createSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const body = createSessionSchema.parse(req.body);
    const session = await Session.create({
      userId: req.userId,
      title: body.title || 'Untitled Session',
      startedAt: new Date(),
    });
    res.status(201).json({ success: true, session });
  } catch (err) {
    next(err);
  }
};

export const updateSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const body = updateSessionSchema.parse(req.body);

    const session = await Session.findOne({ _id: id, userId: req.userId });
    if (!session) {
      res.status(404).json({ success: false, message: 'Session not found' });
      return;
    }

    const metadata = computeSessionMetadata(
      body.keystrokeEvents,
      body.pasteEvents,
      body.content
    );

    session.content = body.content;
    session.keystrokeEvents = body.keystrokeEvents as any;
    session.pasteEvents = body.pasteEvents as any;
    session.metadata = metadata;
    if (body.title) session.title = body.title;
    await session.save();

    res.json({ success: true, session });
  } catch (err) {
    next(err);
  }
};

export const completeSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const session = await Session.findOne({ _id: id, userId: req.userId });
    if (!session) {
      res.status(404).json({ success: false, message: 'Session not found' });
      return;
    }

    session.status = 'COMPLETED';
    session.completedAt = new Date();
    await session.save();

    // Increment user session count
    await User.findByIdAndUpdate(req.userId, { $inc: { sessionCount: 1 } });

    res.json({ success: true, session });
  } catch (err) {
    next(err);
  }
};

export const getSessions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      Session.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-keystrokeEvents -pasteEvents'),
      Session.countDocuments({ userId: req.userId }),
    ]);

    res.json({
      success: true,
      sessions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

export const getSession = async (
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
    res.json({ success: true, session });
  } catch (err) {
    next(err);
  }
};

export const deleteSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const session = await Session.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!session) {
      res.status(404).json({ success: false, message: 'Session not found' });
      return;
    }
    res.json({ success: true, message: 'Session deleted' });
  } catch (err) {
    next(err);
  }
};
