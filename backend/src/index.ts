import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import SQLiteStore from 'connect-sqlite3';
import authRoutes from './routes/authRoutes';
import attractionRoutes from './routes/attractionRoutes';
import accommodationRoutes from './routes/accommodationRoutes';
import itineraryRoutes from './routes/itineraryRoutes';
import mapsRoutes from './routes/mapsRoutes';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;
const sessionSecret = process.env.SESSION_SECRET || 'dev-secret-key';

const SQLiteSessionStore = (SQLiteStore as any)(session);

// ==================
// Middleware Configuration
// ==================

// Session configuration
app.use(session({
  store: new SQLiteSessionStore({
    db: 'sessions.db',
    dir: './prisma'
  }),
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// CORS configuration (must come before routes)
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
      'http://172.21.195.171:5173',
      'http://172.21.195.171:5174',
      'http://172.21.195.171:3001'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

// JSON parsing
app.use(express.json());

// ==================
// Routes
// ==================

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Authentication routes
app.use('/auth', authRoutes);

// Attraction routes
app.use('/api/attractions', attractionRoutes);

// Accommodation routes
app.use('/api/accommodations', accommodationRoutes);

// Itinerary routes
app.use('/api/itineraries', itineraryRoutes);

// Maps routes
app.use('/api/maps', mapsRoutes);

// ==================
// Error handling
// ==================

app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  // Only send response if headers haven't been sent
  if (!res.headersSent) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================
// Server startup
// ==================

app.listen(Number(port), '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${port}`);
});
