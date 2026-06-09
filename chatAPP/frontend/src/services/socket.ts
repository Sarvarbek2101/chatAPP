import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, (...args: any[]) => void> = new Map();

  connect(token: string) {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Re-add all existing listeners
    this.listeners.forEach((callback, event) => {
      this.socket?.on(event, callback);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  joinRoom(roomId: string) {
    if (this.socket?.connected) {
      this.socket.emit('joinRoom', roomId);
    }
  }

  sendMessage(roomId: string, message: string, senderId: string) {
    if (this.socket?.connected) {
      this.socket.emit('sendMessage', { roomId, message, senderId });
    }
  }

  onReceiveMessage(callback: (message: any) => void) {
    this.addListener('receiveMessage', callback);
  }

  onUserJoined(callback: (userId: string) => void) {
    this.addListener('userJoined', callback);
  }

  onUserLeft(callback: (userId: string) => void) {
    this.addListener('userLeft', callback);
  }

  private addListener(event: string, callback: (...args: any[]) => void) {
    this.listeners.set(event, callback);
    this.socket?.on(event, callback);
  }

  removeListener(event: string) {
    this.socket?.off(event);
    this.listeners.delete(event);
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();