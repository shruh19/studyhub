import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import aiRouter from './routes/ai.js';
import newsRouter from './routes/news.js';
import paymentRouter from './routes/payment.js';
import communityRouter from './routes/community.js';
import adminRouter from './routes/admin.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/ai', aiRouter);
app.use('/api/news', newsRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/community', communityRouter);
app.use('/api/admin', adminRouter);

app.get('/api/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Study Platform server running on port ${PORT}`));
