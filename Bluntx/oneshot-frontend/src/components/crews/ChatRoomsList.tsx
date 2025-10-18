import React, { useState } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { PoolIcons } from '../icons/PoolIcons';

const ChatRoomsList: React.FC = () => {
  const {
    chatRooms,
    activeRoom,
    setActiveRoom,
    createRoom,
    joinRoom,
    leaveRoom,
    muteRoom,
    unmuteRoom,
    pinRoom,
    unpinRoom,
    isConnected
  } = useChat();

  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomType, setNewRoomType] = useState<'crew' | 'tournament'>('crew');

  const handleCreateRoom = () => {
    if (newRoomName.trim()) {
      createRoom(newRoomName.trim(), newRoomType, 1); // In real app, get crew ID from context
      setNewRoomName('');
      setShowCreateRoom(false);
    }
  };

  const formatLastMessage = (message: any) => {
    if (!message) return 'No messages yet';
    const maxLength = 50;
    return message.message.length > maxLength 
      ? message.message.substring(0, maxLength) + '...'
      : message.message;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
    return date.toLocaleDateString();
  };

  const getRoomTypeIcon = (type: string) => {
    switch (type) {
      case 'crew': return '👥';
      case 'tournament': return '🏆';
      case 'global': return '🌍';
      default: return '💬';
    }
  };

  const getRoomTypeColor = (type: string) => {
    switch (type) {
      case 'crew': return 'bg-blue-100 text-blue-800';
      case 'tournament': return 'bg-green-100 text-green-800';
      case 'global': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Sort rooms: pinned first, then by last message time
  const sortedRooms = [...(chatRooms || [])].sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    if (a.last_message && b.last_message) {
      return new Date(b.last_message.created_at).getTime() - new Date(a.last_message.created_at).getTime();
    }
    return 0;
  });

  return (
    <div className="w-80 bg-oneshot-card rounded-lg shadow-lg border border-oneshot-border">
      {/* Header */}
      <div className="p-4 border-b border-oneshot-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-oneshot-text">Chat Rooms</h2>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-oneshot-primary' : 'bg-oneshot-danger'
            }`}></div>
            <button
              onClick={() => setShowCreateRoom(true)}
              className="p-1 text-oneshot-text-muted hover:text-oneshot-text rounded-full hover:bg-oneshot-card-light transition-colors"
            >
              <PoolIcons.Plus className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Create Room Modal */}
      {showCreateRoom && (
        <div className="absolute inset-0 bg-oneshot-overlay flex items-center justify-center z-50">
          <div className="bg-oneshot-card rounded-lg p-6 w-96 border border-oneshot-border">
            <h3 className="text-lg font-semibold mb-4 text-oneshot-text">Create New Room</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
                  Room Name
                </label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  className="w-full px-3 py-2 border border-oneshot-border rounded-md focus:outline-none focus:ring-2 focus:ring-oneshot-primary bg-oneshot-card-light text-oneshot-text"
                  placeholder="Enter room name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-oneshot-text-muted mb-2">
                  Room Type
                </label>
                <select
                  value={newRoomType}
                  onChange={(e) => setNewRoomType(e.target.value as 'crew' | 'tournament')}
                  className="w-full px-3 py-2 border border-oneshot-border rounded-md focus:outline-none focus:ring-2 focus:ring-oneshot-primary bg-oneshot-card-light text-oneshot-text"
                >
                  <option value="crew">Crew Chat</option>
                  <option value="tournament">Tournament Chat</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleCreateRoom}
                className="flex-1 bg-oneshot-primary text-oneshot-bg py-2 px-4 rounded-md hover:bg-green-400 transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => setShowCreateRoom(false)}
                className="flex-1 bg-oneshot-card-light text-oneshot-text py-2 px-4 rounded-md hover:bg-oneshot-border transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rooms List */}
      <div className="divide-y divide-oneshot-border max-h-96 overflow-y-auto">
        {sortedRooms.length === 0 ? (
          <div className="p-8 text-center">
            <PoolIcons.Chat className="mx-auto h-12 w-12 text-oneshot-text-muted" />
            <h3 className="mt-2 text-sm font-medium text-oneshot-text">No chat rooms</h3>
            <p className="mt-1 text-sm text-oneshot-text-muted">Create a room to start chatting!</p>
          </div>
        ) : (
          sortedRooms.map((room) => (
            <div
              key={room.id}
              className={`p-4 hover:bg-oneshot-card-light cursor-pointer transition-colors ${
                activeRoom?.id === room.id ? 'bg-oneshot-card-light border-r-2 border-oneshot-primary' : ''
              }`}
              onClick={() => setActiveRoom(room)}
            >
              <div className="flex items-start space-x-3">
                {/* Room Icon */}
                <div className="w-10 h-10 bg-oneshot-card-light rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">{getRoomTypeIcon(room.type)}</span>
                </div>

                {/* Room Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-oneshot-text truncate">
                      {room.name}
                      {room.is_pinned && <span className="ml-1 text-oneshot-gold">📌</span>}
                    </h3>
                    <div className="flex items-center space-x-1">
                      {room.unread_count > 0 && (
                        <span className="bg-oneshot-danger text-oneshot-text text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                          {room.unread_count > 99 ? '99+' : room.unread_count}
                        </span>
                      )}
                      {room.is_muted && (
                        <span className="text-oneshot-text-muted">🔇</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`px-2 py-1 text-xs rounded-full ${getRoomTypeColor(room.type)}`}>
                      {room.type}
                    </span>
                    <span className="text-xs text-oneshot-text-muted">
                      {room.member_count} member{room.member_count !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {room.last_message && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 truncate">
                        {formatLastMessage(room.last_message)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTime(room.last_message.created_at)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Room Actions */}
                <div className="flex flex-col space-y-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (room.is_pinned) {
                        unpinRoom(room.id);
                      } else {
                        pinRoom(room.id);
                      }
                    }}
                    className={`p-1 rounded ${
                      room.is_pinned ? 'text-yellow-500' : 'text-gray-400'
                    } hover:bg-gray-100`}
                  >
                    📌
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (room.is_muted) {
                        unmuteRoom(room.id);
                      } else {
                        muteRoom(room.id);
                      }
                    }}
                    className={`p-1 rounded ${
                      room.is_muted ? 'text-red-500' : 'text-gray-400'
                    } hover:bg-gray-100`}
                  >
                    🔇
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      leaveRoom(room.id);
                    }}
                    className="p-1 text-red-400 hover:text-red-600 hover:bg-gray-100 rounded"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{chatRooms.length} room{chatRooms.length !== 1 ? 's' : ''}</span>
          <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatRoomsList;
