import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';
import TrustRankBadge from './TrustRankBadge';
import InsuranceToggle from './InsuranceToggle';
import ChallengeTemplateSelector from './ChallengeTemplateSelector';
import ChallengeVerificationWorkflow from './ChallengeVerificationWorkflow';
import StakeLimitsValidator from './StakeLimitsValidator';

interface EnhancedChallengeModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface Venue {
  id: string;
  name: string;
  address: string;
}

interface Table {
  id: string;
  number: string;
  hourly_rate: number;
}

interface StakeLimit {
  min: number;
  max: number;
  limit: number;
}

const EnhancedChallengeModal: React.FC<EnhancedChallengeModalProps> = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState<'template' | 'details' | 'review' | 'verification'>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [formData, setFormData] = useState({
    opponent_phone: '',
    venue_id: '',
    table_id: '',
    challenge_date: '',
    start_time: '',
    stake_amount: '',
    category: 'cash_match',
    game_type: '8-ball',
    best_of: 1,
    description: '',
    insurance_enabled: false,
    matchguard_enabled: false,
    is_public: false,
  });
  const [venues, setVenues] = useState<Venue[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [stakeLimits, setStakeLimits] = useState<Record<string, StakeLimit>>({});
  const [opponentInfo, setOpponentInfo] = useState<any>(null);
  const [isLoadingOpponent, setIsLoadingOpponent] = useState(false);
  const [createdChallengeId, setCreatedChallengeId] = useState<string | null>(null);
  const [stakeValidation, setStakeValidation] = useState<{
    isValid: boolean;
    message?: string;
  } | null>(null);
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch venues
  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const response = await apiService.getVenues();
        setVenues(response.data);
      } catch (error) {
        console.error('Failed to fetch venues:', error);
      }
    };
    fetchVenues();
  }, []);

  // Fetch stake limits
  useEffect(() => {
    const fetchStakeLimits = async () => {
      try {
        const response = await apiService.getStakeLimits();
        setStakeLimits(response.data);
      } catch (error) {
        console.error('Failed to fetch stake limits:', error);
      }
    };
    fetchStakeLimits();
  }, []);

  // Fetch tables when venue is selected
  useEffect(() => {
    if (formData.venue_id && formData.challenge_date) {
      const fetchTables = async () => {
        try {
          const response = await apiService.getVenueTables(formData.venue_id);
          setTables(response.data);
        } catch (error) {
          console.error('Failed to fetch tables:', error);
        }
      };
      fetchTables();
    }
  }, [formData.venue_id, formData.challenge_date]);

  // Check opponent eligibility when phone number changes
  useEffect(() => {
    if (formData.opponent_phone && formData.stake_amount) {
      const checkOpponent = async () => {
        setIsLoadingOpponent(true);
        try {
          const response = await apiService.checkChallengeEligibility({
            opponent_phone: formData.opponent_phone,
            stake_amount: parseFloat(formData.stake_amount),
            insurance_enabled: formData.matchguard_enabled,
          });
          setOpponentInfo(response.data);
        } catch (error) {
          console.error('Failed to check opponent:', error);
          setOpponentInfo(null);
        } finally {
          setIsLoadingOpponent(false);
        }
      };

      const timeoutId = setTimeout(checkOpponent, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [formData.opponent_phone, formData.stake_amount, formData.matchguard_enabled]);

  const createChallengeMutation = useMutation({
    mutationFn: (challengeData: any) => apiService.createChallenge(challengeData),
    onSuccess: (response) => {
      const challengeId = response.data?.id;
      if (challengeId) {
        setCreatedChallengeId(challengeId);
        setStep('verification');
      } else {
        showSuccess('Challenge created successfully!');
        queryClient.invalidateQueries({ queryKey: ['challenges'] });
        onSuccess();
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to create challenge');
    }
  });

  const handleTemplateSelect = (template: any) => {
    setSelectedTemplate(template);
    setFormData(prev => ({
      ...prev,
      stake_amount: template.stake_amount.toString(),
      game_type: template.game_type,
      best_of: template.best_of,
    }));
    setStep('details');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 'details') {
      setStep('review');
      return;
    }

    if (step === 'review') {
      createChallengeMutation.mutate({
        opponent_phone: formData.opponent_phone,
        venue_id: formData.venue_id,
        table_id: formData.table_id,
        challenge_date: formData.challenge_date,
        start_time: formData.start_time,
        stake_amount: parseFloat(formData.stake_amount),
        category: formData.category,
        game_type: formData.game_type,
        best_of: formData.best_of,
        description: formData.description,
        insurance_enabled: formData.insurance_enabled,
        matchguard_enabled: formData.matchguard_enabled,
        is_public: formData.is_public,
      });
    }
  };

  const getCategoryDisplay = (category: string) => {
    switch (category) {
      case 'cash_match': return 'Cash Match';
      case 'friendly_match': return 'Friendly Match';
      case 'tournament_qualifier': return 'Tournament Qualifier';
      case 'skill_bet': return 'Skill Bet';
      default: return category;
    }
  };

  const getGameTypeDisplay = (gameType: string) => {
    switch (gameType) {
      case '8-ball': return '8-Ball';
      case '9-ball': return '9-Ball';
      case '10-ball': return '10-Ball';
      case 'straight_pool': return 'Straight Pool';
      default: return gameType;
    }
  };

  const calculateTotalAmount = () => {
    const stake = parseFloat(formData.stake_amount) || 0;
    const matchguardFee = formData.matchguard_enabled ? stake * 0.10 : 0;
    return stake + matchguardFee;
  };

  if (step === 'template') {
    return (
      <ChallengeTemplateSelector
        onSelect={handleTemplateSelect}
        onClose={onClose}
      />
    );
  }

  if (step === 'verification' && createdChallengeId) {
    return (
      <ChallengeVerificationWorkflow
        challengeId={createdChallengeId}
        onComplete={() => {
          showSuccess('Challenge created and verified successfully!');
          queryClient.invalidateQueries({ queryKey: ['challenges'] });
          onSuccess();
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-oneshot-card rounded-xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-oneshot-text">
            {step === 'details' ? 'Challenge Details' : 'Review Challenge'}
          </h3>
          <button
            onClick={onClose}
            className="text-oneshot-text-muted hover:text-oneshot-text transition-colors"
          >
            ✕
          </button>
        </div>

        {selectedTemplate && (
          <div className="mb-4 p-3 bg-oneshot-bg rounded-lg">
            <div className="text-sm text-oneshot-text-muted mb-1">Using template:</div>
            <div className="font-medium text-oneshot-text">{selectedTemplate.name}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 'details' ? (
            <>
              {/* Opponent Phone */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Opponent Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.opponent_phone}
                  onChange={(e) => setFormData({ ...formData, opponent_phone: e.target.value })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  placeholder="08012345678"
                  pattern="^0[789][01]\d{8}$"
                  required
                />
                {isLoadingOpponent && (
                  <div className="text-xs text-oneshot-text-muted mt-1">Checking opponent...</div>
                )}
                {opponentInfo && (
                  <div className="mt-2 p-2 bg-green-500/20 border border-green-500 rounded-lg">
                    <div className="flex items-center gap-2">
                      <img
                        src={opponentInfo.opponent.avatar || '/default-avatar.png'}
                        alt={opponentInfo.opponent.nickname}
                        className="w-6 h-6 rounded-full"
                      />
                      <span className="text-sm font-medium text-green-400">
                        {opponentInfo.opponent.nickname}
                      </span>
                      <span className="text-xs text-green-300">
                        Rank #{opponentInfo.opponent.rank}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Challenge Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                >
                  <option value="cash_match">Cash Match</option>
                  <option value="friendly_match">Friendly Match</option>
                  <option value="tournament_qualifier">Tournament Qualifier</option>
                  <option value="skill_bet">Skill Bet</option>
                </select>
              </div>

              {/* Stake Amount */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Stake Amount (₦)
                </label>
                <input
                  type="number"
                  value={formData.stake_amount}
                  onChange={(e) => setFormData({ ...formData, stake_amount: e.target.value })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  placeholder="1000"
                  min="100"
                  max="100000"
                  required
                />
                {formData.category === 'friendly_match' && (
                  <div className="text-xs text-oneshot-text-muted mt-1">
                    Friendly matches have no stake amount
                  </div>
                )}
                
                {/* Stake Limits Validator */}
                {formData.venue_id && formData.stake_amount && parseFloat(formData.stake_amount) > 0 && (
                  <div className="mt-3">
                    <StakeLimitsValidator
                      venueId={formData.venue_id}
                      tableId={formData.table_id}
                      stakeAmount={parseFloat(formData.stake_amount)}
                      onValidationComplete={(isValid, message) => {
                        setStakeValidation({ isValid, message });
                      }}
                      showDetails={false}
                    />
                  </div>
                )}
              </div>

              {/* Game Type */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Game Type
                </label>
                <select
                  value={formData.game_type}
                  onChange={(e) => setFormData({ ...formData, game_type: e.target.value })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                >
                  <option value="8-ball">8-Ball</option>
                  <option value="9-ball">9-Ball</option>
                  <option value="10-ball">10-Ball</option>
                  <option value="straight_pool">Straight Pool</option>
                </select>
              </div>

              {/* Best Of */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Best of (Sets)
                </label>
                <select
                  value={formData.best_of}
                  onChange={(e) => setFormData({ ...formData, best_of: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                >
                  <option value={1}>1 Set</option>
                  <option value={3}>3 Sets</option>
                  <option value={5}>5 Sets</option>
                </select>
              </div>

              {/* Venue */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Venue
                </label>
                <select
                  value={formData.venue_id}
                  onChange={(e) => setFormData({ ...formData, venue_id: e.target.value, table_id: '' })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  required
                >
                  <option value="">Select a venue</option>
                  {venues.map((venue) => (
                    <option key={venue.id} value={venue.id}>
                      {venue.name} - {venue.address}
                    </option>
                  ))}
                </select>
              </div>

              {/* Table */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Table
                </label>
                <select
                  value={formData.table_id}
                  onChange={(e) => setFormData({ ...formData, table_id: e.target.value })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                  required
                  disabled={!formData.venue_id}
                >
                  <option value="">Select a table</option>
                  {tables.map((table) => (
                    <option key={table.id} value={table.id}>
                      Table {table.number} - ₦{table.hourly_rate}/hour
                    </option>
                  ))}
                </select>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-oneshot-text mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.challenge_date}
                    onChange={(e) => setFormData({ ...formData, challenge_date: e.target.value })}
                    className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-oneshot-text mb-2">
                    Time
                  </label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary"
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-oneshot-text mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-oneshot-bg border border-oneshot-border rounded-lg text-oneshot-text focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                  rows={3}
                  placeholder="Add any special rules or notes..."
                  maxLength={500}
                />
              </div>

              {/* MatchGuard Insurance */}
              {formData.category === 'cash_match' && parseFloat(formData.stake_amount) >= 5000 && (
                <InsuranceToggle
                  enabled={formData.matchguard_enabled}
                  onToggle={(enabled) => setFormData({ ...formData, matchguard_enabled: enabled })}
                  stakeAmount={parseFloat(formData.stake_amount)}
                />
              )}

              {/* Public Challenge */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_public"
                  checked={formData.is_public}
                  onChange={(e) => setFormData({ ...formData, is_public: e.target.checked })}
                  className="w-4 h-4 text-oneshot-primary bg-oneshot-bg border-oneshot-border rounded focus:ring-oneshot-primary"
                />
                <label htmlFor="is_public" className="text-sm text-oneshot-text">
                  Make this challenge public (appears in live feed)
                </label>
              </div>
            </>
          ) : (
            /* Review Step */
            <div className="space-y-4">
              <div className="bg-oneshot-bg rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-oneshot-text">Challenge Summary</h4>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-oneshot-text-muted">Category:</span>
                    <div className="font-medium text-oneshot-text">{getCategoryDisplay(formData.category)}</div>
                  </div>
                  <div>
                    <span className="text-oneshot-text-muted">Game Type:</span>
                    <div className="font-medium text-oneshot-text">{getGameTypeDisplay(formData.game_type)}</div>
                  </div>
                  <div>
                    <span className="text-oneshot-text-muted">Best of:</span>
                    <div className="font-medium text-oneshot-text">{formData.best_of} Set{formData.best_of > 1 ? 's' : ''}</div>
                  </div>
                  <div>
                    <span className="text-oneshot-text-muted">Stake:</span>
                    <div className="font-medium text-oneshot-text">
                      {formData.category === 'friendly_match' ? 'No stake' : `₦${parseFloat(formData.stake_amount).toLocaleString()}`}
                    </div>
                  </div>
                </div>

                {formData.matchguard_enabled && (
                  <div className="pt-3 border-t border-oneshot-border">
                    <div className="text-sm text-green-400 font-medium">MatchGuard Insurance Enabled</div>
                    <div className="text-xs text-oneshot-text-muted">+10% fee for premium protection</div>
                  </div>
                )}

                <div className="pt-3 border-t border-oneshot-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-oneshot-text-muted">Total Amount:</span>
                    <span className="font-bold text-oneshot-text">₦{calculateTotalAmount().toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {opponentInfo && (
                <div className="bg-oneshot-bg rounded-lg p-4">
                  <h4 className="font-medium text-oneshot-text mb-2">Opponent</h4>
                  <div className="flex items-center gap-3">
                    <img
                      src={opponentInfo.opponent.avatar || '/default-avatar.png'}
                      alt={opponentInfo.opponent.nickname}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <div className="font-medium text-oneshot-text">{opponentInfo.opponent.nickname}</div>
                      <div className="text-sm text-oneshot-text-muted">Rank #{opponentInfo.opponent.rank}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {step === 'review' && (
              <button
                type="button"
                onClick={() => setStep('details')}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createChallengeMutation.isPending || (stakeValidation ? !stakeValidation.isValid : false)}
              className="flex-1 px-4 py-2 bg-oneshot-primary text-black rounded-lg font-medium hover:bg-oneshot-primary/90 transition-colors disabled:opacity-50"
            >
              {createChallengeMutation.isPending 
                ? 'Creating...' 
                : step === 'details' 
                  ? 'Review Challenge' 
                  : 'Create Challenge'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnhancedChallengeModal;
