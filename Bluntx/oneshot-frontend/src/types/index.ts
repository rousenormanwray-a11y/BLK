// Core Types for ONESHOT Application

export interface User {
  id: string;
  phone: string;
  nickname: string;
  avatar: string;
  xp: number;
  level: number;
  created_at: string;
  updated_at: string;
  wallet?: {
    cash_balance: number;
    points_balance: number;
  };
}

export interface UserProfile extends User {
  bio?: string;
  location?: string;
  preferred_venue?: string;
  skill_level?: 'beginner' | 'intermediate' | 'advanced' | 'professional';
  achievements?: Achievement[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked_at: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  description: string;
  amenities: string[];
  operating_hours: {
    [key: string]: {
      open: string;
      close: string;
    };
  };
  created_at: string;
  updated_at: string;
}

export interface Table {
  id: string;
  venue_id: string;
  number: string;
  type: 'pool' | 'snooker' | 'billiards';
  hourly_rate: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  venue_id: string;
  table_id: string;
  booking_date: string;
  start_time: string;
  duration: number;
  player_count: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  total_cost: number;
  created_at: string;
  updated_at: string;
  venue?: Venue;
  table?: Table;
}

export interface Challenge {
  id: string;
  challenger_id: string;
  opponent_id: string;
  venue_id: string;
  table_id: string;
  challenge_date: string;
  start_time: string;
  stake_amount: number;
  status: 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  description?: string;
  reference: string;
  created_at: string;
  updated_at: string;
  challenger?: User;
  opponent?: User;
  venue?: Venue;
  table?: Table;
}

export interface Tournament {
  id: string;
  name: string;
  description: string;
  venue_id: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  entry_fee: number;
  max_participants: number;
  current_participants: number;
  format: 'single_elimination' | 'double_elimination' | 'round_robin';
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  rules?: any;
  created_by: string;
  created_at: string;
  updated_at: string;
  venue?: Venue;
  creator?: User;
}

export interface TournamentParticipant {
  id: string;
  tournament_id: string;
  user_id: string;
  registration_date: string;
  status: 'registered' | 'eliminated' | 'winner';
  seed?: number;
  user?: User;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  currency: 'NGN' | 'USD';
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  wallet_id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  nickname: string;
  avatar: string;
  score: number;
  level: number;
  xp: number;
}

export interface FeedPost {
  id: string;
  user_id: string;
  type: 'achievement' | 'challenge' | 'tournament' | 'general';
  content: string;
  image_url?: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    per_page: number;
  };
}

// Form Types
export interface LoginForm {
  phone: string;
  otp: string;
}

export interface BookingForm {
  venue_id: string;
  table_id: string;
  booking_date: string;
  start_time: string;
  duration: number;
  player_count: number;
}

export interface ChallengeForm {
  opponent_phone: string;
  venue_id: string;
  table_id: string;
  challenge_date: string;
  start_time: string;
  stake_amount: number;
  description?: string;
}

export interface TournamentForm {
  name: string;
  description: string;
  venue_id: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  entry_fee: number;
  max_participants: number;
  format: 'single_elimination' | 'double_elimination' | 'round_robin';
  rules?: any;
}

// Navigation Types
export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: number;
}

// Theme Types
export interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
  };
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingProps extends BaseComponentProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'small' | 'medium' | 'large';
}

// Utility Types
export type Status = 'idle' | 'loading' | 'success' | 'error';

export type SortOrder = 'asc' | 'desc';

export type FilterType = 'all' | 'active' | 'completed' | 'cancelled';

// API Endpoint Types
export type ApiEndpoint = 
  | '/auth/send-otp'
  | '/auth/verify-otp'
  | '/auth/profile'
  | '/auth/logout'
  | '/wallet'
  | '/wallet/fund'
  | '/wallet/withdraw'
  | '/wallet/transfer'
  | '/wallet/history'
  | '/booking/venues'
  | '/booking'
  | '/challenge'
  | '/tournaments'
  | '/leaderboard'
  | '/feed'
  | '/health';

export default {};
