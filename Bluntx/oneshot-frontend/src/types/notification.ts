export interface NotificationTemplate {
  id: string;
  name: string;
  description: string;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  content: string;
  media?: {
    image?: string;
    video?: string;
    gif?: string;
  };
  actions?: NotificationAction[];
  targeting: TargetingRules;
  scheduling: SchedulingOptions;
  analytics: AnalyticsSettings;
  status: 'draft' | 'active' | 'paused' | 'archived';
  created_at: string;
  updated_at: string;
  created_by: string;
}

export type NotificationType = 'push' | 'in-app' | 'email' | 'sms' | 'webhook';
export type NotificationCategory = 'game' | 'social' | 'business' | 'system' | 'promotional';

export interface NotificationAction {
  id: string;
  label: string;
  action: 'navigate' | 'open_url' | 'dismiss' | 'custom';
  value: string;
  style: 'primary' | 'secondary' | 'danger';
}

export interface TargetingRules {
  user_segments: string[];
  user_roles: string[];
  locations: string[];
  devices: ('mobile' | 'tablet' | 'desktop')[];
  behavior: {
    last_active_days?: number;
    min_level?: number;
    has_subscription?: boolean;
    custom_filters?: Record<string, any>;
  };
  frequency_cap: {
    max_per_day: number;
    max_per_week: number;
    max_per_month: number;
  };
}

export interface SchedulingOptions {
  type: 'immediate' | 'scheduled' | 'recurring';
  scheduled_at?: string;
  timezone: string;
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    days_of_week?: number[];
    days_of_month?: number[];
    end_date?: string;
  };
}

export interface AnalyticsSettings {
  track_opens: boolean;
  track_clicks: boolean;
  track_conversions: boolean;
  conversion_events: string[];
  a_b_test?: {
    enabled: boolean;
    variants: NotificationVariant[];
    traffic_split: number[];
  };
}

export interface NotificationVariant {
  id: string;
  name: string;
  title: string;
  content: string;
  media?: NotificationTemplate['media'];
  actions?: NotificationAction[];
  traffic_percentage: number;
}

export interface NotificationCampaign {
  id: string;
  name: string;
  description: string;
  template_id: string;
  template: NotificationTemplate;
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'cancelled';
  target_audience: number;
  sent_count: number;
  delivered_count: number;
  opened_count: number;
  clicked_count: number;
  conversion_count: number;
  created_at: string;
  updated_at: string;
  created_by: string;
  scheduled_at?: string;
  completed_at?: string;
}

export interface UserSegment {
  id: string;
  name: string;
  description: string;
  criteria: SegmentCriteria;
  user_count: number;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface SegmentCriteria {
  user_roles?: string[];
  locations?: string[];
  devices?: ('mobile' | 'tablet' | 'desktop')[];
  behavior: {
    last_active_days?: number;
    min_level?: number;
    max_level?: number;
    has_subscription?: boolean;
    subscription_type?: string;
    total_matches?: number;
    total_wins?: number;
    total_losses?: number;
    win_rate?: number;
    custom_filters?: Record<string, any>;
  };
  demographics?: {
    age_range?: [number, number];
    gender?: string[];
    language?: string[];
  };
}

export interface NotificationAnalytics {
  campaign_id: string;
  template_id: string;
  metrics: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    converted: number;
    bounced: number;
    unsubscribed: number;
  };
  rates: {
    delivery_rate: number;
    open_rate: number;
    click_rate: number;
    conversion_rate: number;
    bounce_rate: number;
    unsubscribe_rate: number;
  };
  timeline: {
    date: string;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    converted: number;
  }[];
  device_breakdown: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  location_breakdown: Record<string, number>;
  user_segment_breakdown: Record<string, number>;
}

export interface NotificationSettings {
  user_id: string;
  push_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
  in_app_enabled: boolean;
  categories: {
    game: boolean;
    social: boolean;
    business: boolean;
    system: boolean;
    promotional: boolean;
  };
  frequency_limits: {
    max_per_day: number;
    max_per_week: number;
    max_per_month: number;
  };
  quiet_hours: {
    enabled: boolean;
    start_time: string;
    end_time: string;
    timezone: string;
  };
  language: string;
  timezone: string;
}
