import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flag, Trophy, XCircle, User, Star, Camera } from 'phosphor-react';
import { PremiumInput } from './PremiumInput';
import { PremiumCard } from './PremiumCard';
import { AnimatedButton } from './AnimatedButton';
import { TrustRankBadge } from './TrustRankBadge';

interface ResultSubmissionFormProps {
  matchId: string;
  opponentName: string;
  opponentAvatar?: string;
  stake: number;
  onSubmit: (result: MatchResult) => void;
  onCancel: () => void;
  isLoading?: boolean;
  className?: string;
}

interface MatchResult {
  winner: 'player' | 'opponent' | 'dispute';
  playerScore: number;
  opponentScore: number;
  photos: File[];
  notes?: string;
  disputeReason?: string;
}

export const ResultSubmissionForm: React.FC<ResultSubmissionFormProps> = ({
  matchId,
  opponentName,
  opponentAvatar,
  stake,
  onSubmit,
  onCancel,
  isLoading = false,
  className = ''
}) => {
  const [result, setResult] = useState<MatchResult>({
    winner: 'player',
    playerScore: 0,
    opponentScore: 0,
    photos: [],
    notes: '',
    disputeReason: ''
  });

  const [photoPreview, setPhotoPreview] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScoreChange = (field: 'playerScore' | 'opponentScore', value: string) => {
    const numValue = parseInt(value) || 0;
    setResult(prev => ({ ...prev, [field]: numValue }));
    
    // Clear errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const newPhotos = [...result.photos, ...files];
    
    // Limit to 5 photos
    if (newPhotos.length > 5) {
      setErrors(prev => ({ ...prev, photos: 'Maximum 5 photos allowed' }));
      return;
    }

    setResult(prev => ({ ...prev, photos: newPhotos }));

    // Create preview URLs
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPhotoPreview(prev => [...prev, ...newPreviews]);
  };

  const removePhoto = (index: number) => {
    const newPhotos = result.photos.filter((_, i) => i !== index);
    const newPreviews = photoPreview.filter((_, i) => i !== index);
    
    setResult(prev => ({ ...prev, photos: newPhotos }));
    setPhotoPreview(newPreviews);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (result.playerScore < 0 || result.opponentScore < 0) {
      newErrors.scores = 'Scores cannot be negative';
    }

    if (result.winner === 'dispute' && !result.disputeReason?.trim()) {
      newErrors.disputeReason = 'Please provide a reason for the dispute';
    }

    if (result.photos.length === 0) {
      newErrors.photos = 'At least one photo is required as proof';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(result);
    }
  };

  const getWinnerColor = (winner: string) => {
    switch (winner) {
      case 'player': return 'text-oneshot-primary';
      case 'opponent': return 'text-oneshot-danger';
      case 'dispute': return 'text-oneshot-accent';
      default: return 'text-oneshot-text-muted';
    }
  };

  const getWinnerIcon = (winner: string) => {
    switch (winner) {
      case 'player': return <Trophy className="text-oneshot-primary" weight="fill" />;
      case 'opponent': return <XCircle className="text-oneshot-danger" weight="fill" />;
      case 'dispute': return <Flag className="text-oneshot-accent" weight="fill" />;
      default: return null;
    }
  };

  return (
    <motion.div
      className={`fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        <PremiumCard variant="glass" size="lg" className="relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-oneshot-primary/20 rounded-lg">
                <Trophy size={24} className="text-oneshot-primary" weight="fill" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-oneshot-text">Submit Match Result</h2>
                <p className="text-sm text-oneshot-text-muted">Match ID: {matchId}</p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-oneshot-surface rounded-lg transition-colors"
            >
              <XCircle size={20} className="text-oneshot-text-muted" />
            </button>
          </div>

          {/* Opponent Info */}
          <div className="flex items-center space-x-4 p-4 bg-oneshot-surface/50 rounded-lg mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-oneshot-primary to-oneshot-accent rounded-full flex items-center justify-center">
              {opponentAvatar ? (
                <img src={opponentAvatar} alt={opponentName} className="w-12 h-12 rounded-full" />
              ) : (
                <User size={24} className="text-white" weight="fill" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-oneshot-text">{opponentName}</h3>
              <p className="text-sm sm:text-base text-oneshot-text-muted">Stake: ₦{stake.toLocaleString()}</p>
            </div>
            <TrustRankBadge score={85} />
          </div>

          {/* Winner Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-oneshot-text mb-3">
              Match Outcome
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'player', label: 'You Won', icon: <Trophy size={20} />, color: 'oneshot-primary' },
                { value: 'opponent', label: 'Opponent Won', icon: <XCircle size={20} />, color: 'oneshot-danger' },
                { value: 'dispute', label: 'Dispute', icon: <Flag size={20} />, color: 'oneshot-accent' }
              ].map((option) => (
                <motion.button
                  key={option.value}
                  onClick={() => setResult(prev => ({ ...prev, winner: option.value as any }))}
                  className={`
                    p-4 rounded-lg border-2 transition-all duration-200
                    ${result.winner === option.value 
                      ? `border-${option.color} bg-${option.color}/10` 
                      : 'border-oneshot-border hover:border-oneshot-border-strong'
                    }
                  `}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div className={`${result.winner === option.value ? `text-${option.color}` : 'text-oneshot-text-muted'}`}>
                      {option.icon}
                    </div>
                    <span className={`text-sm font-medium ${result.winner === option.value ? `text-${option.color}` : 'text-oneshot-text-muted'}`}>
                      {option.label}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Score Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-oneshot-text mb-3">
              Final Scores
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <PremiumInput
                  type="number"
                  placeholder="Your Score"
                  value={result.playerScore.toString()}
                  onChange={(value) => handleScoreChange('playerScore', value)}
                  label="Your Score"
                  error={errors.scores}
                  icon={<Star size={20} className="text-oneshot-primary" />}
                />
              </div>
              <div>
                <PremiumInput
                  type="number"
                  placeholder="Opponent Score"
                  value={result.opponentScore.toString()}
                  onChange={(value) => handleScoreChange('opponentScore', value)}
                  label="Opponent Score"
                  error={errors.scores}
                  icon={<Star size={20} className="text-oneshot-danger" />}
                />
              </div>
            </div>
          </div>

          {/* Dispute Reason */}
          <AnimatePresence>
            {result.winner === 'dispute' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <PremiumInput
                  type="text"
                  placeholder="Please explain the dispute..."
                  value={result.disputeReason || ''}
                  onChange={(value) => setResult(prev => ({ ...prev, disputeReason: value }))}
                  label="Dispute Reason"
                  error={errors.disputeReason}
                  required
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Photo Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-oneshot-text mb-3">
              Match Photos (Required)
            </label>
            
            {/* Upload Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-oneshot-border rounded-lg p-6 text-center cursor-pointer hover:border-oneshot-primary transition-colors"
            >
              <div className="flex flex-col items-center space-y-3">
                <div className="p-3 bg-oneshot-primary/20 rounded-full">
                  <Camera size={24} className="text-oneshot-primary" />
                </div>
                <div>
                  <p className="text-oneshot-text font-medium">Upload Match Photos</p>
                  <p className="text-sm text-oneshot-text-muted">
                    Click to select photos or drag and drop
                  </p>
                  <p className="text-xs text-oneshot-text-muted mt-1">
                    Maximum 5 photos • PNG, JPG, JPEG
                  </p>
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            {errors.photos && (
              <motion.p
                className="text-sm text-oneshot-danger mt-2"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.photos}
              </motion.p>
            )}

            {/* Photo Previews */}
            <AnimatePresence>
              {photoPreview.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {photoPreview.map((preview, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="relative group"
                      >
                        <img
                          src={preview}
                          alt={`Match photo ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removePhoto(index)}
                          className="absolute -top-2 -right-2 p-1 bg-oneshot-danger text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <XCircle size={16} weight="fill" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Notes */}
          <div className="mb-6">
            <PremiumInput
              type="text"
              placeholder="Additional notes (optional)..."
              value={result.notes || ''}
              onChange={(value) => setResult(prev => ({ ...prev, notes: value }))}
              label="Notes"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <AnimatedButton
              variant="secondary"
              onClick={onCancel}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </AnimatedButton>
            <AnimatedButton
              variant="primary"
              onClick={handleSubmit}
              className="flex-1"
              disabled={isLoading}
              icon="check"
            >
              {isLoading ? 'Submitting...' : 'Submit Result'}
            </AnimatedButton>
          </div>
        </PremiumCard>
      </motion.div>
    </motion.div>
  );
};

export default ResultSubmissionForm;
