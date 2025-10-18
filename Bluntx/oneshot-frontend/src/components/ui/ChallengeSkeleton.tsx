import React from 'react';
import ContentLoader from 'react-content-loader';

interface ChallengeSkeletonProps {
  count?: number;
}

const SkeletonItem = () => (
  <ContentLoader 
    viewBox="0 0 300 80" 
    backgroundColor="#1a1a1c"
    foregroundColor="#2a2a2c"
    className="w-full"
  >
    <rect x="0" y="10" rx="8" ry="8" width="100%" height="20" />
    <circle cx="20" cy="50" r="10" />
    <circle cx="280" cy="50" r="10" />
    <rect x="50" y="45" rx="4" ry="4" width="200" height="10" />
  </ContentLoader>
);

export const ChallengeSkeleton: React.FC<ChallengeSkeletonProps> = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="bg-oneshot-glass backdrop-blur-sm border border-oneshot-border-light rounded-xl p-5">
        <SkeletonItem />
      </div>
    ))}
  </div>
);

export default ChallengeSkeleton;
