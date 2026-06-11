import express from 'express';
import { generateWorksheetContent } from '../services/aiService.js';
import { createWorksheetPDF } from '../services/pdfService.js';
import { authenticate } from '../utils/authMiddleware.js';
import db from '../models/db.js';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  const { ageGroup, theme, type } = req.body;

  if (!ageGroup || !theme || !type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Check subscription status
  const user = db.prepare('SELECT active_subscriber FROM users WHERE id = ?').get(req.user.id);

  if (!user || !user.active_subscriber) {
    return res.status(403).json({ error: 'Subscription required to generate worksheets' });
  }

  try {
    const content = await generateWorksheetContent(ageGroup, theme, type);
    
    // Save to database
    db.prepare(`
      INSERT INTO worksheets (user_id, title, theme, type, age_group, content_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.user.id, content.title, theme, type, ageGroup, JSON.stringify(content));

    // For now, we'll just stream the PDF back directly
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=worksheet.pdf`);

    createWorksheetPDF(content, res);
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ error: 'Failed to generate worksheet', details: error.message });
  }
});

export { router as generateWorksheet };
