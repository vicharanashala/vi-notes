import express from 'express'
import { protect } from '../middleware/auth.js'
import {
  createSession,
  getSessions,
  getSession,
  updateSession,
  deleteSession,
  recordPasteEvent
} from '../controllers/sessionController.js'

const router = express.Router()

// All session routes require authentication
router.use(protect)

router.post('/', createSession)
router.get('/', getSessions)
router.get('/:id', getSession)
router.put('/:id', updateSession)
router.delete('/:id', deleteSession)
router.post('/:id/paste-events', recordPasteEvent)

export default router
