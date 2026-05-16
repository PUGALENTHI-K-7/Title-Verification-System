import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import authRoutes from './routes/auth.routes';

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Request Logging Middleware
app.use((req, res, next) => {
  import('./utils/logger').then(({ logger }) => {
    logger.info(`Request: ${req.method} ${req.url}`);
  });
  next();
});

/**
 * IMPORTANT:
 * We do NOT prefix with '/auth' here because
 * API Gateway already uses '/auth'.
 *
 * If we used '/auth' here, routes would become:
 * /auth/auth/login (wrong)
 *
 * So we mount routes at root.
 */
app.use('/', authRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'UP' });
});

export default app;
