import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { 
  NotificationTemplate, 
  NotificationCampaign, 
  UserSegment, 
  NotificationAnalytics,
  NotificationGear,
  NotificationType,
  NotificationCategory
} from '../types/notification';

interface NotificationManagementContextType {
  // Templates
  templates: NotificationTemplate[];
  createTemplate: (template: Omit<NotificationTemplate, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateTemplate: (id: string, template: Partial<NotificationTemplate>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  duplicateTemplate: (id: string) => Promise<void>;
  
  // Campaigns
  campaigns: NotificationCampaign[];
  createCampaign: (campaign: Omit<NotificationCampaign, 'id' | 'created_at' | 'updated_at' | 'sent_count' | 'delivered_count' | 'opened_count' | 'clicked_count' | 'conversion_count'>) => Promise<void>;
  updateCampaign: (id: string, campaign: Partial<NotificationCampaign>) => Promise<void>;
  deleteCampaign: (id: string) => Promise<void>;
  sendCampaign: (id: string) => Promise<void>;
  pauseCampaign: (id: string) => Promise<void>;
  resumeCampaign: (id: string) => Promise<void>;
  
  // User Segments
  segments: UserSegment[];
  createSegment: (segment: Omit<UserSegment, 'id' | 'created_at' | 'updated_at' | 'user_count'>) => Promise<void>;
  updateSegment: (id: string, segment: Partial<UserSegment>) => Promise<void>;
  deleteSegment: (id: string) => Promise<void>;
  refreshSegmentCount: (id: string) => Promise<void>;
  
  // Analytics
  getCampaignAnalytics: (campaignId: string) => Promise<NotificationAnalytics>;
  getTemplateAnalytics: (templateId: string) => Promise<NotificationAnalytics>;
  
  // Gear
  userGear: NotificationGear[];
  updateUserGear: (userId: string, settings: Partial<NotificationGear>) => Promise<void>;
  
  // Loading states
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
}

const NotificationManagementContext = createContext<NotificationManagementContextType | undefined>(undefined);

interface NotificationManagementProviderProps {
  children: ReactNode;
}

export const NotificationManagementProvider: React.FC<NotificationManagementProviderProps> = ({ children }) => {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ['notification-templates'],
    queryFn: () => apiService.get('/admin/notifications/templates'),
    select: (data: any) => data.data || []
  });

  // Fetch campaigns
  const { data: campaigns = [], isLoading: campaignsLoading } = useQuery({
    queryKey: ['notification-campaigns'],
    queryFn: () => apiService.get('/admin/notifications/campaigns'),
    select: (data: any) => data.data || []
  });

  // Fetch user segments
  const { data: segments = [], isLoading: segmentsLoading } = useQuery({
    queryKey: ['user-segments'],
    queryFn: () => apiService.get('/admin/notifications/segments'),
    select: (data: any) => data.data || []
  });

  // Fetch user settings
  const { data: userGear = [], isLoading: settingsLoading } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: () => apiService.get('/admin/notifications/settings'),
    select: (data: any) => data.data || []
  });

  // Template mutations
  const createTemplateMutation = useMutation({
    mutationFn: (template: Omit<NotificationTemplate, 'id' | 'created_at' | 'updated_at'>) =>
      apiService.post('/admin/notifications/templates', template),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-templates'] });
      setIsCreating(false);
    },
    onError: () => setIsCreating(false)
  });

  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, template }: { id: string; template: Partial<NotificationTemplate> }) =>
      apiService.put(`/admin/notifications/templates/${id}`, template),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-templates'] });
      setIsUpdating(false);
    },
    onError: () => setIsUpdating(false)
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (id: string) => apiService.delete(`/admin/notifications/templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-templates'] });
      setIsDeleting(false);
    },
    onError: () => setIsDeleting(false)
  });

  // Campaign mutations
  const createCampaignMutation = useMutation({
    mutationFn: (campaign: Omit<NotificationCampaign, 'id' | 'created_at' | 'updated_at' | 'sent_count' | 'delivered_count' | 'opened_count' | 'clicked_count' | 'conversion_count'>) =>
      apiService.post('/admin/notifications/campaigns', campaign),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-campaigns'] });
      setIsCreating(false);
    },
    onError: () => setIsCreating(false)
  });

  const updateCampaignMutation = useMutation({
    mutationFn: ({ id, campaign }: { id: string; campaign: Partial<NotificationCampaign> }) =>
      apiService.put(`/admin/notifications/campaigns/${id}`, campaign),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-campaigns'] });
      setIsUpdating(false);
    },
    onError: () => setIsUpdating(false)
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: (id: string) => apiService.delete(`/admin/notifications/campaigns/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-campaigns'] });
      setIsDeleting(false);
    },
    onError: () => setIsDeleting(false)
  });

  const sendCampaignMutation = useMutation({
    mutationFn: (id: string) => apiService.post(`/admin/notifications/campaigns/${id}/send`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-campaigns'] });
    }
  });

  const pauseCampaignMutation = useMutation({
    mutationFn: (id: string) => apiService.post(`/admin/notifications/campaigns/${id}/pause`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-campaigns'] });
    }
  });

  const resumeCampaignMutation = useMutation({
    mutationFn: (id: string) => apiService.post(`/admin/notifications/campaigns/${id}/resume`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-campaigns'] });
    }
  });

  // Segment mutations
  const createSegmentMutation = useMutation({
    mutationFn: (segment: Omit<UserSegment, 'id' | 'created_at' | 'updated_at' | 'user_count'>) =>
      apiService.post('/admin/notifications/segments', segment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-segments'] });
      setIsCreating(false);
    },
    onError: () => setIsCreating(false)
  });

  const updateSegmentMutation = useMutation({
    mutationFn: ({ id, segment }: { id: string; segment: Partial<UserSegment> }) =>
      apiService.put(`/admin/notifications/segments/${id}`, segment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-segments'] });
      setIsUpdating(false);
    },
    onError: () => setIsUpdating(false)
  });

  const deleteSegmentMutation = useMutation({
    mutationFn: (id: string) => apiService.delete(`/admin/notifications/segments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-segments'] });
      setIsDeleting(false);
    },
    onError: () => setIsDeleting(false)
  });

  const refreshSegmentCountMutation = useMutation({
    mutationFn: (id: string) => apiService.post(`/admin/notifications/segments/${id}/refresh-count`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-segments'] });
    }
  });

  // Gear mutations
  const updateUserGearMutation = useMutation({
    mutationFn: ({ userId, settings }: { userId: string; settings: Partial<NotificationGear> }) =>
      apiService.put(`/admin/notifications/settings/${userId}`, settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-settings'] });
    }
  });

  // Context methods
  const createTemplate = async (template: Omit<NotificationTemplate, 'id' | 'created_at' | 'updated_at'>) => {
    setIsCreating(true);
    await createTemplateMutation.mutateAsync(template);
  };

  const updateTemplate = async (id: string, template: Partial<NotificationTemplate>) => {
    setIsUpdating(true);
    await updateTemplateMutation.mutateAsync({ id, template });
  };

  const deleteTemplate = async (id: string) => {
    setIsDeleting(true);
    await deleteTemplateMutation.mutateAsync(id);
  };

  const duplicateTemplate = async (id: string) => {
    const template = templates.find(t => t.id === id);
    if (template) {
      const duplicatedTemplate = {
        ...template,
        name: `${template.name} (Copy)`,
        status: 'draft' as const
      };
      delete (duplicatedTemplate as any).id;
      delete (duplicatedTemplate as any).created_at;
      delete (duplicatedTemplate as any).updated_at;
      await createTemplate(duplicatedTemplate);
    }
  };

  const createCampaign = async (campaign: Omit<NotificationCampaign, 'id' | 'created_at' | 'updated_at' | 'sent_count' | 'delivered_count' | 'opened_count' | 'clicked_count' | 'conversion_count'>) => {
    setIsCreating(true);
    await createCampaignMutation.mutateAsync(campaign);
  };

  const updateCampaign = async (id: string, campaign: Partial<NotificationCampaign>) => {
    setIsUpdating(true);
    await updateCampaignMutation.mutateAsync({ id, campaign });
  };

  const deleteCampaign = async (id: string) => {
    setIsDeleting(true);
    await deleteCampaignMutation.mutateAsync(id);
  };

  const sendCampaign = async (id: string) => {
    await sendCampaignMutation.mutateAsync(id);
  };

  const pauseCampaign = async (id: string) => {
    await pauseCampaignMutation.mutateAsync(id);
  };

  const resumeCampaign = async (id: string) => {
    await resumeCampaignMutation.mutateAsync(id);
  };

  const createSegment = async (segment: Omit<UserSegment, 'id' | 'created_at' | 'updated_at' | 'user_count'>) => {
    setIsCreating(true);
    await createSegmentMutation.mutateAsync(segment);
  };

  const updateSegment = async (id: string, segment: Partial<UserSegment>) => {
    setIsUpdating(true);
    await updateSegmentMutation.mutateAsync({ id, segment });
  };

  const deleteSegment = async (id: string) => {
    setIsDeleting(true);
    await deleteSegmentMutation.mutateAsync(id);
  };

  const refreshSegmentCount = async (id: string) => {
    await refreshSegmentCountMutation.mutateAsync(id);
  };

  const getCampaignAnalytics = async (campaignId: string): Promise<NotificationAnalytics> => {
    const response = await apiService.get(`/admin/notifications/campaigns/${campaignId}/analytics`);
    return response.data;
  };

  const getTemplateAnalytics = async (templateId: string): Promise<NotificationAnalytics> => {
    const response = await apiService.get(`/admin/notifications/templates/${templateId}/analytics`);
    return response.data;
  };

  const updateUserGear = async (userId: string, settings: Partial<NotificationGear>) => {
    await updateUserGearMutation.mutateAsync({ userId, settings });
  };

  const isLoading = templatesLoading || campaignsLoading || segmentsLoading || settingsLoading;

  const contextValue: NotificationManagementContextType = {
    templates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    campaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    sendCampaign,
    pauseCampaign,
    resumeCampaign,
    segments,
    createSegment,
    updateSegment,
    deleteSegment,
    refreshSegmentCount,
    getCampaignAnalytics,
    getTemplateAnalytics,
    userGear,
    updateUserGear,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting
  };

  return (
    <NotificationManagementContext.Provider value={contextValue}>
      {children}
    </NotificationManagementContext.Provider>
  );
};

export const useNotificationManagement = (): NotificationManagementContextType => {
  const context = useContext(NotificationManagementContext);
  if (context === undefined) {
    throw new Error('useNotificationManagement must be used within a NotificationManagementProvider');
  }
  return context;
};
