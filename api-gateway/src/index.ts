import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

/**
 * Forward Authorization header manually
 */
const attachAuthHeader = (proxyReq: any, req: any) => {
  if (req.headers.authorization) {
    proxyReq.setHeader('Authorization', req.headers.authorization);
  }
};

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'API Gateway UP' });
});

/**
 * ==============================
 * USER SERVICE
 * ==============================
 */
app.use(
  '/auth',
  createProxyMiddleware({
    target: process.env.USER_SERVICE_URL || 'http://localhost:3001',
    changeOrigin: true,
    pathRewrite: {
      '^/auth': ''
    },
    onProxyReq: attachAuthHeader
  })
);

/**
 * ==============================
 * TITLE SERVICE
 * ==============================
 */
app.use(
  '/titles',
  createProxyMiddleware({
    target: process.env.TITLE_SERVICE_URL || 'http://localhost:3002',
    changeOrigin: true,
    onProxyReq: attachAuthHeader
  })
);

/**
 * ==============================
 * SIMILARITY SERVICE
 * ==============================
 */
app.use(
  '/similarity',
  createProxyMiddleware({
    target: process.env.SIMILARITY_SERVICE_URL || 'http://localhost:3003',
    changeOrigin: true
  })
);

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});