import mongoose from 'mongoose';
import { LANGUAGES } from './Text.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
  // Interfeys tili (foydalanuvchi oxirgi tanlagan til)
  language: { type: String, enum: LANGUAGES, default: 'uz' },
  createdAt: { type: Date, default: Date.now },
  resetToken: { type: String },
  resetTokenExpiry: { type: Date }
});

const User = mongoose.model('User', userSchema);
export default User;