import React, { useEffect, useRef } from 'react';

interface Room {
  roomId: string;
  type: 'direct' | 'group';
  otherUser?: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    bio?: string;
  };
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

interface ChatWindowProps {
  room: Room | undefined;
  messages: Message[];
}

const ChatWindow: React.FC<ChatWindowProps> = ({ room, messages }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.created_at);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, Message[]>);

  if (!room) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No chat selected
          </h3>
          <p className="text-gray-600">
            Select a chat from the sidebar to start messaging
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-primary-600 font-semibold">
                {room.type === 'direct' && room.otherUser
                  ? `${room.otherUser.firstName.charAt(0)}${room.otherUser.lastName.charAt(0)}`
                  : room.name?.charAt(0) || 'G'}
              </span>
            </div>
          </div>
          <div className="ml-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {room.type === 'direct' && room.otherUser
                ? `${room.otherUser.firstName} ${room.otherUser.lastName}`
                : room.name}
            </h2>
            <p className="text-sm text-gray-500">
              {room.type === 'direct' && room.otherUser
                ? `@${room.otherUser.username}`
                : `${room.type} chat`}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date} className="space-y-4">
            {/* Date Separator */}
            <div className="flex items-center justify-center">
              <div className="px-4 py-1 bg-gray-200 rounded-full text-sm text-gray-700">
                {date}
              </div>
            </div>

            {/* Messages for this date */}
            {dateMessages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender_id === room.otherUser?.id
                    ? 'justify-start'
                    : 'justify-end'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md rounded-lg px-4 py-2 ${
                    message.sender_id === room.otherUser?.id
                      ? 'bg-white border border-gray-200'
                      : 'bg-primary-600 text-white'
                  }`}
                >
                  {/* Sender Info */}
                  {message.sender_id === room.otherUser?.id && (
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {message.sender_first_name} {message.sender_last_name}
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="break-words">{message.content}</div>

                  {/* Message Time */}
                  <div
                    className={`text-xs mt-1 ${
                      message.sender_id === room.otherUser?.id
                        ? 'text-gray-500'
                        : 'text-primary-200'
                    }`}
                  >
                    {formatTime(message.created_at)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}

        {/* Empty State */}
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No messages yet
              </h3>
              <p className="text-gray-600">
                Start the conversation by sending a message
              </p>
            </div>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default ChatWindow;