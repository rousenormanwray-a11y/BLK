import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { PoolIcons } from '../icons/PoolIcons';

interface CrewChatProps {
  crewId: number;
  tournamentId?: number;
  tournamentTitle?: string;
}

const CrewChat: React.FC<CrewChatProps> = ({ crewId, tournamentId, tournamentTitle }) => {
  const {
    activeRoom,
    setActiveRoom,
    messages,
    sendMessage,
    editMessage,
    deleteMessage,
    addReaction,
    removeReaction,
    createRoom,
    isConnected,
    connectionStatus,
    typingUsers
  } = useChat();

  const [messageInput, setMessageInput] = useState('');
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when component mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      sendMessage(messageInput);
      setMessageInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEditMessage = (messageId: string, currentMessage: string) => {
    setEditingMessage(messageId);
    setEditText(currentMessage);
  };

  const handleSaveEdit = () => {
    if (editingMessage && editText.trim()) {
      editMessage(editingMessage, editText);
      setEditingMessage(null);
      setEditText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingMessage(null);
    setEditText('');
  };

  const handleReaction = (messageId: string, emoji: string) => {
    addReaction(messageId, emoji);
    setShowEmojiPicker(false);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case 'system': return '🔔';
      case 'achievement': return '🏆';
      case 'match_update': return '🎯';
      case 'image': return '📷';
      default: return '';
    }
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'system': return 'bg-blue-100 text-blue-800';
      case 'achievement': return 'bg-yellow-100 text-yellow-800';
      case 'match_update': return 'bg-green-100 text-green-800';
      case 'image': return 'bg-purple-100 text-purple-800';
      default: return 'bg-oneshot-card-light text-oneshot-text';
    }
  };

  const commonEmojis = ['👍', '❤️', '😂', '😮', '😢', '😡', '🎯', '🏆', '🔥', '💯'];

  return (
    <div className="flex flex-col h-full bg-oneshot-card rounded-lg shadow-lg border border-oneshot-border">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-oneshot-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-xl">💬</span>
          </div>
          <div>
            <h3 className="font-semibold text-oneshot-text">
              {tournamentId ? `${tournamentTitle} Chat` : 'Crew Chat'}
            </h3>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
              <span className="text-sm text-oneshot-text-muted">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2 text-oneshot-text-muted hover:text-oneshot-text rounded-full hover:bg-oneshot-card-light transition-colors"
          >
            😊
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <PoolIcons.Chat className="mx-auto h-12 w-12 text-oneshot-text-muted" />
            <h3 className="mt-2 text-sm font-medium text-oneshot-text">No messages yet</h3>
            <p className="mt-1 text-sm text-oneshot-text-muted">Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className="flex items-start space-x-3 group">
              {/* Avatar */}
              <div className="w-8 h-8 bg-oneshot-card-light rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm">{message.user_avatar}</span>
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-sm text-oneshot-text">
                    {message.user_nickname}
                  </span>
                  {message.message_type !== 'text' && (
                    <span className={`px-2 py-1 text-xs rounded-full ${getMessageTypeColor(message.message_type)}`}>
                      {getMessageTypeIcon(message.message_type)} {message.message_type.replace('_', ' ')}
                    </span>
                  )}
                  <span className="text-xs text-oneshot-text-muted">
                    {formatTime(message.created_at)}
                  </span>
                  {message.is_edited && (
                    <span className="text-xs text-oneshot-text-muted">(edited)</span>
                  )}
                </div>

                {/* Message Text */}
                {editingMessage === message.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full px-3 py-2 border border-oneshot-border rounded-md focus:outline-none focus:ring-2 focus:ring-oneshot-primary bg-oneshot-card-light text-oneshot-text"
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSaveEdit}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="px-3 py-1 text-sm bg-oneshot-primary text-oneshot-bg rounded hover:bg-green-400 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-oneshot-card-light rounded-lg p-3">
                    <p className="text-oneshot-text whitespace-pre-wrap">{message.message}</p>
                    
                    {/* Image Message */}
                    {message.message_type === 'image' && message.metadata?.image_url && (
                      <div className="mt-2">
                        <img
                          src={message.metadata.image_url}
                          alt="Shared image"
                          className="max-w-xs rounded-lg"
                        />
                      </div>
                    )}

                    {/* Match Update */}
                    {message.message_type === 'match_update' && message.metadata?.match_id && (
                      <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                        <p className="text-sm text-green-800">
                          🎯 Match Update: {message.metadata.tournament_title}
                        </p>
                      </div>
                    )}

                    {/* Achievement */}
                    {message.message_type === 'achievement' && message.metadata?.achievement_id && (
                      <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                        <p className="text-sm text-yellow-800">
                          🏆 Achievement Unlocked!
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Reactions */}
                {message.reactions && message.reactions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {message.reactions.map((reaction) => (
                      <button
                        key={reaction.id}
                        onClick={() => removeReaction(message.id, reaction.emoji)}
                        className="flex items-center space-x-1 px-2 py-1 bg-oneshot-card-light rounded-full text-sm hover:bg-oneshot-border transition-colors"
                      >
                        <span>{reaction.emoji}</span>
                        <span className="text-xs text-oneshot-text-muted">1</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Message Actions */}
                <div className="flex items-center space-x-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setShowEmojiPicker(true)}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    React
                  </button>
                  {message.user_id === 'current_user' && (
                    <>
                      <button
                        onClick={() => handleEditMessage(message.id, message.message)}
                        className="text-xs text-gray-500 hover:text-gray-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteMessage(message.id)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div className="p-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {commonEmojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  // Add reaction to last message or send as message
                  if (messages.length > 0) {
                    handleReaction(messages[messages.length - 1].id, emoji);
                  } else {
                    sendMessage(emoji);
                  }
                }}
                className="text-2xl hover:bg-gray-100 rounded p-1"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Typing Indicators */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </p>
        </div>
      )}

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <input
            ref={inputRef}
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!isConnected}
          />
          <button
            onClick={handleSendMessage}
            disabled={!messageInput.trim() || !isConnected}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default CrewChat;
