import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ShareYourWin from './ShareYourWin';
import { apiService } from '../../services/api';
import { PremiumLoadingSpinner } from '../ui';

const ShareYourWinPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(true);
  const { winId } = useParams<{ winId: string }>();

  // Fetch win data from real API
  const { data: winData, isLoading } = useQuery({
    queryKey: ['win', winId],
    queryFn: async () => {
      const response = await apiService.get(`/wins/${winId}`);
      return response.data;
    },
    enabled: !!winId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <PremiumLoadingSpinner size="lg" />
      </div>
    );
  }

  if (!winData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Win Not Found</h2>
          <p className="text-gray-400">The win you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Share Your Victory</h1>
        <p className="text-oneshot-text-muted mb-8">
          Share your amazing win with the community and get the recognition you deserve!
        </p>
        
        <div className="bg-oneshot-card rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Recent Win</h2>
          <div className="space-y-2">
            <p><span className="font-medium">Winner:</span> {winData.challenger.nickname}</p>
            <p><span className="font-medium">Opponent:</span> {winData.opponent.nickname}</p>
            <p><span className="font-medium">Stake:</span> ₦{winData.stake_amount.toLocaleString()}</p>
            <p><span className="font-medium">Score:</span> {winData.final_score}</p>
            <p><span className="font-medium">Venue:</span> {winData.venue.name}</p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity"
        >
          Share This Win
        </button>
      </div>

      <ShareYourWin
        winData={winData}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default ShareYourWinPage;
