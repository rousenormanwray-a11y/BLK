import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';

interface CrewInvitation {
  id: number;
  crew_id: number;
  invited_by_user_id: string;
  invitee_email?: string;
  invitee_phone?: string;
  status: string;
  invitation_token: string;
  expires_at: string;
  responded_at?: string;
  crew: {
    id: number;
    name: string;
    description: string;
  };
  invitedBy: {
    id: string;
    nickname: string;
  };
}

interface CrewInvitationsProps {
  crewId?: number;
}

const CrewInvitations: React.FC<CrewInvitationsProps> = ({ crewId }) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'send'>('pending');
  const [inviteForm, setInviteForm] = useState({
    invitee_email: '',
    invitee_phone: '',
  });

  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch pending invitations
  const { data: invitationsData, isLoading: invitationsLoading, error: invitationsError } = useQuery({
    queryKey: ['crew-invitations', 'pending'],
    queryFn: () => apiService.getPendingInvitations(),
  });

  const invitationsArray = Array.isArray(invitationsData?.data) ? invitationsData?.data : [];

  // Send invitation mutation
  const sendInvitationMutation = useMutation({
    mutationFn: async (invitationData: any) => {
      return await apiService.sendCrewInvitation(invitationData);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Invitation sent successfully!');
        setInviteForm({ invitee_email: '', invitee_phone: '' });
        queryClient.invalidateQueries({ queryKey: ['crew-invitations'] });
      } else {
        showError(response.message || 'Failed to send invitation');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to send invitation');
    }
  });

  // Accept invitation mutation
  const acceptInvitationMutation = useMutation({
    mutationFn: async (token: string) => {
      return await apiService.acceptInvitation(token);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Successfully joined the crew!');
        queryClient.invalidateQueries({ queryKey: ['crew-invitations'] });
        queryClient.invalidateQueries({ queryKey: ['crews'] });
      } else {
        showError(response.message || 'Failed to accept invitation');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to accept invitation');
    }
  });

  // Decline invitation mutation
  const declineInvitationMutation = useMutation({
    mutationFn: async (token: string) => {
      return await apiService.declineInvitation(token);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Invitation declined');
        queryClient.invalidateQueries({ queryKey: ['crew-invitations'] });
      } else {
        showError(response.message || 'Failed to decline invitation');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to decline invitation');
    }
  });

  const handleSendInvitation = () => {
    if (!inviteForm.invitee_email && !inviteForm.invitee_phone) {
      showError('Please provide either an email or phone number');
      return;
    }

    if (!crewId) {
      showError('Crew ID is required');
      return;
    }

    sendInvitationMutation.mutate({
      crew_id: crewId,
      invitee_email: inviteForm.invitee_email || undefined,
      invitee_phone: inviteForm.invitee_phone || undefined,
    });
  };

  const handleAcceptInvitation = (token: string) => {
    acceptInvitationMutation.mutate(token);
  };

  const handleDeclineInvitation = (token: string) => {
    declineInvitationMutation.mutate(token);
  };

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex bg-oneshot-card rounded-lg p-1">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-2 px-3 rounded-md font-bold text-sm transition-colors ${
            activeTab === 'pending'
              ? 'bg-oneshot-primary text-oneshot-bg'
              : 'text-oneshot-text-muted hover:text-oneshot-text'
          }`}
        >
          Pending Invitations
        </button>
        <button
          onClick={() => setActiveTab('send')}
          className={`flex-1 py-2 px-3 rounded-md font-bold text-sm transition-colors ${
            activeTab === 'send'
              ? 'bg-oneshot-primary text-oneshot-bg'
              : 'text-oneshot-text-muted hover:text-oneshot-text'
          }`}
        >
          Send Invitation
        </button>
      </div>

      {/* Send Invitation Tab */}
      {activeTab === 'send' && (
        <div className="bg-oneshot-card p-6 rounded-lg">
          <h3 className="text-xl font-bold mb-4">Send Crew Invitation</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                value={inviteForm.invitee_email}
                onChange={(e) => setInviteForm({...inviteForm, invitee_email: e.target.value})}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                placeholder="Enter email address"
              />
            </div>
            <div className="text-center text-oneshot-text-muted">OR</div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <input
                type="tel"
                value={inviteForm.invitee_phone}
                onChange={(e) => setInviteForm({...inviteForm, invitee_phone: e.target.value})}
                className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                placeholder="Enter phone number"
              />
            </div>
            <button
              onClick={handleSendInvitation}
              disabled={(!inviteForm.invitee_email && !inviteForm.invitee_phone) || sendInvitationMutation.isPending}
              className="w-full bg-oneshot-primary text-oneshot-bg py-3 rounded font-bold hover:bg-green-400 disabled:opacity-50 transition-colors"
            >
              {sendInvitationMutation.isPending ? 'Sending...' : 'Send Invitation'}
            </button>
          </div>
        </div>
      )}

      {/* Pending Invitations Tab */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {invitationsLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-oneshot-primary mx-auto"></div>
              <p className="mt-4 text-oneshot-text-muted">Loading invitations...</p>
            </div>
          ) : invitationsError ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-xl font-bold mb-2">Invitations Feature Coming Soon</h3>
              <p className="text-oneshot-text-muted">The invitations feature is currently under development. Check back later!</p>
            </div>
          ) : (invitationsArray?.length || 0) === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📧</div>
              <h3 className="text-xl font-bold mb-2">No Pending Invitations</h3>
              <p className="text-oneshot-text-muted">You don't have any pending crew invitations at the moment.</p>
            </div>
          ) : (
            (invitationsArray || []).map((invitation: CrewInvitation) => (
              <div key={invitation.id} className="bg-oneshot-card p-4 rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{invitation.crew.name}</h3>
                    <p className="text-oneshot-text-muted text-sm">{invitation.crew.description}</p>
                    <p className="text-xs text-oneshot-text-muted mt-1">
                      Invited by {invitation.invitedBy.nickname}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    isExpired(invitation.expires_at) 
                      ? 'text-red-400 bg-red-900/20' 
                      : 'text-yellow-400 bg-yellow-900/20'
                  }`}>
                    {isExpired(invitation.expires_at) ? 'Expired' : 'Pending'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-oneshot-text-muted">
                    <p>Expires: {new Date(invitation.expires_at).toLocaleDateString()}</p>
                    {invitation.invitee_email && <p>Email: {invitation.invitee_email}</p>}
                    {invitation.invitee_phone && <p>Phone: {invitation.invitee_phone}</p>}
                  </div>
                  {!isExpired(invitation.expires_at) && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleAcceptInvitation(invitation.invitation_token)}
                        disabled={acceptInvitationMutation.isPending}
                        className="px-4 py-2 bg-green-500 text-white rounded font-bold hover:bg-green-600 disabled:opacity-50 transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineInvitation(invitation.invitation_token)}
                        disabled={declineInvitationMutation.isPending}
                        className="px-4 py-2 bg-red-500 text-white rounded font-bold hover:bg-red-600 disabled:opacity-50 transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CrewInvitations;
