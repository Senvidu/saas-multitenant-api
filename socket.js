import { Server } from 'socket.io';
export function initSocket(httpServer){
  const io = new Server(httpServer, { cors: { origin: '*', methods: ['GET','POST','PATCH','PUT','DELETE'] } });
  io.on('connection', (socket)=>{
    const { companyId, userId } = socket.handshake.query || {};
    if (companyId) socket.join(`company:${companyId}`);
    if (userId) socket.join(`user:${userId}`);
  });
  return io;
}
