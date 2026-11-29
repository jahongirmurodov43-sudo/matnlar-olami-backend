import dns from 'dns';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

// Ba'zi lokal DNS'lar SRV so'rovini rad etadi (mongodb+srv shuni talab qiladi) —
// tizim serveridan keyin ommaviy DNS'ni zaxira sifatida qo'shamiz
dns.setServers([...new Set([...dns.getServers(), '8.8.8.8', '1.1.1.1'])]);

const app = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      'http://localhost:5173',
      process.env.FRONTEND_URL,
    ].filter(Boolean);

    // Allow any Vercel preview deployment for this project
    const isVercelPreview = origin && /^https:\/\/matnlar-olami[^.]*\.vercel\.app$/.test(origin);

    if (!origin || allowed.includes(origin) || isVercelPreview) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// MongoDB Connection
// Birinchi ulanish muvaffaqiyatsiz bo'lsa (masalan, Atlas klasteri pauzada bo'lsa),
// mongoose o'zi qayta urinmaydi — shuning uchun ulanguncha qayta urinamiz.
// Ulangandan keyingi uzilishlarni esa driver o'zi tiklaydi.
const MONGO_RETRY_MS = 10_000;

async function connectWithRetry() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10_000 });
    console.log('✅ MongoDB Connected');
  } catch (err) {
    console.error(`MongoDB ulanmadi (${err.message}). ${MONGO_RETRY_MS / 1000}s dan keyin qayta urinish...`);
    setTimeout(connectWithRetry, MONGO_RETRY_MS);
  }
}

mongoose.connection.on('disconnected', () => console.warn('⚠️ MongoDB uzildi'));
mongoose.connection.on('reconnected', () => console.log('✅ MongoDB qayta ulandi'));
connectWithRetry();

// Health check — Render yoki monitoring xizmati uchun
app.get('/health', (req, res) => {
  const dbOk = mongoose.connection.readyState === 1;
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 'ok' : 'degraded',
    db: dbOk ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()),
  });
});

// Routes
app.use('/api/auth', (await import('./routes/auth.js')).default);
app.use('/api/texts', (await import('./routes/texts.js')).default);
app.use('/api/creators', (await import('./routes/creators.js')).default);
app.use('/api/users', (await import('./routes/users.js')).default);
app.use('/api/classes', (await import('./routes/classes.js')).default);
app.use('/api/assignments', (await import('./routes/assignments.js')).default);
app.use('/api/progress', (await import('./routes/progress.js')).default);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});