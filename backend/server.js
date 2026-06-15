import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import urlRoutes from './routes/urlRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import { initSocket, notifyUrlClick } from './services/socketService.js';
import Url from './models/Url.js';
import Visit from './models/Visit.js';

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);

// CORS config
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
};
app.use(cors(corsOptions));

// Security HTTP headers (custom configuration to prevent blocking websocket connections)
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting for APIs
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  message: { message: 'Too many requests from this IP, please try again later.' },
});
app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/url', urlRoutes);
app.use('/api/analytics', analyticsRoutes);

// Redirect API: GET /:shortCode
app.get('/:shortCode', async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });
    if (!url) {
      return res.status(404).send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px; background-color: #020617; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; margin: 0;">
          <div style="max-width: 500px; background-color: #0f172a; border: 1px solid rgba(255,255,255,0.05); padding: 40px; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <h1 style="color: #ef4444; font-size: 36px; font-weight: 800; margin-bottom: 15px; margin-top: 0;">404 Not Found</h1>
            <p style="color: #94a3b8; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">The shortened link you are looking for does not exist or has been deleted.</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display: inline-block; padding: 12px 28px; background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); color: white; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3); transition: transform 0.2s;">Go back to home</a>
          </div>
        </div>
      `);
    }

    // Check if URL is deactivated/ended
    if (url.isActive === false) {
      return res.status(410).send(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px; background-color: #020617; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; margin: 0;">
          <div style="max-width: 500px; background-color: #0f172a; border: 1px solid rgba(255,255,255,0.05); padding: 40px; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
            <h1 style="color: #f59e0b; font-size: 36px; font-weight: 800; margin-bottom: 15px; margin-top: 0;">Link Ended</h1>
            <p style="color: #94a3b8; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">This shortened link has been ended or deactivated by the owner and is no longer active.</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display: inline-block; padding: 12px 28px; background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); color: white; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3); transition: transform 0.2s;">Go back to home</a>
          </div>
        </div>
      `);
    }

    // Increment click count & set last visit timestamp
    url.clickCount += 1;
    url.lastVisitedAt = new Date();
    await url.save();

    // Create visit record
    const visit = await Visit.create({
      urlId: url._id,
      timestamp: new Date(),
    });

    // Notify client via WebSocket
    notifyUrlClick(url.userId, {
      url,
      visit,
    });

    // Redirect user to the original URL
    res.redirect(url.originalUrl);
  } catch (error) {
    next(error);
  }
});

// App test endpoint
app.get('/', (req, res) => {
  res.send('URL Shortener API is running...');
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Initialize Socket.io
initSocket(server, corsOptions);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
