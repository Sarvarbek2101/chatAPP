import React from 'react';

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

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
}

const MessageList: React.FC<MessageListProps> = ({ messages, currentUserId }) => {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-4">
      {messages.map((message) => {
        const isOwnMessage = message.sender_id === currentUserId;

        return (
          <div
            key={message.id}
            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md rounded-lg px-4 py-2 ${
                isOwnMessage
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {/* Sender Info for others' messages */}
              {!isOwnMessage && (
                <div className="flex items-center space-x-2 mb-1">
                  <div className="h-6 w-6 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium">
                    {message.sender_first_name?.charAt(0)}
                    {message.sender_last_name?.charAt(0)}
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {message.sender_first_name} {message.sender_last_name}
                  </div>
                </div>
              )}

              {/* Message Content */}
              <div className="break-words">{message.content}</div>

              {/* Message Time */}
              <div
                className={`text-xs mt-1 ${
                  isOwnMessage ? 'text-primary-200' : 'text-gray-500'
                }`}
              >
                {formatTime(message.created_at)}
              </div>
            </div>
          </div>
        );
      })}

      {messages.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <p className="text-gray-600">No messages yet. Start the conversation!</p>
        </div>
      )}
    </div>
  );
};

export default MessageList;