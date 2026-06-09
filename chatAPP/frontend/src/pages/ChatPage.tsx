import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ChatWindow from '../components/Chat/ChatWindow';
import MessageList from '../components/Chat/MessageList';
import MessageInput from '../components/Chat/MessageInput';
import { userAPI, messageAPI } from '../services/api';
import { socketService } from '../services/socket';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  bio?: string;
}

interface Room {
  roomId: string;
  type: 'direct' | 'group';
  lastMessageTime: string;
  otherUser?: User;
  name?: string;
}

interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender_first_name?: string;
  sender_last_name?: string;
  sender_username?: string;
}

const ChatPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadUsers();
    loadRooms();
    
    // Setup socket listeners
    socketService.onReceiveMessage(handleNewMessage);
    
    return () => {
      socketService.removeListener('receiveMessage');
    };
  }, []);

  useEffect(() => {
    if (selectedRoom) {
      loadMessages(selectedRoom);
      socketService.joinRoom(selectedRoom);
    }
  }, [selectedRoom]);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data.users);
    } catch (error: any) {
      setError('Failed to load users');
    }
  };

  const loadRooms = async () => {
    try {
      const response = await messageAPI.getRooms();
      setRooms(response.data.rooms);
      setIsLoading(false);
    } catch (error: any) {
      setError('Failed to load chat rooms');
      setIsLoading(false);
    }
  };

  const loadMessages = async (roomId: string) => {
    try {
      const response = await messageAPI.getMessages(roomId);
      setMessages(response.data.messages);
    } catch (error: any) {
      setError('Failed to load messages');
    }
  };

  const handleNewMessage = (message: Message) => {
    if (message.room_id === selectedRoom) {
      setMessages((prev) => [...prev, message]);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!selectedRoom || !user) return;

    try {
      // Optimistic update
      const tempMessage: Message = {
        id: `temp-${Date.now()}`,
        room_id: selectedRoom,
        sender_id: user.id,
        content,
        created_at: new Date().toISOString(),
        sender_first_name: user.firstName,
        sender_last_name: user.lastName,
        sender_username: user.username,
      };
      
      setMessages((prev) => [...prev, tempMessage]);
      
      // Send via socket
      socketService.sendMessage(selectedRoom, content, user.id);
    } catch (error: any) {
      setError('Failed to send message');
      // Remove optimistic message on error
      setMessages((prev) => prev.filter(msg => msg.id !== tempMessage.id));
    }
  };

  const handleStartChat = async (otherUserId: string) => {
    try {
      const response = await messageAPI.createDirectRoom(otherUserId);
      const roomId = response.data.roomId;
      
      // Add to rooms list if not already there
      if (!rooms.some(room => room.roomId === roomId)) {
        const otherUser = users.find(u => u.id === otherUserId);
        setRooms((prev) => [
          ...prev,
          {
            roomId,
            type: 'direct',
            lastMessageTime: new Date().toISOString(),
            otherUser,
          },
        ]);
      }
      
      setSelectedRoom(roomId);
    } catch (error: any) {
      setError('Failed to start chat');
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Chat App</h1>
              <p className="text-sm text-gray-600">
                Welcome, {user?.firstName} {user?.lastName}!
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.location.href = '/profile'}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Users and Rooms */}
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Direct Messages</h2>
            <div className="space-y-2">
              {users.map((userItem) => (
                <button
                  key={userItem.id}
                  onClick={() => handleStartChat(userItem.id)}
                  className="w-full text-left p-3 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <div className="font-medium text-gray-900">
                    {userItem.firstName} {userItem.lastName}
                  </div>
                  <div className="text-sm text-gray-500">@{userItem.username}</div>
                </button>
              ))}
            </div>

            <h2 className="text-lg font-semibold text-gray-900 mt-6 mb-4">Chat Rooms</h2>
            <div className="space-y-2">
              {rooms.map((room) => (
                <button
                  key={room.roomId}
                  onClick={() => setSelectedRoom(room.roomId)}
                  className={`w-full text-left p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    selectedRoom === room.roomId
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium text-gray-900">
                    {room.type === 'direct' && room.otherUser
                      ? `${room.otherUser.firstName} ${room.otherUser.lastName}`
                      : room.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {room.type === 'direct' && room.otherUser
                      ? `@${room.otherUser.username}`
                      : 'Group Chat'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedRoom ? (
            <>
              <ChatWindow
                room={rooms.find(r => r.roomId === selectedRoom)}
                messages={messages}
              />
              <MessageInput onSendMessage={handleSendMessage} />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Select a chat to start messaging
                </h3>
                <p className="text-gray-600">
                  Choose a user from the sidebar to start a conversation
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md shadow-lg">
          {error}
          <button
            onClick={() => setError('')}
            className="ml-4 text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatPage;