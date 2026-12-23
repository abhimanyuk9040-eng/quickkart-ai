let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    socket.on('join:order', (orderId) => {
      if (orderId) socket.join(`order:${orderId}`);
    });

    socket.on('leave:order', (orderId) => {
      if (orderId) socket.leave(`order:${orderId}`);
    });

    socket.on('join:admin', () => {
      socket.join('role:admin');
    });

    socket.on('join:partner', (partnerId) => {
      if (partnerId) socket.join(`partner:${partnerId}`);
    });

    socket.on('join:user', (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });

    socket.on('disconnect', () => {});
  });
}

function getIO() {
  return ioInstance;
}

function emitOrderUpdate(orderPayload) {
  if (!ioInstance || !orderPayload) return;
  const orderId = orderPayload.id || orderPayload.orderId;
  if (orderId) {
    ioInstance.to(`order:${orderId}`).emit('order:updated', orderPayload);
  }
  if (orderPayload.user_id) {
    ioInstance.to(`user:${orderPayload.user_id}`).emit('order:updated', orderPayload);
  }
  if (orderPayload.delivery_partner_id) {
    ioInstance
      .to(`partner:${orderPayload.delivery_partner_id}`)
      .emit('delivery:assigned', orderPayload);
  }
  ioInstance.to('role:admin').emit('order:updated', orderPayload);
}

function emitNewOrder(orderPayload) {
  if (!ioInstance || !orderPayload) return;
  ioInstance.to('role:admin').emit('order:created', orderPayload);
}

module.exports = { initSocket, getIO, emitOrderUpdate, emitNewOrder };
