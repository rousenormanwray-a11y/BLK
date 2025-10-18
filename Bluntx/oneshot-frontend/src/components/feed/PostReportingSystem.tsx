// @ts-nocheck
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChartBar, CheckCircle, Clock, EyeSlash, Flag, Gear, Question, Trash, UserCircle, Warning, XCircle, Globe, Eye } from 'phosphor-react';
import { apiService } from '../../services/api';
import { GlassCard, AnimatedButton, PremiumBadge, PremiumLoadingSpinner } from '../ui';

interface Report {
  id: string;
  post_id: string;
  reporter_id: string;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  created_at: string;
  updated_at: string;
  post: {
    id: string;
    content: string;
    user: {
      nickname: string;
      avatar?: string;
    };
  };
  reporter: {
    nickname: string;
    avatar?: string;
  };
  moderator?: {
    nickname: string;
    avatar?: string;
  };
  resolution?: string;
}

interface ReportStats {
  total_reports: number;
  pending_reports: number;
  resolved_reports: number;
  dismissed_reports: number;
  reports_by_reason: Array<{
    reason: string;
    count: number;
  }>;
  reports_by_status: Array<{
    status: string;
    count: number;
  }>;
}

const PostReportingSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'stats' | 'settings'>('reports');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reportPostId, setReportPostId] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'reviewed' | 'resolved' | 'dismissed'>('all');
  const [filterReason, setFilterReason] = useState<'all' | 'spam' | 'harassment' | 'inappropriate' | 'fake' | 'other'>('all');
  const queryClient = useQueryClient();

  // Fetch reports
  const { data: reports, isLoading: reportsLoading, refetch: refetchReports } = useQuery({
    queryKey: ['feed-reports', filterStatus, filterReason],
    queryFn: () => apiService.get(`/feed/reports?status=${filterStatus}&reason=${filterReason}`),
    select: (response) => response.data?.reports || []
  });

  // Fetch report statistics
  const { data: reportStats, isLoading: statsLoading } = useQuery({
    queryKey: ['feed-report-stats'],
    queryFn: () => apiService.get('/feed/reports/stats'),
    select: (response) => response.data?.stats
  });

  // Submit report
  const submitReportMutation = useMutation({
    mutationFn: (data: { postId: string; reason: string; description?: string }) => 
      apiService.post('/feed/report', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-reports'] });
      queryClient.invalidateQueries({ queryKey: ['feed-report-stats'] });
      setShowReportModal(false);
      setReportReason('');
      setReportDescription('');
      setReportPostId('');
    }
  });

  // Update report status
  const updateReportStatusMutation = useMutation({
    mutationFn: (data: { reportId: string; status: string; resolution?: string }) => 
      apiService.put(`/feed/reports/${data.reportId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-reports'] });
      queryClient.invalidateQueries({ queryKey: ['feed-report-stats'] });
      setSelectedReport(null);
    }
  });

  // Delete post (admin action)
  const deletePostMutation = useMutation({
    mutationFn: (postId: string) => apiService.delete(`/feed/${postId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-reports'] });
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      setSelectedReport(null);
    }
  });

  // Hide post (admin action)
  const hidePostMutation = useMutation({
    mutationFn: (postId: string) => apiService.post(`/feed/${postId}/hide`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed-reports'] });
      queryClient.invalidateQueries({ queryKey: ['feed-posts'] });
      setSelectedReport(null);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400';
      case 'reviewed': return 'text-blue-400';
      case 'resolved': return 'text-green-400';
      case 'dismissed': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'spam': return <Warning className="w-4 h-4 text-red-400" />;
      case 'harassment': return <Warning className="w-4 h-4 text-orange-400" />;
      case 'inappropriate': return <EyeSlash className="w-4 h-4 text-purple-400" />;
      case 'fake': return <XCircle className="w-4 h-4 text-yellow-400" />;
      case 'other': return <Question className="w-4 h-4 text-gray-400" />;
      default: return <Flag className="w-4 h-4 text-gray-400" />;
    }
  };

  const renderReport = (report: Report) => (
    <GlassCard key={report.id} className="p-4 hover:scale-105 transition-transform cursor-pointer" onClick={() => setSelectedReport(report)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {getReasonIcon(report.reason)}
          <div>
            <h4 className="font-semibold text-white">Report #{report.id.slice(-8)}</h4>
            <p className="text-sm text-oneshot-text-muted">
              {report.reason} • {formatDate(report.created_at)}
            </p>
            <p className="text-sm text-oneshot-text-muted">
              Post by @{report.post.user.nickname}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <PremiumBadge 
            variant={report.status === 'pending' ? 'warning' : report.status === 'resolved' ? 'success' : 'neutral'}
            className="text-xs"
          >
            {report.status}
          </PremiumBadge>
          
          <div className={`text-sm ${getStatusColor(report.status)}`}>
            {report.status}
          </div>
        </div>
      </div>
    </GlassCard>
  );

  const renderReportModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Report Post</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setShowReportModal(false)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          <div className="space-y-4">
            {/* Report Reason */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">Reason for Report</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'spam', label: 'Spam', icon: Warning },
                  { key: 'harassment', label: 'Harassment', icon: Warning },
                  { key: 'inappropriate', label: 'Inappropriate', icon: EyeSlash },
                  { key: 'fake', label: 'Fake Content', icon: XCircle },
                  { key: 'other', label: 'Other', icon: Question }
                ].map((reason) => (
                  <button
                    key={reason.key}
                    onClick={() => setReportReason(reason.key)}
                    className={`flex items-center space-x-2 p-3 rounded-lg transition-all ${
                      reportReason === reason.key
                        ? 'bg-oneshot-primary text-black'
                        : 'bg-oneshot-card text-oneshot-text-muted hover:text-white'
                    }`}
                  >
                    <reason.icon className="w-4 h-4" />
                    <span className="text-sm">{reason.label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Report Description */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">Additional Details (Optional)</label>
              <textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Please provide additional details about why you're reporting this post..."
                className="w-full px-4 py-3 bg-oneshot-card border border-oneshot-border rounded-lg text-white placeholder-oneshot-text-muted focus:outline-none focus:ring-2 focus:ring-oneshot-primary resize-none"
                rows={4}
              />
            </div>
            
            {/* Actions */}
            <div className="flex items-center justify-end space-x-3">
              <AnimatedButton
                variant="secondary"
                onClick={() => setShowReportModal(false)}
              >
                Cancel
              </AnimatedButton>
              
              <AnimatedButton
                variant="primary"
                onClick={() => submitReportMutation.mutate({
                  postId: reportPostId,
                  reason: reportReason,
                  description: reportDescription
                })}
                disabled={!reportReason || submitReportMutation.isPending}
              >
                {submitReportMutation.isPending ? 'Submitting...' : 'Submit Report'}
              </AnimatedButton>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderReportDetailModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <GlassCard className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Report Details</h3>
            <AnimatedButton
              variant="secondary"
              onClick={() => setSelectedReport(null)}
            >
              <XCircle className="w-4 h-4" />
            </AnimatedButton>
          </div>
          
          {selectedReport && (
            <div className="space-y-6">
              {/* Report Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Report Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Report ID:</span>
                      <span className="text-white">#{selectedReport.id.slice(-8)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Reason:</span>
                      <span className="text-white capitalize">{selectedReport.reason}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Status:</span>
                      <span className={`${getStatusColor(selectedReport.status)}`}>
                        {selectedReport.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-oneshot-text-muted">Created:</span>
                      <span className="text-white">{formatDate(selectedReport.created_at)}</span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Reporter Information</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                      {selectedReport.reporter.avatar ? (
                        <img 
                          src={selectedReport.reporter.avatar} 
                          alt={selectedReport.reporter.nickname}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircle className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-semibold text-white">{selectedReport.reporter.nickname}</h5>
                      <p className="text-sm text-oneshot-text-muted">Reporter</p>
                    </div>
                  </div>
                </GlassCard>
              </div>

              {/* Post Content */}
              <GlassCard className="p-4">
                <h4 className="font-semibold text-white mb-3">Reported Post</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center">
                      {selectedReport.post.user.avatar ? (
                        <img 
                          src={selectedReport.post.user.avatar} 
                          alt={selectedReport.post.user.nickname}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircle className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-semibold text-white">{selectedReport.post.user.nickname}</h5>
                      <p className="text-sm text-oneshot-text-muted">Post Author</p>
                    </div>
                  </div>
                  <p className="text-white bg-oneshot-card p-3 rounded-lg">
                    {selectedReport.post.content}
                  </p>
                </div>
              </GlassCard>

              {/* Report Description */}
              {selectedReport.description && (
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Report Description</h4>
                  <p className="text-white bg-oneshot-card p-3 rounded-lg">
                    {selectedReport.description}
                  </p>
                </GlassCard>
              )}

              {/* Resolution */}
              {selectedReport.resolution && (
                <GlassCard className="p-4">
                  <h4 className="font-semibold text-white mb-3">Resolution</h4>
                  <p className="text-white bg-oneshot-card p-3 rounded-lg">
                    {selectedReport.resolution}
                  </p>
                </GlassCard>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3">
                {selectedReport.status === 'pending' && (
                  <>
                    <AnimatedButton
                      variant="danger"
                      onClick={() => deletePostMutation.mutate(selectedReport.post_id)}
                      disabled={deletePostMutation.isPending}
                    >
                      <Trash className="w-4 h-4 mr-2" />
                      Delete Post
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="danger"
                      onClick={() => hidePostMutation.mutate(selectedReport.post_id)}
                      disabled={hidePostMutation.isPending}
                    >
                      <EyeSlash className="w-4 h-4 mr-2" />
                      Hide Post
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="success"
                      onClick={() => updateReportStatusMutation.mutate({
                        reportId: selectedReport.id,
                        status: 'resolved',
                        resolution: 'Post reviewed and action taken'
                      })}
                      disabled={updateReportStatusMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Resolve
                    </AnimatedButton>
                    
                    <AnimatedButton
                      variant="secondary"
                      onClick={() => updateReportStatusMutation.mutate({
                        reportId: selectedReport.id,
                        status: 'dismissed',
                        resolution: 'Report dismissed - no violation found'
                      })}
                      disabled={updateReportStatusMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Dismiss
                    </AnimatedButton>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );

  if (reportsLoading) {
    return (
      <div className="min-h-screen bg-oneshot-bg p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-center py-8">
            <PremiumLoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oneshot-bg p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Post Reporting System</h1>
              <p className="text-oneshot-text-muted">Manage and moderate reported content</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{reports?.length || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Reports</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-yellow-400">{reportStats?.pending_reports || 0}</div>
                <div className="text-sm text-oneshot-text-muted">Pending</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-oneshot-card rounded-lg p-1">
          {[
            { key: 'reports', label: 'Reports', icon: Flag },
            { key: 'stats', label: 'Statistics', icon: ChartBar },
            { key: 'settings', label: 'Gear', icon: Gear }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.key
                  ? 'bg-oneshot-primary text-black font-semibold'
                  : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'reports' && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                {/* Status Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All', icon: Globe },
                    { key: 'pending', label: 'Pending', icon: Clock },
                    { key: 'reviewed', label: 'Reviewed', icon: Eye },
                    { key: 'resolved', label: 'Resolved', icon: CheckCircle },
                    { key: 'dismissed', label: 'Dismissed', icon: XCircle }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterStatus(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterStatus === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>

                {/* Reason Filter */}
                <div className="flex space-x-1 bg-oneshot-card rounded-lg p-1">
                  {[
                    { key: 'all', label: 'All Reasons', icon: Globe },
                    { key: 'spam', label: 'Spam', icon: Warning },
                    { key: 'harassment', label: 'Harassment', icon: Warning },
                    { key: 'inappropriate', label: 'Inappropriate', icon: EyeSlash },
                    { key: 'fake', label: 'Fake', icon: XCircle },
                    { key: 'other', label: 'Other', icon: Question }
                  ].map((filter) => (
                    <button
                      key={filter.key}
                      onClick={() => setFilterReason(filter.key as any)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all text-sm ${
                        filterReason === filter.key
                          ? 'bg-oneshot-primary text-black font-semibold'
                          : 'text-oneshot-text-muted hover:text-white hover:bg-oneshot-card-light'
                      }`}
                    >
                      <filter.icon className="w-4 h-4" />
                      <span>{filter.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Reports List */}
              <div className="space-y-4">
                {reports && reports.length > 0 ? (
                  reports.map(renderReport)
                ) : (
                  <GlassCard className="p-8 text-center">
                    <Flag className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-white mb-2">No Reports Found</h4>
                    <p className="text-oneshot-text-muted">No reports match your current filters.</p>
                  </GlassCard>
                )}
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Report Statistics</h3>
              {statsLoading ? (
                <div className="flex justify-center py-8">
                  <PremiumLoadingSpinner />
                </div>
              ) : reportStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Flag className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-white">{reportStats.total_reports}</div>
                    <div className="text-sm text-oneshot-text-muted">Total Reports</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-yellow-400">{reportStats.pending_reports}</div>
                    <div className="text-sm text-oneshot-text-muted">Pending</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-green-400">{reportStats.resolved_reports}</div>
                    <div className="text-sm text-oneshot-text-muted">Resolved</div>
                  </GlassCard>
                  
                  <GlassCard className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-oneshot-primary to-oneshot-accent flex items-center justify-center mx-auto mb-3">
                      <XCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-2xl font-bold text-gray-400">{reportStats.dismissed_reports}</div>
                    <div className="text-sm text-oneshot-text-muted">Dismissed</div>
                  </GlassCard>
                </div>
              ) : (
                <GlassCard className="p-8 text-center">
                  <ChartBar className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">No Statistics Available</h4>
                  <p className="text-oneshot-text-muted">Report statistics will appear here once reports are submitted.</p>
                </GlassCard>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Reporting Gear</h3>
              <GlassCard className="p-8 text-center">
                <Gear className="w-16 h-16 text-oneshot-text-muted mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">Gear Coming Soon</h4>
                <p className="text-oneshot-text-muted">Advanced reporting settings will be available in a future update.</p>
              </GlassCard>
            </div>
          )}
        </div>

        {/* Modals */}
        {showReportModal && renderReportModal()}
        {selectedReport && renderReportDetailModal()}
      </div>
    </div>
  );
};

export default PostReportingSystem;

