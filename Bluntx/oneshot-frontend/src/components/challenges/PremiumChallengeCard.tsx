import React from 'react';
import { Clock, ShieldCheck, Users, Trophy, MapPin } from 'phosphor-react';
import { GlassCard, TrustRankBadge, AnimatedButton } from '../ui';
// Define the Challenge interface locally to avoid circular imports
interface Challenge {
  id: string;
  challenger_id: string;
  opponent_id: string;
  venue_id: string;
  table_id: string;
  challenge_date: string;
  start_time: string;
  stake_amount: number;
  challenge_fee: number;
  insurance_fee: number;
  insurance_enabled: boolean;
  status: 'pending' | 'accepted' | 'declined' | 'countered' | 'expired' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  description: string;
  reference: string;
  winner_id?: string;
  challenger_score?: number;
  opponent_score?: number;
  notes?: string;
  expires_at?: string;
  accepted_at?: string;
  started_at?: string;
  completed_at?: string;
  venue_name: string;
  venue_address: string;
  table_number: string;
  challenger_nickname: string;
  challenger_avatar: string;
  opponent_nickname: string;
  opponent_avatar: string;
  winner_nickname?: string;
  created_at: string;
  updated_at: string;
}

interface PremiumChallengeCardProps {
  challenge: Challenge;
  onAccept?: (challengeId: string) => void;
  onDecline?: (challengeId: string) => void;
  onView?: (challengeId: string) => void;
  showActions?: boolean;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'text-oneshot-accent bg-oneshot-accent/10 border-oneshot-accent/20';
    case 'accepted':
      return 'text-oneshot-primary bg-oneshot-primary/10 border-oneshot-primary/20';
    case 'in_progress':
      return 'text-oneshot-info bg-oneshot-info/10 border-oneshot-info/20';
    case 'completed':
      return 'text-oneshot-success bg-oneshot-success/10 border-oneshot-success/20';
    case 'disputed':
      return 'text-oneshot-danger bg-oneshot-danger/10 border-oneshot-danger/20';
    default:
      return 'text-oneshot-text-muted bg-oneshot-text-muted/10 border-oneshot-text-muted/20';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending':
      return Clock;
    case 'accepted':
      return ShieldCheck;
    case 'in_progress':
      return Users;
    case 'completed':
      return Trophy;
    default:
      return Clock;
  }
};

export const PremiumChallengeCard: React.FC<PremiumChallengeCardProps> = ({
  challenge,
  onAccept,
  onDecline,
  onView,
  showActions = true
}) => {
  const StatusIcon = getStatusIcon(challenge.status);
  const isExpired = challenge.expires_at && new Date(challenge.expires_at) < new Date();
  const timeRemaining = challenge.expires_at 
    ? Math.max(0, Math.floor((new Date(challenge.expires_at).getTime() - new Date().getTime()) / (1000 * 60)))
    : null;

  return (
    <GlassCard 
      className="group hover:shadow-glass-hover transition-all duration-300"
      hoverable={true}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
            <Trophy size={24} weight="fill" className="text-black" />
          </div>
          <div>
            <h3 className="font-headline text-lg text-oneshot-text">
              {challenge.challenger_nickname} vs {challenge.opponent_nickname}
            </h3>
            <p className="text-oneshot-text-muted text-sm">
              {challenge.venue_name} • Table {challenge.table_number}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <TrustRankBadge score={85} size="sm" />
          <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(challenge.status)}`}>
            <div className="flex items-center gap-1">
              <StatusIcon size={12} weight="fill" />
              <span className="capitalize">{challenge.status.replace('_', ' ')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Challenge Details */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-oneshot-text-muted">
          <MapPin size={16} weight="fill" />
          <span className="text-sm">{challenge.venue_address}</span>
        </div>
        
        <div className="flex items-center gap-2 text-oneshot-text-muted">
          <Clock size={16} weight="fill" />
          <span className="text-sm">
            {new Date(challenge.challenge_date).toLocaleDateString()} at {challenge.start_time}
          </span>
        </div>
      </div>

      {/* Stake Information */}
      <div className="bg-oneshot-card-light rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-oneshot-text-muted text-sm">Stake Amount</p>
            <p className="font-headline text-2xl text-oneshot-primary">
              ₦{challenge.stake_amount.toLocaleString()}
            </p>
          </div>
          
          {challenge.insurance_enabled && (
            <div className="text-right">
              <p className="text-oneshot-text-muted text-sm">Insurance</p>
              <p className="font-semibold text-oneshot-accent">
                +₦{challenge.insurance_fee.toLocaleString()}
              </p>
            </div>
          )}
        </div>
        
        {timeRemaining !== null && timeRemaining > 0 && (
          <div className="mt-3 pt-3 border-t border-oneshot-border-light">
            <div className="flex items-center gap-2 text-oneshot-accent">
              <Clock size={14} weight="fill" />
              <span className="text-sm font-medium">
                {timeRemaining} minutes remaining
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Description */}
      {challenge.description && (
        <div className="mb-4">
          <p className="text-oneshot-text-muted text-sm leading-relaxed">
            {challenge.description}
          </p>
        </div>
      )}

      {/* Actions */}
      {showActions && (
        <div className="flex gap-3">
          {challenge.status === 'pending' && !isExpired && (
            <>
              <AnimatedButton
                variant="primary"
                size="sm"
                icon="check"
                onClick={() => onAccept?.(challenge.id)}
                className="flex-1"
              >
                Accept
              </AnimatedButton>
              <AnimatedButton
                variant="danger"
                size="sm"
                icon="x"
                onClick={() => onDecline?.(challenge.id)}
                className="flex-1"
              >
                Decline
              </AnimatedButton>
            </>
          )}
          
          {challenge.status === 'accepted' && (
            <AnimatedButton
              variant="primary"
              size="sm"
              icon="arrow"
              onClick={() => onView?.(challenge.id)}
              className="w-full"
            >
              View Details
            </AnimatedButton>
          )}
          
          {challenge.status === 'completed' && (
            <AnimatedButton
              variant="success"
              size="sm"
              icon="check"
              onClick={() => onView?.(challenge.id)}
              className="w-full"
            >
              View Results
            </AnimatedButton>
          )}
        </div>
      )}
    </GlassCard>
  );
};

export default PremiumChallengeCard;
