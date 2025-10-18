import React from 'react';

const FeatureShowcase: React.FC = () => {
  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-headline font-bold mb-2 text-oneshot-primary">🎯 ONESHOT</h1>
          <p className="text-lg text-oneshot-text-muted">Feature Showcase</p>
        </div>
        
        <div className="space-y-6">
          <div className="bg-oneshot-card p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">🚀 Coming Soon</h2>
            <p className="text-oneshot-text-muted">
              This is where we'll showcase all the amazing features of ONESHOT. 
              Stay tuned for updates!
            </p>
          </div>
          
          <div className="text-center">
            <a 
              href="/" 
              className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded font-bold hover:bg-green-400 transition-colors"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureShowcase;
