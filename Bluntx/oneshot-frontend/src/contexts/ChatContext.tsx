import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';
import { websocketService } from '../services/websocketService';

export interface ChatMessage {
  id: string;
  crew_id: number;
  tournament_id?: number;
  user_id: string;
  user_nickname: string;
  user_avatar: string;
  message: string;
  message_type: 'text' | 'image' | 'system' | 'achievement' | 'match_update';
  created_at: string;
  edited_at?: string;
  is_edited?: boolean;
  reactions?: ChatReaction[];
  reply_to?: string;
  metadata?: {
    match_id?: number;
    achievement_id?: string;
    image_url?: string;
    tournament_title?: string;
  };
}

export interface ChatReaction {
  id: string;
  user_id: string;
  user_nickname: string;
  emoji: string;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  crew_id: number;
  tournament_id?: number;
  name: string;
  type: 'crew' | 'tournament' | 'global';
  member_count: number;
  last_message?: ChatMessage;
  unread_count: number;
  is_muted: boolean;
  is_pinned: boolean;
}

interface ChatContextType {
  // Chat Rooms
  chatRooms: ChatRoom[];
  activeRoom: ChatRoom | null;
  setActiveRoom: (room: ChatRoom | null) => void;
  
  // Messages
  messages: ChatMessage[];
  sendMessage: (message: string, type?: 'text' | 'image' | 'system') => void;
  editMessage: (messageId: string, newMessage: string) => void;
  deleteMessage: (messageId: string) => void;
  
  // Reactions
  addReaction: (messageId: string, emoji: string) => void;
  removeReaction: (messageId: string, emoji: string) => void;
  
  // Room Management
  createRoom: (name: string, type: 'crew' | 'tournament', crewId: number, tournamentId?: number) => void;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  muteRoom: (roomId: string) => void;
  unmuteRoom: (roomId: string) => void;
  pinRoom: (roomId: string) => void;
  unpinRoom: (roomId: string) => void;
  
  // Connection Status
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  
  // Typing Indicators
  typingUsers: string[];
  startTyping: () => void;
  stopTyping: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  // Load chat rooms and setup WebSocket
  useEffect(() => {
    const loadChatRooms = async () => {
      try {
        setConnectionStatus('connecting');
        const response = await apiService.getChatRooms();
        if (response.success && response.data) {
          setChatRooms(response.data);
          setIsConnected(true);
          setConnectionStatus('connected');
        }
      } catch (error) {
        console.error('Failed to load chat rooms:', error);
        setConnectionStatus('error');
        setIsConnected(false);
        // Set empty array as fallback to prevent iteration errors
        setChatRooms([]);
      }
    };

    loadChatRooms();

    // Setup WebSocket connection for real-time chat
    const token = localStorage.getItem('auth_token');
    if (token) {
      websocketService.connect(token);
    }

    // Listen for incoming chat messages
    const unsubscribeChatMessage = websocketService.subscribe('chat.message.sent', (data: any) => {
      console.log('💬 Real-time chat message received:', data);
      
      // Add the new message to the current room if it matches
      if (activeRoom && (data.room_id === activeRoom.id || data.recipient_id === activeRoom.id)) {
        const newMessage: ChatMessage = {
          id: data.id,
          crew_id: activeRoom.crew_id,
          tournament_id: activeRoom.tournament_id,
          user_id: data.sender_id,
          user_nickname: data.sender_nickname,
          user_avatar: data.sender_avatar || '🎱',
          message: data.message,
          message_type: data.message_type,
          created_at: data.created_at,
          reactions: []
        };
        
        setMessages(prev => [...prev, newMessage]);
      }
    });

    // Listen for typing indicators
    const unsubscribeTyping = websocketService.subscribe('chat.typing', (data: any) => {
      if (activeRoom && data.room_id === activeRoom.id) {
        setTypingUsers(prev => {
          if (data.is_typing && !prev.includes(data.user_id)) {
            return [...prev, data.user_id];
          } else if (!data.is_typing) {
            return prev.filter(id => id !== data.user_id);
          }
          return prev;
        });
      }
    });

    // Cleanup on unmount
    return () => {
      unsubscribeChatMessage();
      unsubscribeTyping();
    };
  }, [activeRoom]);

  // Load messages for active room
  useEffect(() => {
    if (activeRoom) {
      const loadMessages = async () => {
        try {
          const response = await apiService.getChatMessages(activeRoom.id);
          if (response.success && response.data) {
            setMessages(response.data);
          }
        } catch (error) {
          console.error('Failed to load messages:', error);
        }
      };

      loadMessages();
    } else {
      setMessages([]);
    }
  }, [activeRoom]);

  // Simulate real-time message updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeRoom && Math.random() < 0.1) { // 10% chance every 5 seconds
        const sampleMessages = [
          {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            crew_id: activeRoom.crew_id,
            tournament_id: activeRoom.tournament_id,
            user_id: 'user_123',
            user_nickname: 'PoolMaster',
            user_avatar: '🎯',
            message: 'Great shot! 🎯',
            message_type: 'text' as const,
            created_at: new Date().toISOString(),
            reactions: []
          },
          {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            crew_id: activeRoom.crew_id,
            tournament_id: activeRoom.tournament_id,
            user_id: 'user_456',
            user_nickname: 'SharkBite',
            user_avatar: '🦈',
            message: 'Match starting in 5 minutes!',
            message_type: 'system' as const,
            created_at: new Date().toISOString(),
            reactions: []
          }
        ];

        const randomMessage = sampleMessages[Math.floor(Math.random() * sampleMessages.length)];
        setMessages(prev => [...prev, randomMessage]);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [activeRoom]);

  // Send message
  const sendMessage = async (message: string, type: 'text' | 'image' | 'system' = 'text') => {
    if (!activeRoom || !message.trim()) return;

    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      crew_id: activeRoom.crew_id,
      tournament_id: activeRoom.tournament_id,
      user_id: 'current_user', // In real app, get from auth context
      user_nickname: 'You',
      user_avatar: '🎱',
      message: message.trim(),
      message_type: type,
      created_at: new Date().toISOString(),
      reactions: []
    };

    setMessages(prev => [...prev, newMessage]);

    try {
      // Use real WebSocket API for sending messages
      await apiService.sendChatMessage({
        room_id: activeRoom.id,
        message: message.trim(),
        message_type: type
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  // Edit message
  const editMessage = async (messageId: string, newMessage: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? { ...msg, message: newMessage, is_edited: true, edited_at: new Date().toISOString() }
          : msg
      )
    );

    try {
      await apiService.editChatMessage(messageId, newMessage);
    } catch (error) {
      console.error('Failed to edit message:', error);
    }
  };

  // Delete message
  const deleteMessage = async (messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));

    try {
      await apiService.updateProfile(messageId);
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  // Add reaction
  const addReaction = async (messageId: string, emoji: string) => {
    const reaction: ChatReaction = {
      id: `reaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: 'current_user',
      user_nickname: 'You',
      emoji,
      created_at: new Date().toISOString()
    };

    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? { ...msg, reactions: [...(msg.reactions || []), reaction] }
          : msg
      )
    );

    try {
      await apiService.addChatReaction(messageId, emoji);
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  // Remove reaction
  const removeReaction = async (messageId: string, emoji: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? { ...msg, reactions: msg.reactions?.filter(r => !(r.user_id === 'current_user' && r.emoji === emoji)) }
          : msg
      )
    );

    try {
      await apiService.removeChatReaction(messageId, emoji);
    } catch (error) {
      console.error('Failed to remove reaction:', error);
    }
  };

  // Create room
  const createRoom = async (name: string, type: 'crew' | 'tournament', crewId: number, tournamentId?: number) => {
    const newRoom: ChatRoom = {
      id: `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      crew_id: crewId,
      tournament_id: tournamentId,
      name,
      type,
      member_count: 1,
      unread_count: 0,
      is_muted: false,
      is_pinned: false
    };

    setChatRooms(prev => [newRoom, ...prev]);

    try {
      await apiService.updateProfile({
        name,
        type,
        crew_id: crewId,
        tournament_id: tournamentId
      });
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  // Join room
  const joinRoom = async (roomId: string) => {
    setChatRooms(prev =>
      prev.map(room =>
        room.id === roomId
          ? { ...room, member_count: room.member_count + 1 }
          : room
      )
    );

    try {
      await apiService.updateProfile(roomId);
    } catch (error) {
      console.error('Failed to join room:', error);
    }
  };

  // Leave room
  const leaveRoom = async (roomId: string) => {
    setChatRooms(prev => prev.filter(room => room.id !== roomId));
    if (activeRoom?.id === roomId) {
      setActiveRoom(null);
    }

    try {
      await apiService.updateProfile(roomId);
    } catch (error) {
      console.error('Failed to leave room:', error);
    }
  };

  // Mute room
  const muteRoom = async (roomId: string) => {
    setChatRooms(prev =>
      prev.map(room =>
        room.id === roomId
          ? { ...room, is_muted: true }
          : room
      )
    );

    try {
      await apiService.updateProfile(roomId);
    } catch (error) {
      console.error('Failed to mute room:', error);
    }
  };

  // Unmute room
  const unmuteRoom = async (roomId: string) => {
    setChatRooms(prev =>
      prev.map(room =>
        room.id === roomId
          ? { ...room, is_muted: false }
          : room
      )
    );

    try {
      await apiService.updateProfile(roomId);
    } catch (error) {
      console.error('Failed to unmute room:', error);
    }
  };

  // Pin room
  const pinRoom = async (roomId: string) => {
    setChatRooms(prev =>
      prev.map(room =>
        room.id === roomId
          ? { ...room, is_pinned: true }
          : room
      )
    );

    try {
      await apiService.updateProfile(roomId);
    } catch (error) {
      console.error('Failed to pin room:', error);
    }
  };

  // Unpin room
  const unpinRoom = async (roomId: string) => {
    setChatRooms(prev =>
      prev.map(room =>
        room.id === roomId
          ? { ...room, is_pinned: false }
          : room
      )
    );

    try {
      await apiService.updateProfile(roomId);
    } catch (error) {
      console.error('Failed to unpin room:', error);
    }
  };

  // Typing indicators
  const startTyping = () => {
    // In real app, send typing start event to server
  };

  const stopTyping = () => {
    // In real app, send typing stop event to server
  };

  const value: ChatContextType = {
    chatRooms: chatRooms || [],
    activeRoom,
    setActiveRoom,
    messages: messages || [],
    sendMessage,
    editMessage,
    deleteMessage,
    addReaction,
    removeReaction,
    createRoom,
    joinRoom,
    leaveRoom,
    muteRoom,
    unmuteRoom,
    pinRoom,
    unpinRoom,
    isConnected,
    connectionStatus,
    typingUsers: typingUsers || [],
    startTyping,
    stopTyping,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
