import React, { useState } from 'react';
import SocialInteractions from './SocialInteractions';

const SocialInteractionsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mockStats = {
    likes: 24,
    comments: 8,
    shares: 3,
    views: 156
  };

  const mockEngagement = {
    isLiked: false,
    isBookmarked: false,
    isShared: false
  };

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Social Interactions</h1>
        <p className="text-oneshot-text-muted mb-8">
          Like, comment, share, and engage with posts from the community.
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
              <span>👍 {mockStats.likes} likes</span>
              <span>💬 {mockStats.comments} comments</span>
              <span>🔄 {mockStats.shares} shares</span>
              <span>👁️ {mockStats.views} views</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity"
        >
          Interact with Post
        </button>
      </div>

      <SocialInteractions
        postId="sample-post-1"
        userId="current-user"
        initialStats={mockStats}
        initialEngagement={mockEngagement}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default SocialInteractionsPage;
