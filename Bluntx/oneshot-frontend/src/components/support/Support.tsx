import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../services/api';
import { useFeedback } from '../../contexts/FeedbackContext';

const Support: React.FC = () => {
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    message: '',
    category: 'general',
    priority: 'medium'
  });
  const { showSuccess, showError } = useFeedback();
  const queryClient = useQueryClient();

  // Fetch FAQ
  const { data: faqData, isLoading: faqLoading } = useQuery({
    queryKey: ['faq'],
    queryFn: () => apiService.getFAQ(),
  });

  // Fetch user's support tickets
  const { data: ticketsData, isLoading: ticketsLoading } = useQuery({
    queryKey: ['support-tickets'],
    queryFn: () => apiService.getSupportTickets(),
  });

  // Submit support ticket mutation
  const submitTicketMutation = useMutation({
    mutationFn: async (ticketData: any) => {
      return await apiService.submitSupportTicket(ticketData);
    },
    onSuccess: (response) => {
      if (response.success) {
        showSuccess('Support ticket submitted successfully!');
        setTicketForm({ subject: '', message: '', category: 'general', priority: 'medium' });
        setShowTicketForm(false);
        queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
      } else {
        showError(response.message || 'Failed to submit support ticket');
      }
    },
    onError: (error: any) => {
      showError(error instanceof Error ? error.message : 'Failed to submit support ticket');
    }
  });

  const handleSubmitTicket = () => {
    if (ticketForm.subject.trim() && ticketForm.message.trim()) {
      submitTicketMutation.mutate(ticketForm);
    }
  };

  const faqs = faqData?.data || [];
  const tickets = ticketsData?.data?.data || [];

  return (
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Support Center</h1>
          <p className="text-oneshot-text-muted">Get help with your ONESHOT experience</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-oneshot-card p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">📞 Contact Support</h2>
            <p className="text-oneshot-text-muted mb-4">
              Need help? Submit a support ticket and we'll get back to you within 24 hours.
            </p>
            <button
              onClick={() => setShowTicketForm(true)}
              className="bg-oneshot-primary text-oneshot-bg px-6 py-3 rounded-lg font-bold hover:bg-green-400 transition-colors"
            >
              Submit Ticket
            </button>
          </div>

          <div className="bg-oneshot-card p-6 rounded-xl">
            <h2 className="text-xl font-bold mb-4">📋 My Tickets</h2>
            <p className="text-oneshot-text-muted mb-4">
              Track your support requests and see their status.
            </p>
            <div className="text-2xl font-bold text-oneshot-primary">
              {tickets.length} {tickets.length === 1 ? 'Ticket' : 'Tickets'}
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-oneshot-card p-6 rounded-xl mb-8">
          <h2 className="text-2xl font-bold mb-6">❓ Frequently Asked Questions</h2>
          
          {faqLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="border border-oneshot-text-muted/20 rounded-lg p-4">
                  <div className="h-4 bg-oneshot-text-muted/20 rounded w-3/4 mb-2 animate-pulse"></div>
                  <div className="h-3 bg-oneshot-text-muted/20 rounded w-full animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq: any) => (
                <div key={faq.id} className="border border-oneshot-text-muted/20 rounded-lg p-4">
                  <h3 className="font-bold text-oneshot-primary mb-2">{faq.question}</h3>
                  <p className="text-oneshot-text-muted">{faq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Tickets */}
        {tickets.length > 0 && (
          <div className="bg-oneshot-card p-6 rounded-xl">
            <h2 className="text-2xl font-bold mb-6">🎫 Recent Tickets</h2>
            
            {ticketsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="border border-oneshot-text-muted/20 rounded-lg p-4">
                    <div className="h-4 bg-oneshot-text-muted/20 rounded w-1/2 mb-2 animate-pulse"></div>
                    <div className="h-3 bg-oneshot-text-muted/20 rounded w-3/4 animate-pulse"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {tickets.slice(0, 5).map((ticket: any) => (
                  <div key={ticket.id} className="border border-oneshot-text-muted/20 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold">{ticket.subject}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        ticket.status === 'open' ? 'bg-green-500/20 text-green-400' :
                        ticket.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-400' :
                        ticket.status === 'resolved' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {ticket.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-oneshot-text-muted text-sm mb-2">{ticket.message}</p>
                    <div className="flex items-center justify-between text-xs text-oneshot-text-muted">
                      <span>#{ticket.ticket_number}</span>
                      <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Support Ticket Form Modal */}
        {showTicketForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-oneshot-card rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Submit Support Ticket</h2>
                <button 
                  onClick={() => setShowTicketForm(false)}
                  className="text-oneshot-text-muted hover:text-oneshot-text"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject</label>
                  <input
                    type="text"
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm({...ticketForm, subject: e.target.value})}
                    placeholder="Brief description of your issue"
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm({...ticketForm, category: e.target.value})}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  >
                    <option value="general">General</option>
                    <option value="technical">Technical</option>
                    <option value="billing">Billing</option>
                    <option value="feature_request">Feature Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Priority</label>
                  <select
                    value={ticketForm.priority}
                    onChange={(e) => setTicketForm({...ticketForm, priority: e.target.value})}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <textarea
                    value={ticketForm.message}
                    onChange={(e) => setTicketForm({...ticketForm, message: e.target.value})}
                    placeholder="Describe your issue in detail..."
                    rows={4}
                    className="w-full p-3 bg-oneshot-bg border border-oneshot-text-muted rounded-lg text-oneshot-text focus:border-oneshot-primary focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleSubmitTicket}
                  disabled={!ticketForm.subject.trim() || !ticketForm.message.trim() || submitTicketMutation.isPending}
                  className="w-full py-3 bg-oneshot-primary text-oneshot-bg rounded-lg font-bold hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {submitTicketMutation.isPending ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Support;
