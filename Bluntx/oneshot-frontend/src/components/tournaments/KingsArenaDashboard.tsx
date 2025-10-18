import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Calendar, 
  Users, 
  Coins, 
  Play, 
  Pause, 
  Eye, 
  Target, 
  Clock, 
  Star
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner,
  PremiumBadge,
  PremiumModal,
  PremiumProgressBar
} from '../ui';
import { 
  kingsArenaService, 
  Tournament, 
  TournamentMatch, 
  Bet, 
  TournamentStats
} from '../../services/kingsArenaService';

interface KingsArenaDashboardProps {
  className?: string;
}

const KingsArenaDashboard: React.FC<KingsArenaDashboardProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tournaments' | 'live' | 'bets' | 'history'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Data states
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [liveTournaments, setLiveTournaments] = useState<Tournament[]>([]);
  const [upcomingTournaments, setUpcomingTournaments] = useState<Tournament[]>([]);
  const [userBets, setUserBets] = useState<Bet[]>([]);
  const [tournamentStats, setTournamentStats] = useState<TournamentStats | null>(null);
  
  // Modal states
  const [showTournamentModal, setShowTournamentModal] = useState(false);
  const [showBetModal, setShowBetModal] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<TournamentMatch | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Bet form states
  const [betForm, setBetForm] = useState({
    amount: 0,
    playerId: ''
  });

  // Registration form states
  const [registrationForm, setRegistrationForm] = useState({
    paymentMethod: 'wallet',
    paymentReference: ''
  });

  // Load data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [tournamentsData, liveData, upcomingData, betsData, statsData] = await Promise.all([
        kingsArenaService.getTournaments({ limit: 10 }),
        kingsArenaService.getLiveTournaments(),
        kingsArenaService.getUpcomingTournaments(5),
        kingsArenaService.getUserBets({ limit: 10 }),
        kingsArenaService.getTournamentStats()
      ]);

      setTournaments(tournamentsData.tournaments);
      setLiveTournaments(liveData);
      setUpcomingTournaments(upcomingData);
      setUserBets(betsData.bets);
      setTournamentStats(statsData);
    } catch (error) {
      console.error('Dashboard data load error:', error);
      setError('Failed to load Kings Arena data');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlaceBet = async () => {
    if (!selectedMatch || !betForm.amount || !betForm.playerId) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await kingsArenaService.placeBet({
        matchId: selectedMatch.id,
        playerId: betForm.playerId,
        amount: betForm.amount
      });

      if (result.success) {
        alert(`Bet placed successfully! Potential winnings: ${kingsArenaService.formatCurrency(result.potentialWinnings)}`);
        setShowBetModal(false);
        setBetForm({ amount: 0, playerId: '' });
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to place bet');
      }
    } catch (error) {
      console.error('Place bet error:', error);
      setError('Failed to place bet');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRegisterForTournament = async () => {
    if (!selectedTournament) return;

    setIsProcessing(true);
    setError('');

    try {
      const result = await kingsArenaService.registerForTournament(selectedTournament.id, {
        paymentMethod: registrationForm.paymentMethod,
        paymentReference: registrationForm.paymentReference
      });

      if (result.success) {
        alert('Registration successful!');
        setShowRegistrationModal(false);
        setRegistrationForm({ paymentMethod: 'wallet', paymentReference: '' });
        loadDashboardData();
      } else {
        setError(result.message || 'Failed to register for tournament');
      }
    } catch (error) {
      console.error('Register for tournament error:', error);
      setError('Failed to register for tournament');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Kings Arena</PremiumTypography>

      {/* Stats Overview */}
      {tournamentStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Tournaments</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-primary">
                  {tournamentStats.totalTournaments}
                </PremiumTypography>
              </div>
              <Trophy size={32} className="text-oneshot-primary" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Prize Pool</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-success">
                  {kingsArenaService.formatCurrency(tournamentStats.totalPrizePool)}
                </PremiumTypography>
              </div>
              <Coins size={32} className="text-oneshot-success" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Participants</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-warning">
                  {tournamentStats.totalParticipants.toLocaleString()}
                </PremiumTypography>
              </div>
              <Users size={32} className="text-oneshot-warning" />
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <PremiumTypography variant="caption" color="muted">Total Betting Volume</PremiumTypography>
                <PremiumTypography variant="h3" className="text-oneshot-info">
                  {kingsArenaService.formatCurrency(tournamentStats.totalVolume)}
                </PremiumTypography>
              </div>
              <Target size={32} className="text-oneshot-info" />
            </div>
          </GlassCard>
        </div>
      )}

      {/* Live Tournaments */}
      {liveTournaments.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Live Tournaments</PremiumTypography>
            <PremiumBadge variant="danger">
              {liveTournaments.length} Live
            </PremiumBadge>
          </div>
          <div className="space-y-3">
            {liveTournaments.slice(0, 3).map((tournament) => (
              <div key={tournament.id} className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <div>
                    <PremiumTypography variant="body" className="font-medium">
                      {tournament.name}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {tournament.currentParticipants}/{tournament.maxParticipants} participants
                    </PremiumTypography>
                  </div>
                </div>
                <div className="text-right">
                  <PremiumTypography variant="body" className="text-oneshot-success font-medium">
                    {kingsArenaService.formatCurrency(tournament.prizePool)}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Ends in {kingsArenaService.getTimeUntilEnd(tournament)}
                  </PremiumTypography>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Upcoming Tournaments */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <PremiumTypography variant="h4">Upcoming Tournaments</PremiumTypography>
          <AnimatedButton onClick={() => setActiveTab('tournaments')} variant="outline" size="sm">
            View All
          </AnimatedButton>
        </div>
        <div className="space-y-3">
          {upcomingTournaments.map((tournament) => (
            <div key={tournament.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                  <Trophy size={20} className="text-oneshot-primary" />
                </div>
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    {tournament.name}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {kingsArenaService.formatDate(tournament.startTime)}
                  </PremiumTypography>
                </div>
              </div>
              <div className="text-right">
                <PremiumTypography variant="body" className="text-oneshot-primary font-medium">
                  {kingsArenaService.formatCurrency(tournament.entryFee)}
                </PremiumTypography>
                <PremiumTypography variant="caption" color="muted">
                  {kingsArenaService.getTimeUntilStart(tournament)}
                </PremiumTypography>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Recent Bets */}
      {userBets.length > 0 && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <PremiumTypography variant="h4">Recent Bets</PremiumTypography>
            <AnimatedButton onClick={() => setActiveTab('bets')} variant="outline" size="sm">
              View All
            </AnimatedButton>
          </div>
          <div className="space-y-3">
            {userBets.slice(0, 3).map((bet) => (
              <div key={bet.id} className="flex items-center justify-between p-3 bg-oneshot-card rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    bet.status === 'won' ? 'bg-green-500/20' :
                    bet.status === 'lost' ? 'bg-red-500/20' :
                    'bg-yellow-500/20'
                  }`}>
                    <Target size={16} className={
                      bet.status === 'won' ? 'text-green-500' :
                      bet.status === 'lost' ? 'text-red-500' :
                      'text-yellow-500'
                    } />
                  </div>
                  <div>
                    <PremiumTypography variant="body" className="font-medium">
                      Bet on Player {bet.playerId.slice(-6)}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {kingsArenaService.formatDateTime(bet.placedAt)}
                    </PremiumTypography>
                  </div>
                </div>
                <div className="text-right">
                  <PremiumTypography variant="body" className="font-medium">
                    {kingsArenaService.formatCurrency(bet.amount)}
                  </PremiumTypography>
                  <PremiumBadge 
                    variant={bet.status === 'won' ? 'success' : 
                            bet.status === 'lost' ? 'danger' : 'warning'}
                  >
                    {bet.status}
                  </PremiumBadge>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );

  const renderTournamentsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Tournaments</PremiumTypography>
        <AnimatedButton onClick={loadDashboardData} variant="outline">
          <Clock size={20} className="mr-2" />
          Refresh
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {tournaments.map((tournament) => (
          <GlassCard key={tournament.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-oneshot-primary/20 rounded-full flex items-center justify-center">
                    <Trophy size={24} className="text-oneshot-primary" />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">{tournament.name}</PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {kingsArenaService.formatDateTime(tournament.startTime)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumBadge 
                    variant={tournament.status === 'active' ? 'success' : 
                            tournament.status === 'upcoming' ? 'info' : 'warning'}
                  >
                    {kingsArenaService.getTournamentStatusBadge(tournament.status)} {tournament.status}
                  </PremiumBadge>
                  <PremiumTypography variant="body" className="mt-1 text-oneshot-primary font-medium">
                    {kingsArenaService.formatCurrency(tournament.prizePool)}
                  </PremiumTypography>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Entry Fee</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {kingsArenaService.formatCurrency(tournament.entryFee)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Participants</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {tournament.currentParticipants}/{tournament.maxParticipants}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Format</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium capitalize">
                    {tournament.format.replace('_', ' ')}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Time Left</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {kingsArenaService.isTournamentActive(tournament) 
                      ? kingsArenaService.getTimeUntilEnd(tournament)
                      : kingsArenaService.getTimeUntilStart(tournament)
                    }
                  </PremiumTypography>
                </div>
              </div>

              <div className="flex space-x-2">
                <AnimatedButton
                  onClick={() => {
                    setSelectedTournament(tournament);
                    setShowTournamentModal(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Eye size={16} className="mr-1" />
                  View Details
                </AnimatedButton>
                
                {kingsArenaService.isRegistrationOpen(tournament) && (
                  <AnimatedButton
                    onClick={() => {
                      setSelectedTournament(tournament);
                      setShowRegistrationModal(true);
                    }}
                    size="sm"
                    className="flex-1"
                  >
                    <Users size={16} className="mr-1" />
                    Register
                  </AnimatedButton>
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderLiveTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">Live Tournaments</PremiumTypography>
        <div className="flex items-center space-x-3">
          <PremiumBadge variant="danger">
            {liveTournaments.length} Live
          </PremiumBadge>
          <AnimatedButton onClick={loadDashboardData} variant="outline">
            <Clock size={20} className="mr-2" />
            Refresh
          </AnimatedButton>
        </div>
      </div>

      {liveTournaments.length > 0 ? (
        <div className="space-y-4">
          {liveTournaments.map((tournament) => (
            <GlassCard key={tournament.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <div>
                      <PremiumTypography variant="h4">{tournament.name}</PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        {tournament.currentParticipants} participants
                      </PremiumTypography>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <PremiumTypography variant="h4" className="text-oneshot-success">
                      {kingsArenaService.formatCurrency(tournament.prizePool)}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      Ends in {kingsArenaService.getTimeUntilEnd(tournament)}
                    </PremiumTypography>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <PremiumTypography variant="body" className="font-medium mb-2">Current Matches</PremiumTypography>
                    <div className="space-y-2">
                      {tournament.matches?.slice(0, 3).map((match) => (
                        <div key={match.id} className="flex items-center justify-between p-2 bg-oneshot-card rounded">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <PremiumTypography variant="body" className="text-sm">
                              {match.player1.username} vs {match.player2.username}
                            </PremiumTypography>
                          </div>
                          <PremiumTypography variant="body" className="text-sm font-medium">
                            {match.score.player1} - {match.score.player2}
                          </PremiumTypography>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <PremiumTypography variant="body" className="font-medium mb-2">Betting Activity</PremiumTypography>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <PremiumTypography variant="body" className="text-sm">Total Bets</PremiumTypography>
                        <PremiumTypography variant="body" className="text-sm font-medium">
                          {tournament.betting.totalBets}
                        </PremiumTypography>
                      </div>
                      <div className="flex justify-between">
                        <PremiumTypography variant="body" className="text-sm">Total Volume</PremiumTypography>
                        <PremiumTypography variant="body" className="text-sm font-medium">
                          {kingsArenaService.formatCurrency(tournament.betting.totalVolume)}
                        </PremiumTypography>
                      </div>
                    </div>
                  </div>
                </div>

                <AnimatedButton
                  onClick={() => {
                    setSelectedTournament(tournament);
                    setShowTournamentModal(true);
                  }}
                  className="w-full"
                >
                  <Play size={20} className="mr-2" />
                  Watch Live
                </AnimatedButton>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="p-12 text-center">
          <Trophy size={48} className="text-oneshot-text-muted mx-auto mb-4" />
          <PremiumTypography variant="h4" className="mb-2">No Live Tournaments</PremiumTypography>
          <PremiumTypography variant="body" color="muted">
            Check back later for live tournament action!
          </PremiumTypography>
        </GlassCard>
      )}
    </div>
  );

  const renderBetsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PremiumTypography variant="h3">My Bets</PremiumTypography>
        <AnimatedButton onClick={loadDashboardData} variant="outline">
          <Clock size={20} className="mr-2" />
          Refresh
        </AnimatedButton>
      </div>

      <div className="space-y-4">
        {userBets.map((bet) => (
          <GlassCard key={bet.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    bet.status === 'won' ? 'bg-green-500/20' :
                    bet.status === 'lost' ? 'bg-red-500/20' :
                    'bg-yellow-500/20'
                  }`}>
                    <Target size={20} className={
                      bet.status === 'won' ? 'text-green-500' :
                      bet.status === 'lost' ? 'text-red-500' :
                      'text-yellow-500'
                    } />
                  </div>
                  <div>
                    <PremiumTypography variant="h4">
                      Bet on Player {bet.playerId.slice(-6)}
                    </PremiumTypography>
                    <PremiumTypography variant="caption" color="muted">
                      {kingsArenaService.formatDateTime(bet.placedAt)}
                    </PremiumTypography>
                  </div>
                </div>
                
                <div className="text-right">
                  <PremiumBadge 
                    variant={bet.status === 'won' ? 'success' : 
                            bet.status === 'lost' ? 'danger' : 'warning'}
                  >
                    {bet.status}
                  </PremiumBadge>
                  <PremiumTypography variant="body" className="mt-1 font-medium">
                    {kingsArenaService.formatCurrency(bet.amount)}
                  </PremiumTypography>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="caption" color="muted">Odds</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {bet.odds.toFixed(2)}x
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Potential Winnings</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {kingsArenaService.formatCurrency(bet.potentialWinnings)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Tournament</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {bet.tournamentId.slice(-6)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="caption" color="muted">Match</PremiumTypography>
                  <PremiumTypography variant="body" className="font-medium">
                    {bet.matchId.slice(-6)}
                  </PremiumTypography>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-6">
      <PremiumTypography variant="h3">Tournament History</PremiumTypography>

      <GlassCard className="p-12 text-center">
        <Trophy size={48} className="text-oneshot-text-muted mx-auto mb-4" />
        <PremiumTypography variant="h4" className="mb-2">Tournament History</PremiumTypography>
        <PremiumTypography variant="body" color="muted">
          Your tournament participation history will appear here.
        </PremiumTypography>
      </GlassCard>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <PremiumLoadingSpinner size="lg" />
        <span className="ml-3 text-oneshot-text-muted">Loading Kings Arena data...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex justify-center">
        <div className="flex bg-oneshot-card rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: <Trophy size={20} /> },
            { id: 'tournaments', label: 'Tournaments', icon: <Calendar size={20} /> },
            { id: 'live', label: 'Live', icon: <Play size={20} /> },
            { id: 'bets', label: 'Bets', icon: <Target size={20} /> },
            { id: 'history', label: 'History', icon: <Star size={20} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-6 py-3 rounded-md transition-all ${
                activeTab === tab.id
                  ? 'bg-oneshot-primary text-oneshot-bg'
                  : 'text-oneshot-text-muted hover:text-oneshot-text'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'tournaments' && renderTournamentsTab()}
          {activeTab === 'live' && renderLiveTab()}
          {activeTab === 'bets' && renderBetsTab()}
          {activeTab === 'history' && renderHistoryTab()}
        </motion.div>
      </AnimatePresence>

      {/* Tournament Details Modal */}
      <PremiumModal
        isOpen={showTournamentModal}
        onClose={() => setShowTournamentModal(false)}
        title={selectedTournament?.name || 'Tournament Details'}
      >
        {selectedTournament && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <PremiumTypography variant="body" className="font-medium mb-1">Entry Fee</PremiumTypography>
                <PremiumTypography variant="h4" className="text-oneshot-primary">
                  {kingsArenaService.formatCurrency(selectedTournament.entryFee)}
                </PremiumTypography>
              </div>
              <div>
                <PremiumTypography variant="body" className="font-medium mb-1">Prize Pool</PremiumTypography>
                <PremiumTypography variant="h4" className="text-oneshot-success">
                  {kingsArenaService.formatCurrency(selectedTournament.prizePool)}
                </PremiumTypography>
              </div>
            </div>

            <div>
              <PremiumTypography variant="body" className="font-medium mb-2">Description</PremiumTypography>
              <PremiumTypography variant="body" className="text-sm">
                {selectedTournament.description}
              </PremiumTypography>
            </div>

            <div>
              <PremiumTypography variant="body" className="font-medium mb-2">Rules</PremiumTypography>
              <ul className="space-y-1">
                {selectedTournament.rules.map((rule, index) => (
                  <li key={index} className="text-sm flex items-start space-x-2">
                    <span className="text-oneshot-primary mt-1">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex space-x-3">
              {kingsArenaService.isRegistrationOpen(selectedTournament) && (
                <AnimatedButton
                  onClick={() => {
                    setShowTournamentModal(false);
                    setShowRegistrationModal(true);
                  }}
                  className="flex-1"
                >
                  <Users size={20} className="mr-2" />
                  Register
                </AnimatedButton>
              )}
              
              <AnimatedButton
                onClick={() => setShowTournamentModal(false)}
                variant="outline"
                className="flex-1"
              >
                Close
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Registration Modal */}
      <PremiumModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        title="Register for Tournament"
      >
        {selectedTournament && (
          <div className="space-y-6">
            <div className="bg-oneshot-card rounded-lg p-4">
              <PremiumTypography variant="h4" className="mb-2">{selectedTournament.name}</PremiumTypography>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <PremiumTypography variant="body" className="font-medium">Entry Fee</PremiumTypography>
                  <PremiumTypography variant="body" className="text-oneshot-primary">
                    {kingsArenaService.formatCurrency(selectedTournament.entryFee)}
                  </PremiumTypography>
                </div>
                <div>
                  <PremiumTypography variant="body" className="font-medium">Prize Pool</PremiumTypography>
                  <PremiumTypography variant="body" className="text-oneshot-success">
                    {kingsArenaService.formatCurrency(selectedTournament.prizePool)}
                  </PremiumTypography>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Payment Method</label>
              <select
                value={registrationForm.paymentMethod}
                onChange={(e) => setRegistrationForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
              >
                <option value="wallet">Wallet Balance</option>
                <option value="card">Credit/Debit Card</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </div>

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={handleRegisterForTournament}
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Registering...
                  </>
                ) : (
                  <>
                    <Users size={20} className="mr-2" />
                    Register
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowRegistrationModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Bet Modal */}
      <PremiumModal
        isOpen={showBetModal}
        onClose={() => setShowBetModal(false)}
        title="Place Bet"
      >
        {selectedMatch && (
          <div className="space-y-6">
            <div className="bg-oneshot-card rounded-lg p-4">
              <PremiumTypography variant="h4" className="mb-2">Match Details</PremiumTypography>
              <div className="flex items-center justify-between">
                <div>
                  <PremiumTypography variant="body" className="font-medium">
                    {selectedMatch.player1.username}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Odds: {selectedMatch.betting.player1Odds.toFixed(2)}x
                  </PremiumTypography>
                </div>
                <PremiumTypography variant="body" className="text-oneshot-text-muted">VS</PremiumTypography>
                <div className="text-right">
                  <PremiumTypography variant="body" className="font-medium">
                    {selectedMatch.player2.username}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    Odds: {selectedMatch.betting.player2Odds.toFixed(2)}x
                  </PremiumTypography>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Select Player</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setBetForm(prev => ({ ...prev, playerId: selectedMatch.player1.userId }))}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    betForm.playerId === selectedMatch.player1.userId
                      ? 'border-oneshot-primary bg-oneshot-primary/10'
                      : 'border-oneshot-border hover:border-oneshot-primary/50'
                  }`}
                >
                  <PremiumTypography variant="body" className="font-medium">
                    {selectedMatch.player1.username}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {selectedMatch.betting.player1Odds.toFixed(2)}x odds
                  </PremiumTypography>
                </button>
                
                <button
                  onClick={() => setBetForm(prev => ({ ...prev, playerId: selectedMatch.player2.userId }))}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    betForm.playerId === selectedMatch.player2.userId
                      ? 'border-oneshot-primary bg-oneshot-primary/10'
                      : 'border-oneshot-border hover:border-oneshot-primary/50'
                  }`}
                >
                  <PremiumTypography variant="body" className="font-medium">
                    {selectedMatch.player2.username}
                  </PremiumTypography>
                  <PremiumTypography variant="caption" color="muted">
                    {selectedMatch.betting.player2Odds.toFixed(2)}x odds
                  </PremiumTypography>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Bet Amount</label>
              <input
                type="number"
                value={betForm.amount}
                onChange={(e) => setBetForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                className="w-full px-4 py-3 bg-oneshot-bg border border-oneshot-border rounded-lg focus:ring-2 focus:ring-oneshot-primary focus:border-transparent"
                placeholder="Enter bet amount"
                min="1"
              />
            </div>

            {betForm.amount > 0 && betForm.playerId && (
              <div className="bg-oneshot-card rounded-lg p-4">
                <PremiumTypography variant="body" className="font-medium mb-2">Bet Summary</PremiumTypography>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Bet Amount:</span>
                    <span>{kingsArenaService.formatCurrency(betForm.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Odds:</span>
                    <span>{selectedMatch.betting.player1Odds.toFixed(2)}x</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Potential Winnings:</span>
                    <span className="text-oneshot-success">
                      {kingsArenaService.formatCurrency(
                        kingsArenaService.calculatePotentialWinnings(
                          betForm.amount, 
                          selectedMatch.betting.player1Odds
                        )
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <AnimatedButton
                onClick={handlePlaceBet}
                disabled={isProcessing || !betForm.amount || !betForm.playerId}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <PremiumLoadingSpinner size="sm" className="mr-2" />
                    Placing Bet...
                  </>
                ) : (
                  <>
                    <Target size={20} className="mr-2" />
                    Place Bet
                  </>
                )}
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => setShowBetModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </AnimatedButton>
            </div>
          </div>
        )}
      </PremiumModal>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default KingsArenaDashboard;

