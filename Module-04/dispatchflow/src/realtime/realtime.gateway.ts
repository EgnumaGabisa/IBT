import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/ws' })
export class RealtimeGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('joinShipment')
  handleJoin(@MessageBody() shipmentId: string, @ConnectedSocket() client: Socket) {
    client.join('shipment:' + shipmentId);
    return { joined: shipmentId };
  }

  @SubscribeMessage('leaveShipment')
  handleLeave(@MessageBody() shipmentId: string, @ConnectedSocket() client: Socket) {
    client.leave('shipment:' + shipmentId);
    return { left: shipmentId };
  }

  emitShipmentUpdated(shipmentId: string, payload: unknown) {
    if (this.server !== undefined) {
      this.server.to('shipment:' + shipmentId).emit('shipment.updated', payload);
    }
  }
}
