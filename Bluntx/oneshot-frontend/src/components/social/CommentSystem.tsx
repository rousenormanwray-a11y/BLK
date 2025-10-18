import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';
import { 
  ChatCircle,
  Heart,
  ArrowBendUpLeft,
  Flag,
  DotsThree
} from 'phosphor-react';
import { AnimatedButton, PremiumBadge, GlassCard } from '../ui';

interface Comment {
  id: string;
  user: {
    id: string;
    nickname: string;
    avatar: string;
    tier: string;
    isVerified: boolean;
  };
  content: string;
  likes_count: number;
  replies_count: number;
  is_liked: boolean;
  created_at: string;
  replies?: Comment[];
}

interface CommentSystemProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
}

const CommentSystem: React.FC<CommentSystemProps> = ({
  postId,
  isOpen,
  onClose
}) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();
  
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch comments
  const { data: comments, isLoading, refetch } = useQuery({
    queryKey: ['comments', postId],
    queryFn: async () => {
      const response = await apiService.get(`/feed/${postId}/comments`);
      return response.data.comments;
    },
    enabled: isOpen,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiService.post(`/feed/${postId}/comment`, {
        content,
        parent_id: replyingTo
      });
      return response.data;
    },
    onSuccess: () => {
      setNewComment('');
      setReplyingTo(null);
      setReplyContent('');
      refetch();
      showSuccess('Comment added successfully!');
    },
    onError: () => {
      showError('Failed to add comment');
    }
  });

  // Like comment mutation
  const likeCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const response = await apiService.post(`/feed/comments/${commentId}/like`);
      return response.data;
    },
    onSuccess: () => {
      refetch();
    },
    onError: () => {
      showError('Failed to like comment');
    }
  });

  // Handle comment submission
  const handleSubmitComment = () => {
    if (!newComment.trim()) return;
    addCommentMutation.mutate(newComment);
  };

  // Handle reply submission
  const handleSubmitReply = (parentId: string) => {
    if (!replyContent.trim()) return;
    setReplyingTo(parentId);
    addCommentMutation.mutate(replyContent);
  };

  // Handle comment like
  const handleLikeComment = (commentId: string) => {
    likeCommentMutation.mutate(commentId);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [newComment]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="bg-oneshot-bg w-full max-w-2xl max-h-[80vh] rounded-t-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-oneshot-border">
          <h3 className="text-lg font-semibold text-oneshot-text">Comments</h3>
          <AnimatedButton
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-oneshot-text-muted"
          >
            ✕
          </AnimatedButton>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-oneshot-primary border-t-transparent rounded-full mx-auto"></div>
              <p className="text-oneshot-text-muted mt-2">Loading comments...</p>
            </div>
          ) : comments?.length === 0 ? (
            <div className="text-center py-8">
              <ChatCircle size={48} className="text-oneshot-text-muted mx-auto mb-2" />
              <p className="text-oneshot-text-muted">No comments yet</p>
              <p className="text-oneshot-text-muted text-sm">Be the first to comment!</p>
            </div>
          ) : (
            <AnimatePresence>
              {comments?.map((comment: Comment) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-3"
                >
                  <GlassCard className="p-4">
                    {/* Comment Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={comment.user.avatar} 
                          alt={comment.user.nickname}
                          className="w-8 h-8 rounded-full border border-oneshot-primary"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-oneshot-text">
                              {comment.user.nickname}
                            </span>
                            <PremiumBadge variant={comment.user.tier} size="xs">
                              {comment.user.tier.toUpperCase()}
                            </PremiumBadge>
                            {comment.user.isVerified && (
                              <span className="text-blue-500 text-xs">✓</span>
                            )}
                          </div>
                          <span className="text-xs text-oneshot-text-muted">
                            {new Date(comment.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      
                      <AnimatedButton
                        variant="ghost"
                        size="sm"
                        className="text-oneshot-text-muted"
                      >
                        <DotsThree size={16} />
                      </AnimatedButton>
                    </div>

                    {/* Comment Content */}
                    <p className="text-oneshot-text mb-3">{comment.content}</p>

                    {/* Comment Actions */}
                    <div className="flex items-center space-x-4">
                      <AnimatedButton
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLikeComment(comment.id)}
                        className={`flex items-center space-x-1 ${
                          comment.is_liked ? 'text-red-500' : 'text-oneshot-text-muted'
                        }`}
                      >
                        {comment.is_liked ? (
                          <Heart size={16} weight="fill" />
                        ) : (
                          <Heart size={16} />
                        )}
                        <span>{comment.likes_count}</span>
                      </AnimatedButton>

                      <AnimatedButton
                        variant="ghost"
                        size="sm"
                        onClick={() => setReplyingTo(comment.id)}
                        className="flex items-center space-x-1 text-oneshot-text-muted"
                      >
                        <ArrowBendUpLeft size={16} />
                        <span>Reply</span>
                      </AnimatedButton>

                      <AnimatedButton
                        variant="ghost"
                        size="sm"
                        className="text-oneshot-text-muted"
                      >
                        <Flag size={16} />
                      </AnimatedButton>
                    </div>

                    {/* Reply Input */}
                    <AnimatePresence>
                      {replyingTo === comment.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 pt-3 border-t border-oneshot-border"
                        >
                          <div className="flex space-x-2">
                            <textarea
                              value={replyContent}
                              onChange={(e) => setReplyContent(e.target.value)}
                              placeholder="Write a reply..."
                              className="flex-1 bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                              rows={2}
                            />
                            <AnimatedButton
                              variant="primary"
                              size="sm"
                              onClick={() => handleSubmitReply(comment.id)}
                              disabled={!replyContent.trim() || addCommentMutation.isPending}
                            >
                              Reply
                            </AnimatedButton>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Comment Input */}
        <div className="p-4 border-t border-oneshot-border">
          <div className="flex space-x-3">
            <img 
              src={user?.avatar || '/default-avatar.png'} 
              alt="Your avatar"
              className="w-8 h-8 rounded-full border border-oneshot-primary"
            />
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="w-full bg-oneshot-card border border-oneshot-border rounded-lg px-3 py-2 text-oneshot-text placeholder-oneshot-text-muted focus:outline-none focus:border-oneshot-primary resize-none"
                rows={1}
                maxLength={500}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-oneshot-text-muted">
                  {newComment.length}/500
                </span>
                <AnimatedButton
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || addCommentMutation.isPending}
                >
                  {addCommentMutation.isPending ? 'Posting...' : 'Post'}
                </AnimatedButton>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CommentSystem;
