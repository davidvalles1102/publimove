import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes       from './routes/auth.js';
import conductoresRoutes from './routes/conductores.js';
import campanasRoutes   from './routes/campanas.js';
import kmRoutes         from './routes/km.js';
import pagosRoutes      from './routes/pagos.js';
import adminRoutes      from './routes/admin.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

app.use('/api/auth',        authRoutes);
app.use('/api/conductores', conductoresRoutes);
app.use('/api/campanas',    campanasRoutes);
app.use('/api/km',          kmRoutes);
app.use('/api/pagos',       pagosRoutes);
app.use('/api/admin',       adminRoutes);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
