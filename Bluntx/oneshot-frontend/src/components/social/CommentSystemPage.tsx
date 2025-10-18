import React, { useState } from 'react';
import CommentSystem from './CommentSystem';

const CommentSystemPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Comment System</h1>
        <p className="text-oneshot-text-muted mb-8">
          Engage with the community through comments, likes, and replies.
        </p>
        
        <div className="bg-oneshot-card rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Sample Post</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-oneshot-primary rounded-full flex items-center justify-center">
                <span className="text-oneshot-bg font-bold">KD</span>
              </div>
              <div>
                <p className="font-semibold">KingDaddy</p>
                <p className="text-sm text-oneshot-text-muted">2 hours ago</p>
              </div>
            </div>
            <p className="text-lg">
              Just won an epic match against @SlickShooter! The stakes were high but the victory was sweeter! 🎱👑
            </p>
            <div className="flex items-center space-x-4 text-sm text-oneshot-text-muted">
              <span>👍 24 likes</span>
              <span>💬 8 comments</span>
              <span>🔄 3 shares</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity"
        >
          View Comments
        </button>
      </div>

      <CommentSystem
        postId="sample-post-1"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default CommentSystemPage;
