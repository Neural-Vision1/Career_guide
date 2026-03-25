import app from './src/app.js';
import http from 'http';
import { initializeSocket } from './src/sockets/server.socket.js';
import connectToDB from './src/config/database.js';

const httpServer = http.createServer(app);
initializeSocket(httpServer);

connectToDB();

httpServer.listen(3000, () => {
    console.log('Server is running on port 3000');
});