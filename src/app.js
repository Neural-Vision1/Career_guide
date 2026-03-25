import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:8080',
        'http://localhost:8080',
        'http://127.0.0.1:3000'
    ],
    credentials: true
}))


//routes
import chatRouter from './routes/chat.route.js';
app.use('/api/chats', chatRouter);

//auth
import authRouter from './routes/auth.route.js';
app.use('/api/auth', authRouter);

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// serve static files
app.use(express.static(path.join(__dirname, "../public")));



export default app;