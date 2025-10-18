import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-oneshot-primary mx-auto mb-4"></div>
        <p className="text-oneshot-text-muted">Loading...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
