import express from 'express';
import Text from '../models/Text.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const asString = (v) => (typeof v === 'string' ? v : '');
// Qidiruv matnidagi maxsus belgilarni (. * + ? ( ) [ ] va h.k.) oddiy belgi qilamiz,
// shunda foydalanuvchi og'ir regex yuborib serverni qotira olmaydi.
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MAX_SEARCH_LENGTH = 100;

router.get('/', async (req, res) => {
  try {
    const { grade, quarter } = req.query;
    const language = asString(req.query.language);
    const search = asString(req.query.search).trim().slice(0, MAX_SEARCH_LENGTH);
    const filter = {};
    if (language) filter.language = language;
    if (grade) filter.grade = Number(grade);
    if (quarter) filter.quarter = Number(quarter);
    if (search) {
      const pattern = escapeRegex(search);
      filter.$or = [
        { title: { $regex: pattern, $options: 'i' } },
        { content: { $regex: pattern, $options: 'i' } },
      ];
    }

    // Exclude audioUrl from list — it can be large (base64) and slows down page loads
    const texts = await Text.find(filter).select('-audioUrl').sort({ createdAt: -1 });
    res.json(texts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const text = await Text.findById(req.params.id);
    if (!text) return res.status(404).json({ message: 'Not found' });
    res.json(text);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const text = await Text.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!text) return res.status(404).json({ message: 'Not found' });
    res.json(text);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    await Text.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const text = new Text(req.body);
    await text.save();
    res.status(201).json(text);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
