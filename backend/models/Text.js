import mongoose from 'mongoose';

// Platforma tillari: o'zbek, rus, ingliz, qoraqalpoq.
// frontend/src/i18n.js → LANGUAGES bilan bir xil bo'lishi kerak.
export const LANGUAGES = ['uz', 'ru', 'en', 'kaa'];

const textSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  grade: { type: Number, required: true, min: 1, max: 4 },
  quarter: { type: Number, required: true, min: 1, max: 4 },
  questions: [{
    question: String,
    answer: String,
    options: [String]
  }],
  language: { type: String, enum: LANGUAGES, default: 'uz' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  audioUrl: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

// Sinf sahifasi va bosh sahifa matnlarni til + sinf (+ chorak) bo'yicha so'raydi
textSchema.index({ language: 1, grade: 1, quarter: 1 });

const Text = mongoose.model('Text', textSchema);
export default Text;