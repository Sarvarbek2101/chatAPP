import { useEffect, useCallback } from 'react';
import { socketService } from '../services/socket';
import { useAuth } from '../contexts/AuthContext';

interface UseSocketOptions {
  onMessage?: (message: any) => void;
  onUserJoined?: (userId: string) => void;
  onUserLeft?: (userId: string) => void;
  autoConnect?: boolean;
}

const useSocket = (options: UseSocketOptions = {}) => {
  const {
    onMessage,
    onUserJoined,
    onUserLeft,
    autoConnect = true,
  } = options;

  const { token } = useAuth();

  const connect = useCallback(() => {
    if (token) {
      socketService.connect(token);
    }
  }, [token]);

  const disconnect = useCallback(() => {
    socketService.disconnect();
  }, []);

  const joinRoom = useCallback((roomId: string) => {
    socketService.joinRoom(roomId);
  }, []);

  const sendMessage = useCallback((roomId: string, message: string, senderId: string) => {
    socketService.sendMessage(roomId, message, senderId);
  }, []);

  const isConnected = useCallback(() => {
    return socketService.isConnected();
  }, []);

  useEffect(() => {
    if (autoConnect && token) {
      connect();
    }

    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect, token, connect, disconnect]);

  useEffect(() => {
    if (onMessage) {
      socketService.onReceiveMessage(onMessage);
    }

    if (onUserJoined) {
      socketService.onUserJoined(onUserJoined);
    }

    if (onUserLeft) {
      socketService.onUserLeft(onUserLeft);
    }

    return () => {
      if (onMessage) {
        socketService.removeListener('receiveMessage');
      }
      if (onUserJoined) {
        socketService.removeListener('userJoined');
      }
      if (onUserLeft) {
        socketService.removeListener('userLeft');
      }
    };
  }, [onMessage, onUserJoined, onUserLeft]);

  return {
    connect,
    disconnect,
    joinRoom,
    sendMessage,
    isConnected,
  };
};

export default useSocket;