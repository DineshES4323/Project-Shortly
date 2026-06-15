import { Server } from 'socket.io';

let io;

export const initSocket = (server, corsOptions) => {
  io = new Server(server, {
    cors: corsOptions,
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Allow user to join their own room to receive private URL clicks updates
    socket.on('join', (userId) => {
      if (userId) {
        socket.join(userId.toString());
        console.log(`Socket ${socket.id} joined room: ${userId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  return io;
};

export const notifyUrlClick = (userId, data) => {
  if (io && userId) {
    // emit to user's room
    io.to(userId.toString()).emit('url-clicked', data);
    io.to(userId.toString()).emit('analytics-updated', data);
    console.log(`Emitted live click event for user ${userId}`);
  }
};
