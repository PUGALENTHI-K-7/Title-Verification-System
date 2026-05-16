import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import similarityRoutes from './routes/similarity.routes';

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

app.use('/similarity', similarityRoutes);

app.get('/health', (req, res) => res.json({ status: 'UP' }));

export default app;
