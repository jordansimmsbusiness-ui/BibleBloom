import express from 'express';
import db from '../models/db.js';
import { authenticate } from '../utils/authMiddleware.js';
import { createWorksheetPDF } from '../services/pdfService.js';

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  try {
    const worksheets = db.prepare('SELECT id, title, theme, type, age_group, created_at FROM worksheets WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json(worksheets);
  } catch (error) {
    console.error('Fetch worksheets error:', error);
    res.status(500).json({ error: 'Failed to fetch worksheets' });
  }
});

router.get('/:id', authenticate, (req, res) => {
  try {
    const worksheet = db.prepare('SELECT * FROM worksheets WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!worksheet) {
      return res.status(404).json({ error: 'Worksheet not found' });
    }
    res.json(worksheet);
  } catch (error) {
    console.error('Fetch worksheet error:', error);
    res.status(500).json({ error: 'Failed to fetch worksheet' });
  }
});

router.get('/:id/pdf', authenticate, (req, res) => {
  try {
    const worksheet = db.prepare('SELECT * FROM worksheets WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!worksheet) {
      return res.status(404).json({ error: 'Worksheet not found' });
    }

    const content = JSON.parse(worksheet.content_json);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=worksheet_${req.params.id}.pdf`);

    createWorksheetPDF(content, res);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

export { router as worksheetRoutes };

