import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChatCircle, CheckCircle, Flag, Heart, PencilSimple, Trash, UserCircle, XCircle, Clock, Calendar, ArrowBendUpLeft } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  parent_id?: string;
  likes_count: number;
  is_liked: boolean;
  created_at: string;
  updated_at: string;
  user: {
    id: string;
    nickname: string;
    avatar?: string;
    tier: string;
    is_verified: boolean;
  };
  replies?: Comment[];
  is_editing?: boolean;
  is_deleted?: boolean;
}

interface CommentSystemProps {
  postId: string;
  onClose?: () => void;
}

const AdvancedCommentSystem: React.FC<CommentSystemProps> = ({ postId, onClose }) => {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'oldest'>('recent');
  const [showReplies, setShowReplies] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  // Fetch comments for the post
  const { data: comments, isLoading: commentsLoading, refetch: refetchComments } = useQuery({
    queryKey: ['post-comments', postId, sortBy],
    queryFn: () => apiService.get(`/feed/${postId}/comments?sort=${sortBy}`),
    select: (response) => response.data?.comments || []
  });

  // Add new comment
  const addCommentMutation = useMutation({
    mutationFn: (data: { content: string; parent_id?: string }) => 
      apiService.post(`/feed/${postId}/comment`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      setNewComment('');
      setReplyingTo(null);
    }
  });

  // Edit comment
  const editCommentMutation = useMutation({
    mutationFn: (data: { commentId: string; content: string }) => 
      apiService.put(`/feed/comments/${data.commentId}`, { content: data.content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      setEditingComment(null);
      setEditContent('');
    }
  });

  // Delete comment
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => apiService.delete(`/feed/comments/${commentId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
    }
  });

  // Like/unlike comment
  const toggleCommentLikeMutation = useMutation({
    mutationFn: (commentId: string) => apiService.post(`/feed/comments/${commentId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
    }
  });

  // Report comment
  const reportCommentMutation = useMutation({
    mutationFn: (data: { commentId: string; reason: string; description?: string }) => 
      apiService.post(`/feed/comments/${data.commentId}/report`, { reason: data.reason, description: data.description }),
    onSuccess: () => {
      console.log('Comment reported successfully');
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'novice': return 'text-gray-400';
      case 'intermediate': return 'text-blue-400';
      case 'advanced': return 'text-purple-400';
      case 'expert': return 'text-yellow-400';
      case 'master': return 'text-orange-400';
      case 'legend': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const handleReply = (commentId: string) => {
    setReplyingTo(commentId);
    setNewComment('');
  };

  const handleEdit = (comment: Comment) => {
    setEditingComment(comment.id);
    setEditContent(comment.content);
  };

  const handleSaveEdit = () => {
    if (editingComment && editContent.trim()) {
      editCommentMutation.mutate({ commentId: editingComment, content: editContent });
    }
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  const toggleReplies = (commentId: string) => {
    const newShowReplies = new Set(showReplies);
    if (newShowReplies.has(commentId)) {
      newShowReplies.delete(commentId);
    } else {
      newShowReplies.add(commentId);
    }
    setShowReplies(newShowReplies);
  };

  const renderComment = (comment: Comment, isReply: boolean = false) => (
    <div key={comment.id} className={`${isReply ? 'ml-8 mt-4' : 'mb-4'}`}>
      <GlassCard className="p-4">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
              {comment.user.avatar ? (
                <img 
                  src={comment.user.avatar} 
                  alt={comment.user.nickname}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <UserCircle className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h4 className="font-semibold text-white text-sm">{comment.user.nickname}</h4>
                {comment.user.is_verified && (
                  <CheckCircle className="w-3 h-3 text-blue-400" />
                )}
                <div className={`text-xs ${getTierColor(comment.user.tier)}`}>
                  {comment.user.tier}
                </div>
              </div>
              <span className="text-xs text-oneshot-text-muted">{formatDate(comment.created_at)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <AnimatedButton
              variant="secondary"
              onClick={() => reportCommentMutation.mutate({ commentId: comment.id, reason: 'spam' })}
              className="px-2 py-1 text-xs"
            >
              <Flag className="w-3 h-3" />
            </AnimatedButton>
            
            <AnimatedButton
              variant="danger"
              onClick={() => deleteCommentMutation.mutate(comment.id)}
              className="px-2 py-1 text-xs"
              disabled={deleteCommentMutation.isPending}
            >
              <Trash className="w-3 h-3" />
            </AnimatedButton>
          </div>
        </div>

        {/* Comment Content */}
        <div className="mb-3">
          {editingComment === comment.id ? (
            <div className="space-y-3">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                rows={3}
              />
              <div className="flex items-center space-x-2">
                <AnimatedButton
                  variant="primary"
                  onClick={handleSaveEdit}
                  className="px-3 py-1 text-xs"
                  disabled={!editContent.trim() || editCommentMutation.isPending}
                >
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Save
                </AnimatedButton>
                
                <AnimatedButton
                  variant="secondary"
                  onClick={handleCancelEdit}
                  className="px-3 py-1 text-xs"
                >
                  <XCircle className="w-3 h-3 mr-1" />
                  Cancel
                </AnimatedButton>
              </div>
            </div>
          ) : (
            <p className="text-white text-sm whitespace-pre-wrap">{comment.content}</p>
          )}
        </div>

        {/* Comment Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <AnimatedButton
              variant="secondary"
              onClick={() => toggleCommentLikeMutation.mutate(comment.id)}
              className={`flex items-center space-x-1 px-2 py-1 text-xs ${comment.is_liked ? 'text-red-400' : 'text-oneshot-text-muted'}`}
              disabled={toggleCommentLikeMutation.isPending}
            >
              <Heart className={`w-3 h-3 ${comment.is_liked ? 'fill-current' : ''}`} />
              <span>{comment.likes_count}</span>
            </AnimatedButton>
            
            {!isReply && (
              <AnimatedButton
                variant="secondary"
                onClick={() => handleReply(comment.id)}
                className="flex items-center space-x-1 px-2 py-1 text-xs text-oneshot-text-muted"
              >
                <ArrowBendUpLeft className="w-3 h-3" />
                <span>Reply</span>
              </AnimatedButton>
            )}
            
            <AnimatedButton
              variant="secondary"
              onClick={() => handleEdit(comment)}
              className="flex items-center space-x-1 px-2 py-1 text-xs text-oneshot-text-muted"
            >
              <PencilSimple className="w-3 h-3" />
              <span>Edit</span>
            </AnimatedButton>
          </div>
          
          {comment.replies && comment.replies.length > 0 && (
            <AnimatedButton
              variant="secondary"
              onClick={() => toggleReplies(comment.id)}
              className="flex items-center space-x-1 px-2 py-1 text-xs text-oneshot-text-muted"
            >
              <ChatCircle className="w-3 h-3" />
              <span>{comment.replies.length} {showReplies.has(comment.id) ? 'Hide' : 'Show'} Replies</span>
            </AnimatedButton>
          )}
        </div>

        {/* Reply Input */}
        {replyingTo === comment.id && (
          <div className="mt-4 pt-4 border-t border-oneshot-border">
            <div className="space-y-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a reply..."
                className="w-full px-3 py-2 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                rows={3}
              />
              <div className="flex items-center space-x-2">
                <AnimatedButton
                  variant="primary"
                  onClick={() => addCommentMutation.mutate({ content: newComment, parent_id: comment.id })}
                  className="px-3 py-1 text-xs"
                  disabled={!newComment.trim() || addCommentMutation.isPending}
                >
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Reply
                </AnimatedButton>
                
                <AnimatedButton
                  variant="secondary"
                  onClick={() => setReplyingTo(null)}
                  className="px-3 py-1 text-xs"
                >
                  <XCircle className="w-3 h-3 mr-1" />
                  Cancel
                </AnimatedButton>
              </div>
            </div>
          </div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && showReplies.has(comment.id) && (
          <div className="mt-4 space-y-4">
            {comment.replies.map((reply) => renderComment(reply, true))}
          </div>
        )}
      </GlassCard>
    </div>
  );

  if (commentsLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Comments</h1>
              <p className="text-oneshot-text-muted">Join the conversation</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{comments?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Comments</div>
              </div>
              
              {onClose && (
                <AnimatedButton
                  variant="secondary"
                  onClick={onClose}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Close
                </AnimatedButton>
              )}
            </div>
          </div>
        </div>

        {/* Sort Options */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'recent', label: 'Recent', icon: Clock },
            { key: 'popular', label: 'Popular', icon: Heart },
            { key: 'oldest', label: 'Oldest', icon: Calendar }
          ].map((sort) => (
            <button
              key={sort.key}
              onClick={() => setSortBy(sort.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                sortBy === sort.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <sort.icon className="w-4 h-4" />
              <span>{sort.label}</span>
            </button>
          ))}
        </div>

        {/* Add Comment */}
        <GlassCard className="p-6 mb-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Add a Comment</h3>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
              rows={4}
            />
            <div className="flex items-center justify-end space-x-3">
              <AnimatedButton
                variant="secondary"
                onClick={() => setNewComment('')}
              >
                Clear
              </AnimatedButton>
              
              <AnimatedButton
                variant="primary"
                onClick={() => addCommentMutation.mutate({ content: newComment })}
                disabled={!newComment.trim() || addCommentMutation.isPending}
              >
                {addCommentMutation.isPending ? 'Posting...' : 'Post Comment'}
              </AnimatedButton>
            </div>
          </div>
        </GlassCard>

        {/* Comments List */}
        <div className="space-y-4">
          {comments && comments.length > 0 ? (
            comments.map((comment: any) => renderComment(comment))
          ) : (
            <GlassCard className="p-8 text-center">
              <ChatCircle className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">No Comments Yet</h4>
              <p className="text-oneshot-text-muted">Be the first to share your thoughts!</p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedCommentSystem;

