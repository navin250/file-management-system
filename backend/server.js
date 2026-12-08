
import express from 'express';
import cors from 'cors';
import notesRouter from './routes/notes.js';

// Create Express application
const app = express();

// Middleware
const allowedOrigins = [
    'http://localhost:5173',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'File Management System API is running'
    });
});

// Notes API routes
app.use('/api/notes', notesRouter);

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
