import React, { useState } from 'react';
import GlobalSearch from './GlobalSearch';

const GlobalSearchPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Global Search</h1>
        <p className="text-oneshot-text-muted mb-8">
          Search for players, venues, crews, and more across the entire platform.
        </p>
        
        <div className="bg-oneshot-card rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Search Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="font-medium">Players</h3>
              <p className="text-sm text-oneshot-text-muted">Find players by nickname, skill level, or location</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Venues</h3>
              <p className="text-sm text-oneshot-text-muted">Discover pool halls and snooker venues</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Crews</h3>
              <p className="text-sm text-oneshot-text-muted">Search for crews to join or compete against</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium">Tournaments</h3>
              <p className="text-sm text-oneshot-text-muted">Find upcoming tournaments and events</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded-lg font-semibold hover:opacity-80 transition-opacity"
        >
          Open Search
        </button>
      </div>

      <GlobalSearch
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default GlobalSearchPage;
