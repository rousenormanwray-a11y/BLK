import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';

interface PostMatchFeedbackProps {
  challengeId: string;
  opponentId: string;
  opponentNickname: string;
  onClose: () => void;
}

const PostMatchFeedback: React.FC<PostMatchFeedbackProps> = ({ 
  challengeId, 
  opponentId, 
  opponentNickname, 
  onClose 
}) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  const submitFeedbackMutation = useMutation({
    mutationFn: (data: { to_user_id: string; rating: number; comment?: string }) =>
      apiService.submitChallengeFeedback(challengeId, data),
    onSuccess: () => {
      showSuccess('Feedback submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      onClose();
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to submit feedback');
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      showError('Please select a rating');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitFeedbackMutation.mutateAsync({
        to_user_id: opponentId,
        rating,
        comment: comment.trim() || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingDescription = (rating: number) => {
    switch (rating) {
      case 5: return 'Excellent';
      case 4: return 'Very Good';
      case 3: return 'Good';
      case 2: return 'Fair';
      case 1: return 'Poor';
      default: return '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-6 w-full max-w-md">
        <div className="text-center mb-6">
          <h3 className="text-lg font-bold text-oneshot-text mb-2">
            Rate Your Opponent
          </h3>
          <p className="text-sm text-oneshot-text-muted">
            How was your match with <span className="font-medium text-oneshot-text">{opponentNickname}</span>?
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star Rating */}
          <div className="text-center">
            <div className="flex justify-center gap-2 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-2xl transition-colors ${
                    star <= rating
                      ? 'text-yellow-400'
                      : 'text-gray-400 hover:text-yellow-300'
                  }`}
                >
                  ⭐
                </button>
              ))}
            </div>
            {rating > 0 && (
              <div className="text-sm font-medium text-oneshot-text">
                {getRatingDescription(rating)}
              </div>
            )}
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-oneshot-text mb-2">
              Comment (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
              rows={3}
              placeholder="Share your experience..."
              maxLength={500}
            />
            <div className="text-xs text-oneshot-text-muted mt-1">
              {comment.length}/500 characters
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={rating === 0 || isSubmitting}
              className="flex-1 px-4 py-2 bg-oneshot-primary text-black rounded-lg font-medium hover:bg-oneshot-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </form>

        {/* Help Text */}
        <div className="mt-4 pt-4 border-t border-oneshot-border">
          <div className="text-xs text-oneshot-text-muted text-center">
            Your feedback helps build trust in the community and affects your opponent's TrustRank™
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostMatchFeedback;
