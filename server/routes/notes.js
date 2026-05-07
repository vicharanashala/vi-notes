const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');
const authMiddleware = require('../middleware/auth');

// All routes are protected
router.use(authMiddleware);

// GET    /api/notes
router.get('/', notesController.getNotes);

// POST   /api/notes
router.post('/', notesController.createNote);

// PUT    /api/notes/:id
router.put('/:id', notesController.updateNote);

// DELETE /api/notes/:id
router.delete('/:id', notesController.deleteNote);

module.exports = router;
