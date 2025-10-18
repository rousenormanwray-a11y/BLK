// API Service for ONESHOT Laravel Backend Integration
// import { generateSampleData } from '../utils/sampleData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001/api';
const CONFIG_API_BASE_URL = process.env.REACT_APP_CONFIG_API_URL || 'http://localhost:8001/api/config';

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
}

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {

    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      // Check if response is ok
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Request failed:', {
        url,
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint,
        options
      });
      
      // Return fallback data for development
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔄 Falling back to sample data for: ${endpoint}`);
        return this.getFallbackData(endpoint);
      }
      
      throw error;
    }
  }

  private getFallbackData(endpoint: string): ApiResponse {
    // Comprehensive fallback data for development when backend is not available
    // Temporarily disabled sampleData import to fix build issues
    
    const fallbackData: Record<string, ApiResponse> = {
      // Auth endpoints
      '/auth/profile': {
        success: true,
        data: { id: '1', nickname: 'TestUser', avatar: '🎯' }
      },
      
      '/auth/send-otp': {
        success: true,
        message: 'OTP sent successfully',
        data: { phone: '08012345678', otp: '123456' }
      },
      
      '/auth/verify-otp': {
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: '1',
            phone: '08012345678',
            nickname: 'TestUser',
            avatar: '🎯',
            skill_level: 'beginner',
            is_verified: true
          },
          token: 'test_token_123'
        }
      },
      
      // Wallet endpoints
      '/wallet': {
        success: true,
        data: { cash_balance: 25000, points_balance: 1000 }
      },
      
      // Gamification endpoints
      '/gamification/stats': {
        success: true,
        data: { 
          xp: 1250, 
          level: 5, 
          wins: 23, 
          losses: 8,
          winRate: 78,
          ranking: 1247,
          weeklyXP: 2450,
          matchesPlayed: 89
        }
      },
      
      // User activity endpoints
      '/user/activity': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              type: 'challenge',
              title: 'Won Challenge vs KingSlayer',
              description: 'Defeated opponent in 8-ball match',
              timestamp: '2 hours ago',
              status: 'completed',
              value: 500,
              icon: '🏆'
            },
            {
              id: '2',
              type: 'achievement',
              title: 'Unlocked "Pool Master"',
              description: 'Won 10 consecutive matches',
              timestamp: '4 hours ago',
              status: 'completed',
              icon: '🎯'
            }
          ]
        }
      },
      
      // Social feed endpoints
      '/feed': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              user: {
                name: 'KingSlayer',
                avatar: '👑',
                tier: 'Expert'
              },
              content: 'Just won the Lagos Championship! 🏆',
              type: 'win',
              timestamp: '1 hour ago',
              likes: 24,
              comments: 8,
              isLiked: false
            }
          ]
        }
      },
      
      // Agent endpoints
      '/agent/stats': {
        success: true,
        data: {
          totalRevenue: 1050000,
          commissionEarned: 105000,
          activeVenues: 3,
          customerSatisfaction: 4.7,
          revenueGrowth: 12.5,
          commissionGrowth: 8.3,
          satisfactionGrowth: 2.1
        }
      },
      
      '/agent/venues': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              name: 'Lagos Pool Hall',
              location: 'Victoria Island, Lagos',
              totalTables: 12,
              activeTables: 8,
              revenue: 450000,
              commission: 45000,
              status: 'active',
              rating: 4.8,
              bookings: 156
            }
          ]
        }
      },
      
      '/agent/commissions': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              venue: 'Lagos Pool Hall',
              amount: 45000,
              percentage: 10,
              period: 'December 2024',
              status: 'paid',
              date: '2024-12-20'
            }
          ]
        }
      },
      
      '/agent/customers/analytics': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              name: 'KingSlayer',
              email: 'kingslayer@email.com',
              totalBookings: 45,
              totalSpent: 360000,
              lastVisit: '2024-12-20',
              loyaltyTier: 'platinum',
              satisfaction: 4.9
            }
          ]
        }
      },
      
      // Attendant endpoints
      '/attendant/stats': {
        success: true,
        data: {
          activeTables: 4,
          customersServed: 24,
          pendingRequests: 3,
          maintenanceTasks: 2,
          tablesManaged: 6,
          issuesResolved: 8,
          averageResponseTime: 3.2
        }
      },
      
      '/attendant/tables': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              name: 'Table 1',
              status: 'occupied',
              players: 2,
              timeRemaining: '45 min',
              currentUser: 'PoolMaster',
              bookingId: 'BK001',
              startTime: '14:00',
              endTime: '16:00',
              lastCleaned: '2024-12-20T10:00:00Z',
              equipmentStatus: 'good'
            }
          ]
        }
      },
      
      '/attendant/customer-services': {
        success: true,
        data: {
          data: [
            {
              id: '1',
              customer: 'PoolMaster',
              table: 'Table 1',
              request: 'Need extra chalk',
              priority: 'medium',
              status: 'pending',
              timestamp: '2024-12-20T14:30:00Z',
              assignedTo: 'Attendant'
            }
          ]
        }
      },
      '/wallet/history': {
        success: true,
        data: {
          data: [],
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_items: 0,
            per_page: 20
          }
        }
      },
      
      // Venue endpoints
      '/booking/venues': {
        success: true,
        data: []
      },
      '/booking/venues/750e8400-e29b-41d4-a716-446655440001/tables': {
        success: true,
        data: []
      },
      
      // Booking endpoints
      '/booking': {
        success: true,
        data: []
      },
      
      // Challenge endpoints
      '/challenge': {
        success: true,
        data: []
      },
      
      '/challenges/create': {
        success: true,
        data: {
          id: '1',
          status: 'pending',
          message: 'Challenge created successfully'
        }
      },
      
      // Tournament endpoints
      '/tournaments': {
        success: true,
        data: []
      },
      '/tournaments/1': {
        success: true,
        data: {}
      },
      '/tournaments/1/participants': {
        success: true,
        data: []
      },
      '/tournaments/user/history': {
        success: true,
        data: []
      },
      
      '/leaderboard': {
        success: true,
        data: []
      },
      '/leaderboard?type=xp': {
        success: true,
        data: []
      },
      '/leaderboard?type=challenges': {
        success: true,
        data: []
      },
      
      
      // Crew endpoints
      '/crews': {
        success: true,
        data: []
      },
      
      // Crew Tournaments endpoints
      '/crew-tournaments': {
        success: true,
        data: []
      },
      
      // Admin endpoints
      '/admin/stats': {
        success: true,
        data: {}
      },
      '/admin/users': {
        success: true,
        data: {
          users: [],
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_items: 0,
            per_page: 20
          }
        }
      },
      '/admin/transactions': {
        success: true,
        data: {
          transactions: [],
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_items: 0,
            per_page: 20
          }
        }
      },

      // App Configuration endpoints
      '/config/app': {
        success: true,
        data: {
          app_name: 'ONESHOT',
          version: '2.4.0',
          environment: 'development',
          features: ['challenges', 'tournaments', 'crews', 'feed'],
          settings: {
            maintenance_mode: false,
            registration_enabled: true,
            max_stake_amount: 100000
          }
        }
      },

      '/config/features': {
        success: true,
        data: {
          features: [
            { key: 'challenges', enabled: true, visible: true },
            { key: 'tournaments', enabled: true, visible: true },
            { key: 'crews', enabled: true, visible: true },
            { key: 'feed', enabled: true, visible: true }
          ]
        }
      },

      '/config/content': {
        success: true,
        data: {
          content: {
            welcome_message: 'Welcome to ONESHOT!',
            about_text: 'The ultimate pool gaming platform',
            terms_of_service: 'Terms of service content...',
            privacy_policy: 'Privacy policy content...'
          }
        }
      },

      '/config/settings': {
        success: true,
        data: {
          settings: {
            max_stake_amount: 100000,
            min_stake_amount: 100,
            default_game_type: '8-ball',
            maintenance_mode: false
          }
        }
      },

      // Analytics endpoints
      '/config/analytics/events': {
        success: true,
        data: {
          events: [
            { event: 'challenge_created', count: 150, date: '2024-12-20' },
            { event: 'tournament_joined', count: 75, date: '2024-12-20' }
          ]
        }
      },

      '/config/analytics/performance': {
        success: true,
        data: {
          performance: {
            response_time: 120,
            uptime: 99.9,
            error_rate: 0.1
          }
        }
      },

      // Theme endpoints
      '/config/themes': {
        success: true,
        data: {
          themes: [
            { id: 'default', name: 'Default', active: true },
            { id: 'dark', name: 'Dark Mode', active: false },
            { id: 'ankara', name: 'Ankara Style', active: false }
          ]
        }
      },

      // Feedback endpoints
      '/config/feedback/categories': {
        success: true,
        data: {
          categories: [
            { id: 'bug', name: 'Bug Report' },
            { id: 'feature', name: 'Feature Request' },
            { id: 'general', name: 'General Feedback' }
          ]
        }
      },

      // Admin endpoints
      '/admin/system-health': {
        success: true,
        data: {
          status: 'healthy',
          uptime: 99.9,
          response_time: 120,
          memory_usage: 65,
          cpu_usage: 45
        }
      },

      '/admin/activity-log': {
        success: true,
        data: {
          logs: [
            { id: '1', action: 'user_login', user: 'TestUser', timestamp: '2024-12-20T10:00:00Z' },
            { id: '2', action: 'challenge_created', user: 'TestUser', timestamp: '2024-12-20T10:05:00Z' }
          ]
        }
      },




      '/agent/customer-analytics': {
        success: true,
        data: {
          total_customers: 1247,
          active_customers: 89,
          new_customers_today: 5,
          customer_satisfaction: 4.6,
          repeat_booking_rate: 78
        }
      },

      // Attendant endpoints



      // Feed endpoints
      '/feed/posts': {
        success: true,
        data: {
          posts: [
            {
              id: '1',
              user: { id: '1', name: 'PoolMaster', avatar: '🎯' },
              content: 'Just had an amazing game at Lagos Pool Hall!',
              image: null,
              likes: 12,
              comments: 3,
              shares: 1,
              timestamp: '2024-12-20T15:30:00Z',
              is_liked: false
            },
            {
              id: '2',
              user: { id: '2', name: 'CueKing', avatar: '👑' },
              content: 'New tournament starting next week! Who\'s in?',
              image: null,
              likes: 8,
              comments: 5,
              shares: 2,
              timestamp: '2024-12-20T14:00:00Z',
              is_liked: true
            }
          ]
        }
      },


      // Booking endpoints
      '/bookings': {
        success: true,
        data: {
          bookings: [
            {
              id: '1',
              user: 'PoolMaster',
              venue: 'Lagos Pool Hall',
              table: 'Table 3',
              date: '2024-12-20',
              start_time: '14:00',
              end_time: '16:00',
              status: 'confirmed',
              amount: 8000,
              payment_status: 'paid'
            },
            {
              id: '2',
              user: 'CueKing',
              venue: 'Lagos Pool Hall',
              table: 'Table 1',
              date: '2024-12-20',
              start_time: '16:30',
              end_time: '18:30',
              status: 'pending',
              amount: 8000,
              payment_status: 'pending'
            }
          ]
        }
      },

      // Venue endpoints
      '/venues': {
        success: true,
        data: {
          venues: [
            {
              id: '1',
              name: 'Lagos Pool Hall',
              address: 'Victoria Island, Lagos',
              tables: 12,
              rating: 4.8,
              price_per_hour: 4000,
              amenities: ['Parking', 'Food', 'Drinks']
            },
            {
              id: '2',
              name: 'Ikeja Sports Center',
              address: 'Ikeja, Lagos',
              tables: 8,
              rating: 4.6,
              price_per_hour: 3500,
              amenities: ['Parking', 'Food']
            }
          ]
        }
      },

      // Support endpoints
      '/support/tickets': {
        success: true,
        data: {
          tickets: [
            {
              id: '1',
              subject: 'Table not working properly',
              status: 'open',
              priority: 'high',
              created_at: '2024-12-20T10:00:00Z',
              user: 'PoolMaster'
            },
            {
              id: '2',
              subject: 'Payment issue',
              status: 'resolved',
              priority: 'medium',
              created_at: '2024-12-19T15:30:00Z',
              user: 'CueKing'
            }
          ]
        }
      },

      // Analytics endpoints
      '/analytics': {
        success: true,
        data: {
          total_users: 1247,
          active_users: 89,
          total_revenue: 2450000,
          today_revenue: 125000,
          total_bookings: 3456,
          active_bookings: 24
        }
      },

      '/analytics/events': {
        success: true,
        data: {
          events: [
            { event: 'challenge_created', count: 150, date: '2024-12-20' },
            { event: 'tournament_joined', count: 75, date: '2024-12-20' },
            { event: 'booking_created', count: 45, date: '2024-12-20' }
          ]
        }
      },

      '/analytics/performance': {
        success: true,
        data: {
          response_time: 120,
          uptime: 99.9,
          error_rate: 0.1,
          memory_usage: 65,
          cpu_usage: 45
        }
      },

      // Fraud Detection endpoints
      '/fraud/alerts': {
        success: true,
        data: {
          alerts: [
            {
              id: '1',
              type: 'suspicious_payment',
              severity: 'high',
              user: 'Unknown',
              amount: 50000,
              status: 'pending',
              created_at: '2024-12-20T12:00:00Z'
            }
          ]
        }
      },

      '/fraud/stats': {
        success: true,
        data: {
          total_alerts: 5,
          resolved_alerts: 4,
          pending_alerts: 1,
          false_positives: 2
        }
      },

      // Celebration endpoints
      '/celebrations': {
        success: true,
        data: {
          celebrations: [
            {
              id: '1',
              type: 'achievement_unlocked',
              title: 'First Win!',
              message: 'Congratulations on your first victory!',
              user: 'PoolMaster',
              triggered_at: '2024-12-20T15:30:00Z'
            }
          ]
        }
      }
    };

    return fallbackData[endpoint] || {
      success: false,
      message: `No fallback data available for endpoint: ${endpoint}`
    };
  }

  // Auth endpoints
  async sendOTP(phone: string): Promise<ApiResponse> {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  async verifyOTP(phone: string, otp: string): Promise<ApiResponse> {
    const response = await this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    });

    if (response.success && response.data && typeof response.data === 'object' && response.data !== null && 'token' in response.data) {
      this.token = (response.data as any).token;
      if (this.token) {
        localStorage.setItem('auth_token', this.token);
      }
    }

    return response;
  }

  async getProfile(): Promise<ApiResponse> {
    return this.request('/auth/profile');
  }

  async updateProfile(data: any): Promise<ApiResponse> {
    return this.request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async logout(): Promise<ApiResponse> {
    const response = await this.request('/auth/logout', {
      method: 'POST',
    });

    this.token = null;
    localStorage.removeItem('auth_token');

    return response;
  }

  // Wallet endpoints
  async getWallet(): Promise<ApiResponse> {
    return this.request('/wallet');
  }

  async fundWallet(amount: number, provider: string, paymentReference: string): Promise<ApiResponse> {
    return this.request('/wallet/fund', {
      method: 'POST',
      body: JSON.stringify({
        amount,
        provider,
        payment_reference: paymentReference,
      }),
    });
  }

  async withdrawWallet(amount: number, provider: string, accountDetails: any): Promise<ApiResponse> {
    return this.request('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({
        amount,
        provider,
        account_details: accountDetails,
      }),
    });
  }

  async transferWallet(amount: number, recipientPhone: string, description?: string): Promise<ApiResponse> {
    return this.request('/wallet/transfer', {
      method: 'POST',
      body: JSON.stringify({
        amount,
        recipient_phone: recipientPhone,
        description,
      }),
    });
  }

  async getTransactionHistory(): Promise<ApiResponse> {
    return this.request('/wallet/history');
  }

  // Payment Gateway methods
  async initializePaystackPayment(data: {
    amount: number;
    email: string;
    callback_url: string;
    metadata?: any;
  }): Promise<ApiResponse> {
    return this.request('/payment/paystack/initialize', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyPaystackPayment(reference: string): Promise<ApiResponse> {
    return this.request('/payment/paystack/verify', {
      method: 'POST',
      body: JSON.stringify({ reference }),
    });
  }

  async initializeFlutterwavePayment(data: {
    amount: number;
    email: string;
    name: string;
    phone?: string;
    callback_url: string;
    description?: string;
    metadata?: any;
  }): Promise<ApiResponse> {
    return this.request('/payment/flutterwave/initialize', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyFlutterwavePayment(transactionId: string): Promise<ApiResponse> {
    return this.request('/payment/flutterwave/verify', {
      method: 'POST',
      body: JSON.stringify({ transaction_id: transactionId }),
    });
  }

  async getBanks(provider: string = 'paystack'): Promise<ApiResponse> {
    return this.request(`/payment/banks?provider=${provider}`);
  }

  async resolveAccountNumber(data: {
    account_number: string;
    bank_code: string;
    provider: string;
  }): Promise<ApiResponse> {
    return this.request('/payment/resolve-account', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createWithdrawal(data: {
    amount: number;
    account_number: string;
    bank_code: string;
    account_name: string;
    provider: string;
  }): Promise<ApiResponse> {
    return this.request('/payment/withdrawal', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPaymentHistory(page: number = 1, limit: number = 20): Promise<ApiResponse> {
    return this.request(`/payment/history?page=${page}&limit=${limit}`);
  }

  // WebSocket/Real-time methods
  async updateLocation(data: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  }): Promise<ApiResponse> {
    return this.request('/websocket/location/update', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }


  // Support endpoints
  async submitSupportTicket(ticketData: {
    subject: string;
    message: string;
    category: string;
    priority?: string;
  }): Promise<ApiResponse> {
    return this.request('/support/ticket', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
  }

  async getSupportTickets(): Promise<ApiResponse> {
    return this.request('/support/tickets');
  }

  async getFAQ(): Promise<ApiResponse> {
    return this.request('/support/faq');
  }

  // Crew endpoints
  async getCrews(): Promise<ApiResponse> {
    return this.request('/crews');
  }

  async createCrew(crewData: {
    name: string;
    description: string;
    max_members: number;
    is_private?: boolean;
  }): Promise<ApiResponse> {
    return this.request('/crews', {
      method: 'POST',
      body: JSON.stringify(crewData),
    });
  }

  async getMyCrews(): Promise<ApiResponse> {
    return this.request('/crews/my');
  }

  async joinCrew(crewId: string): Promise<ApiResponse> {
    return this.request(`/crews/${crewId}/join`, {
      method: 'POST',
    });
  }

  async leaveCrew(crewId: string): Promise<ApiResponse> {
    return this.request(`/crews/${crewId}/leave`, {
      method: 'POST',
    });
  }

  // Crew Invitations
  async sendCrewInvitation(invitationData: {
    crew_id: number;
    invitee_email?: string;
    invitee_phone?: string;
  }): Promise<ApiResponse> {
    return this.request('/crew-invitations/send', {
      method: 'POST',
      body: JSON.stringify(invitationData),
    });
  }

  async getPendingInvitations(): Promise<ApiResponse> {
    return this.request('/crew-invitations/pending');
  }

  async acceptInvitation(token: string): Promise<ApiResponse> {
    return this.request(`/crew-invitations/accept/${token}`, {
      method: 'POST',
    });
  }

  async declineInvitation(token: string): Promise<ApiResponse> {
    return this.request(`/crew-invitations/decline/${token}`, {
      method: 'POST',
    });
  }

  // Crew Competitions
  async getCrewCompetitions(params?: {
    crew_id?: number;
    status?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.crew_id) queryParams.append('crew_id', params.crew_id.toString());
    if (params?.status) queryParams.append('status', params.status);
    
    const url = queryParams.toString() ? `/crew-competitions?${queryParams}` : '/crew-competitions';
    return this.request(url);
  }

  async createCrewCompetition(competitionData: {
    crew_id: number;
    title: string;
    description: string;
    competition_type: string;
    format: string;
    max_participants: number;
    entry_fee: number;
    prize_pool: number;
    venue_id?: number;
    table_id?: number;
    competition_date: string;
    registration_deadline: string;
  }): Promise<ApiResponse> {
    return this.request('/crew-competitions', {
      method: 'POST',
      body: JSON.stringify(competitionData),
    });
  }

  async voteOnCompetition(competitionId: number, voteType: 'upvote' | 'downvote'): Promise<ApiResponse> {
    return this.request(`/crew-competitions/${competitionId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ vote_type: voteType }),
    });
  }

  async bookVenueForCompetition(competitionId: number, bookingData: {
    venue_id: number;
    table_id: number;
    booking_date: string;
    start_time: string;
    end_time: string;
    booking_fee: number;
    notes?: string;
  }): Promise<ApiResponse> {
    return this.request(`/crew-competitions/${competitionId}/book-venue`, {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async getCompetitionDetails(competitionId: number): Promise<ApiResponse> {
    return this.request(`/crew-competitions/${competitionId}`);
  }

  // Crew Tournaments
  async getCrewTournaments(params?: {
    crew_id?: number;
    status?: string;
    type?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.crew_id) queryParams.append('crew_id', params.crew_id.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.type) queryParams.append('type', params.type);
    
    const url = queryParams.toString() ? `/crew-tournaments?${queryParams}` : '/crew-tournaments';
    return this.request(url);
  }

  async createCrewTournament(tournamentData: {
    title: string;
    description: string;
    tournament_type: 'crew_war' | 'trybe_war' | 'crew_vs_crew' | 'multi_crew';
    format: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
    game_type: '8ball' | '9ball' | '10ball' | 'snooker' | 'carom' | 'mixed';
    organizing_crew_id: number;
    max_crews: number;
    max_members_per_crew: number;
    entry_fee: number;
    proposed_dates: string[];
    proposed_venues: string[];
    voting_deadline: string;
    registration_deadline: string;
  }): Promise<ApiResponse> {
    return this.request('/crew-tournaments', {
      method: 'POST',
      body: JSON.stringify(tournamentData),
    });
  }

  async getCrewTournamentDetails(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}`);
  }

  async voteOnTournament(tournamentId: number, voteData: {
    vote_type: 'date' | 'venue' | 'both';
    voted_date?: string;
    voted_time?: string;
    voted_venue_id?: string;
    voted_table_id?: string;
  }): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/vote`, {
      method: 'POST',
      body: JSON.stringify(voteData),
    });
  }

  async registerCrewForTournament(tournamentId: number, crewId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/register`, {
      method: 'POST',
      body: JSON.stringify({ crew_id: crewId }),
    });
  }

  async getTournamentParticipants(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/participants`);
  }

  async getTournamentVotingResults(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/voting-results`);
  }

  async finalizeTournamentVoting(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/finalize-voting`, {
      method: 'POST',
    });
  }

  async assignTournamentManagement(tournamentId: number, managementData: {
    venue_attendant_id?: string;
    admin_id?: string;
  }): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/assign-management`, {
      method: 'POST',
      body: JSON.stringify(managementData),
    });
  }

  // Tournament Bracket Management
  async getTournamentMatches(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/matches`);
  }

  async createTournamentBracket(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/crew-tournaments/${tournamentId}/create-bracket`, {
      method: 'POST',
    });
  }

  async scheduleMatch(matchId: number, scheduleData: {
    scheduled_date: string;
    scheduled_time: string;
    venue_id?: string;
    table_id?: string;
  }): Promise<ApiResponse> {
    return this.request(`/tournament-matches/${matchId}/schedule`, {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    });
  }

  async submitMatchResult(matchId: number, resultData: {
    crew1_score: number;
    crew2_score: number;
    winner_crew_id: number;
  }): Promise<ApiResponse> {
    return this.request(`/tournament-matches/${matchId}/result`, {
      method: 'POST',
      body: JSON.stringify(resultData),
    });
  }

  async getMatchDetails(matchId: number): Promise<ApiResponse> {
    return this.request(`/tournament-matches/${matchId}`);
  }

  // Tournament Booking Integration
  async getTournamentAvailability(venueId: string, date: string): Promise<ApiResponse> {
    return this.request(`/tournament-availability?venue_id=${venueId}&date=${date}`);
  }

  async bookTournamentVenue(bookingData: {
    tournament_id: number;
    venue_id: string;
    table_id: string;
    booking_date: string;
    start_time: string;
    end_time: string;
    duration: number;
    total_cost: number;
  }): Promise<ApiResponse> {
    return this.request('/tournament-bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async cancelTournamentBooking(bookingId: string): Promise<ApiResponse> {
    return this.request(`/tournament-bookings/${bookingId}/cancel`, {
      method: 'POST',
    });
  }

  async getTournamentBookings(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/tournament-bookings?tournament_id=${tournamentId}`);
  }

  // Live Scoring System
  async getLiveMatch(matchId: number): Promise<ApiResponse> {
    return this.request(`/live-matches/${matchId}`);
  }

  async updateLiveScore(scoreData: {
    match_id: number;
    crew1_score: number;
    crew2_score: number;
    shot_type: string;
    notes?: string;
  }): Promise<ApiResponse> {
    return this.request('/live-matches/update-score', {
      method: 'POST',
      body: JSON.stringify(scoreData),
    });
  }

  async toggleMatchStatus(matchId: number, action: 'start' | 'stop' | 'pause' | 'resume'): Promise<ApiResponse> {
    return this.request(`/live-matches/${matchId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  }

  async endMatch(resultData: {
    match_id: number;
    winner_crew_id: number;
    final_crew1_score: number;
    final_crew2_score: number;
  }): Promise<ApiResponse> {
    return this.request('/live-matches/end', {
      method: 'POST',
      body: JSON.stringify(resultData),
    });
  }

  async getLiveTournamentMatches(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/live-matches/tournament/${tournamentId}`);
  }

  // Notification System
  async getNotifications(): Promise<ApiResponse> {
    return this.request('/notifications');
  }

  async markNotificationAsRead(notificationId: string): Promise<ApiResponse> {
    return this.request(`/notifications/${notificationId}/read`, {
      method: 'POST',
    });
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse> {
    return this.request('/notifications/mark-all-read', {
      method: 'POST',
    });
  }

  async deleteNotification(notificationId: string): Promise<ApiResponse> {
    return this.request(`/notifications/${notificationId}`, {
      method: 'DELETE',
    });
  }

  async updateNotificationSettings(settings: {
    tournament_updates: boolean;
    match_updates: boolean;
    crew_invitations: boolean;
    achievements: boolean;
    push_notifications: boolean;
    email_notifications: boolean;
  }): Promise<ApiResponse> {
    return this.request('/notifications/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }

  // Spectator Features
  async getTournamentSpectatorData(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/tournaments/${tournamentId}/spectator`);
  }

  async followTournament(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/tournaments/${tournamentId}/follow`, {
      method: 'POST',
    });
  }

  async unfollowTournament(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/tournaments/${tournamentId}/unfollow`, {
      method: 'DELETE',
    });
  }

  async getFollowedTournaments(): Promise<ApiResponse> {
    return this.request('/tournaments/followed');
  }

  // Tournament Analytics
  async getTournamentAnalytics(tournamentId: number): Promise<ApiResponse> {
    return this.request(`/tournaments/${tournamentId}/analytics`);
  }

  async getCrewAnalytics(crewId: number): Promise<ApiResponse> {
    return this.request(`/crews/${crewId}/analytics`);
  }

  async getPlayerAnalytics(playerId: string): Promise<ApiResponse> {
    return this.request(`/players/${playerId}/analytics`);
  }

  // Chat System
  async getChatRooms(): Promise<ApiResponse> {
    return this.request('/chat/rooms');
  }

  async getChatMessages(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/messages`);
  }

  async sendChatMessage(messageData: {
    room_id: string;
    message: string;
    message_type: 'text' | 'image' | 'system';
  }): Promise<ApiResponse> {
    return this.request('/chat/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async editChatMessage(messageId: string, newMessage: string): Promise<ApiResponse> {
    return this.request(`/chat/messages/${messageId}`, {
      method: 'PUT',
      body: JSON.stringify({ message: newMessage }),
    });
  }

  async deleteChatMessage(messageId: string): Promise<ApiResponse> {
    return this.request(`/chat/messages/${messageId}`, {
      method: 'DELETE',
    });
  }

  async addChatReaction(messageId: string, emoji: string): Promise<ApiResponse> {
    return this.request(`/chat/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
  }

  async removeChatReaction(messageId: string, emoji: string): Promise<ApiResponse> {
    return this.request(`/chat/messages/${messageId}/reactions`, {
      method: 'DELETE',
      body: JSON.stringify({ emoji }),
    });
  }

  async createChatRoom(roomData: {
    name: string;
    type: 'crew' | 'tournament';
    crew_id: number;
    tournament_id?: number;
  }): Promise<ApiResponse> {
    return this.request('/chat/rooms', {
      method: 'POST',
      body: JSON.stringify(roomData),
    });
  }

  async joinChatRoom(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/join`, {
      method: 'POST',
    });
  }

  async leaveChatRoom(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/leave`, {
      method: 'POST',
    });
  }

  async muteChatRoom(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/mute`, {
      method: 'POST',
    });
  }

  async unmuteChatRoom(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/unmute`, {
      method: 'POST',
    });
  }

  async pinChatRoom(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/pin`, {
      method: 'POST',
    });
  }

  async unpinChatRoom(roomId: string): Promise<ApiResponse> {
    return this.request(`/chat/rooms/${roomId}/unpin`, {
      method: 'POST',
    });
  }

  // Achievement System
  async getAchievements(): Promise<ApiResponse> {
    return this.request('/achievements');
  }

  async getUserAchievements(): Promise<ApiResponse> {
    return this.request('/achievements/user');
  }

  async unlockAchievement(achievementId: string): Promise<ApiResponse> {
    return this.request(`/achievements/${achievementId}/unlock`, {
      method: 'POST',
    });
  }

  async getAchievementProgress(achievementId: string): Promise<ApiResponse> {
    return this.request(`/achievements/${achievementId}/progress`);
  }

  async getBadges(): Promise<ApiResponse> {
    return this.request('/badges');
  }

  async earnBadge(badgeId: string): Promise<ApiResponse> {
    return this.request(`/badges/${badgeId}/earn`, {
      method: 'POST',
    });
  }

  async getUserBadges(): Promise<ApiResponse> {
    return this.request('/badges/user');
  }

  // Rankings System
  async getCrewRankings(period?: string, region?: string): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (region) params.append('region', region);
    return this.request(`/rankings/crews?${params.toString()}`);
  }

  async getPlayerRankings(period?: string, region?: string): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (region) params.append('region', region);
    return this.request(`/rankings/players?${params.toString()}`);
  }

  async getTournamentRankings(period?: string, region?: string): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (region) params.append('region', region);
    return this.request(`/rankings/tournaments?${params.toString()}`);
  }

  async getRankingPeriods(): Promise<ApiResponse> {
    return this.request('/rankings/periods');
  }

  // Prize Distribution System
  async getPrizePools(): Promise<ApiResponse> {
    return this.request('/prize-pools');
  }

  async createPrizePool(poolData: {
    tournament_id: number;
    total_amount: number;
    distribution_type: string;
  }): Promise<ApiResponse> {
    return this.request('/prize-pools', {
      method: 'POST',
      body: JSON.stringify(poolData),
    });
  }

  async getPrizeDistributions(): Promise<ApiResponse> {
    return this.request('/prize-distributions');
  }

  async distributePrizes(distributionData: {
    prize_pool_id: string;
    template_id?: string;
  }): Promise<ApiResponse> {
    return this.request('/prize-distributions', {
      method: 'POST',
      body: JSON.stringify(distributionData),
    });
  }

  async processPrizePayment(paymentData: {
    distribution_id: string;
    payment_method: string;
    payment_details: any;
  }): Promise<ApiResponse> {
    return this.request('/prize-payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async cancelPrizeDistribution(distributionId: string): Promise<ApiResponse> {
    return this.request(`/prize-distributions/${distributionId}/cancel`, {
      method: 'POST',
    });
  }

  async getPrizeTemplates(): Promise<ApiResponse> {
    return this.request('/prize-templates');
  }

  async getPrizeTransactions(): Promise<ApiResponse> {
    return this.request('/prize-transactions');
  }

  async retryPrizePayment(transactionId: string): Promise<ApiResponse> {
    return this.request(`/prize-transactions/${transactionId}/retry`, {
      method: 'POST',
    });
  }


  // Booking endpoints
  async getVenues(): Promise<ApiResponse> {
    return this.request('/booking/venues');
  }

  async getVenueTables(venueId: string): Promise<ApiResponse> {
    return this.request(`/booking/venues/${venueId}/tables`);
  }

  async createBooking(bookingData: {
    venue_id: string;
    table_id: string;
    booking_date: string;
    start_time: string;
    duration: number;
    player_count: number;
  }): Promise<ApiResponse> {
    return this.request('/booking', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async getBookings(): Promise<ApiResponse> {
    return this.request('/booking');
  }

  async getBooking(id: string): Promise<ApiResponse> {
    return this.request(`/booking/${id}`);
  }

  async cancelBooking(id: string): Promise<ApiResponse> {
    return this.request(`/booking/${id}/cancel`, {
      method: 'PATCH',
    });
  }

  async checkinBooking(id: string): Promise<ApiResponse> {
    return this.request(`/booking/${id}/checkin`, {
      method: 'POST',
    });
  }

  // Challenge endpoints
  async getChallenges(): Promise<ApiResponse> {
    const response = await this.request('/challenge');
    
    // Transform backend data to match frontend interface
    if (response.success && response.data && Array.isArray(response.data)) {
      const transformedData = response.data.map((challenge: any) => ({
        id: challenge.id.toString(),
        challenger_id: '650e8400-e29b-41d4-a716-446655440001', // Mock challenger ID
        opponent_id: '650e8400-e29b-41d4-a716-446655440002', // Mock opponent ID
        venue_id: '750e8400-e29b-41d4-a716-446655440001', // Mock venue ID
        table_id: '850e8400-e29b-41d4-a716-446655440001', // Mock table ID
        challenge_date: challenge.challenge_date,
        start_time: challenge.start_time,
        stake_amount: challenge.stake_amount,
        status: challenge.status,
        description: `Challenge between ${challenge.challenger} and ${challenge.opponent}`,
        reference: `CHL${challenge.id}`,
        venue_name: challenge.venue,
        venue_address: '123 Victoria Island, Lagos', // Mock address
        table_number: `Table ${challenge.id}`, // Mock table number
        challenger_nickname: challenge.challenger,
        challenger_avatar: '🎱',
        opponent_nickname: challenge.opponent,
        opponent_avatar: '👑',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
      
      return {
        ...response,
        data: transformedData
      };
    }
    
    return response;
  }

  async createChallenge(challengeData: {
    opponent_phone: string;
    venue_id: string;
    table_id: string;
    challenge_date: string;
    start_time: string;
    stake_amount: number;
    description?: string;
    insurance_enabled?: boolean;
  }): Promise<ApiResponse> {
    return this.request('/challenges/create', {
      method: 'POST',
      body: JSON.stringify(challengeData),
    });
  }

  async acceptChallenge(id: string): Promise<ApiResponse> {
    return this.request(`/challenges/${id}/accept`, {
      method: 'POST',
    });
  }

  async declineChallenge(id: string): Promise<ApiResponse> {
    return this.request(`/challenges/${id}/decline`, {
      method: 'POST',
    });
  }

  async submitChallengeResult(id: string, resultData: {
    winner_id: string;
    challenger_score: number;
    opponent_score: number;
    notes?: string;
  }): Promise<ApiResponse> {
    return this.request(`/challenges/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify(resultData),
    });
  }

  async createCounterOffer(challengeId: string, counterData: {
    counter_stake_amount: number;
    counter_message?: string;
  }): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/counter-offer`, {
      method: 'POST',
      body: JSON.stringify(counterData),
    });
  }

  async acceptCounterOffer(counterOfferId: string): Promise<ApiResponse> {
    return this.request(`/counter-offers/${counterOfferId}/accept`, {
      method: 'POST',
    });
  }

  async declineCounterOffer(counterOfferId: string): Promise<ApiResponse> {
    return this.request(`/counter-offers/${counterOfferId}/decline`, {
      method: 'POST',
    });
  }

  async createDispute(challengeId: string, disputeData: {
    dispute_reason: string;
    evidence?: any[];
  }): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/dispute`, {
      method: 'POST',
      body: JSON.stringify(disputeData),
    });
  }

  async checkChallengeEligibility(eligibilityData: {
    opponent_phone: string;
    stake_amount: number;
    insurance_enabled?: boolean;
  }): Promise<ApiResponse> {
    return this.request('/challenges/check-eligibility', {
      method: 'POST',
      body: JSON.stringify(eligibilityData),
    });
  }

  // v2.4.0 Enhanced Challenge System endpoints

  async submitChallengeVerification(challengeId: string, verificationData: {
    method: 'attendant' | 'photo' | 'agreement';
    metadata?: any;
  }): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/verification`, {
      method: 'POST',
      body: JSON.stringify(verificationData),
    });
  }

  async getChallengeVerificationStatus(challengeId: string): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/verification`);
  }

  async requestAttendantVerification(challengeId: string): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/request-attendant-verify`, {
      method: 'POST',
    });
  }

  async completeChallengeWithVerification(challengeId: string, resultData: {
    winner_id: string;
    challenger_score: number;
    opponent_score: number;
    notes?: string;
  }): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/complete`, {
      method: 'POST',
      body: JSON.stringify(resultData),
    });
  }

  async submitChallengeFeedback(challengeId: string, feedbackData: {
    to_user_id: string;
    rating: number;
    comment?: string;
  }): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/feedback`, {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
  }

  async getChallengeFeed(params?: { limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const queryString = queryParams.toString();
    return this.request(`/challenges/feed${queryString ? `?${queryString}` : ''}`);
  }

  async getChallengeTemplates(): Promise<ApiResponse> {
    return this.request('/challenges/templates');
  }

  async saveChallengeTemplate(templateData: {
    name: string;
    stake_amount: number;
    game_type: string;
    best_of: number;
    is_default?: boolean;
    settings?: any;
  }): Promise<ApiResponse> {
    return this.request('/challenges/templates', {
      method: 'POST',
      body: JSON.stringify(templateData),
    });
  }

  async getStakeLimits(): Promise<ApiResponse> {
    return this.request('/challenges/stake-limits');
  }

  async enableMatchGuardInsurance(challengeId: string): Promise<ApiResponse> {
    return this.request(`/challenges/${challengeId}/enable-insurance`, {
      method: 'POST',
    });
  }

  async getPlayerTrustRank(userId: string): Promise<ApiResponse> {
    return this.request(`/player/${userId}/trustrank`);
  }

  // Tournament endpoints
  async getTournaments(status?: string): Promise<ApiResponse> {
    const params = status ? `?status=${status}` : '';
    return this.request(`/tournaments${params}`);
  }

  async getTournament(id: string): Promise<ApiResponse> {
    return this.request(`/tournaments/${id}`);
  }

  async createTournament(tournamentData: {
    name: string;
    description: string;
    venue_id: string;
    start_date: string;
    end_date: string;
    registration_deadline: string;
    entry_fee: number;
    max_participants: number;
    format: string;
    rules?: any;
  }): Promise<ApiResponse> {
    return this.request('/tournaments', {
      method: 'POST',
      body: JSON.stringify(tournamentData),
    });
  }

  async registerForTournament(id: string): Promise<ApiResponse> {
    return this.request(`/tournaments/${id}/register`, {
      method: 'POST',
    });
  }


  async getUserTournaments(): Promise<ApiResponse> {
    return this.request('/tournaments/user/history');
  }

  async getUserPosition(type: string = 'overall'): Promise<ApiResponse> {
    return this.request(`/leaderboard/position?type=${type}`);
  }

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    return this.request('/health');
  }

  // Location endpoints
  async getNearbyPlayers(params?: { lat?: number; lng?: number; radius?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.lat) queryParams.append('lat', params.lat.toString());
    if (params?.lng) queryParams.append('lng', params.lng.toString());
    if (params?.radius) queryParams.append('radius', params.radius.toString());
    const queryString = queryParams.toString();
    return this.request(`/location/nearby-players${queryString ? `?${queryString}` : ''}`);
  }

  async getNearbyVenues(params?: { lat?: number; lng?: number; radius?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.lat) queryParams.append('lat', params.lat.toString());
    if (params?.lng) queryParams.append('lng', params.lng.toString());
    if (params?.radius) queryParams.append('radius', params.radius.toString());
    const queryString = queryParams.toString();
    return this.request(`/location/nearby-venues${queryString ? `?${queryString}` : ''}`);
  }

  // ShotLab endpoints
  async getShotLabCategories(): Promise<ApiResponse> {
    return this.request('/shotlab/categories');
  }

  async getShotLabDrills(params?: { category?: string; limit?: number }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const queryString = queryParams.toString();
    return this.request(`/shotlab/drills${queryString ? `?${queryString}` : ''}`);
  }

  async getShotLabProgress(): Promise<ApiResponse> {
    return this.request('/shotlab/progress');
  }

  async purchaseShotLabDrill(drillId: string): Promise<ApiResponse> {
    return this.request(`/shotlab/drills/${drillId}/purchase`, {
      method: 'POST',
    });
  }

  async submitShotLabDrill(drillId: string, data: { score: number; time_taken: number }): Promise<ApiResponse> {
    return this.request(`/shotlab/drills/${drillId}/submit`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Friends endpoints
  async sendFriendRequest(userId: string): Promise<ApiResponse> {
    return this.request('/friends/request', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    });
  }

  // User management endpoints
  async blockUser(userId: string): Promise<ApiResponse> {
    return this.request(`/users/${userId}/block`, {
      method: 'POST',
    });
  }

  // User Dashboard Methods
  async getUserStats(): Promise<ApiResponse> {
    return this.request('/gamification/stats');
  }

  async getRecentActivity(): Promise<ApiResponse> {
    return this.request('/user/activity');
  }

  async getSocialFeed(): Promise<ApiResponse> {
    return this.request('/feed');
  }

  // Agent Dashboard Methods
  async getAgentStats(): Promise<ApiResponse> {
    return this.request('/agent/stats');
  }

  async getAgentVenues(): Promise<ApiResponse> {
    return this.request('/agent/venues');
  }

  async getAgentCommissions(): Promise<ApiResponse> {
    return this.request('/agent/commissions');
  }

  async getCustomerAnalytics(): Promise<ApiResponse> {
    return this.request('/agent/customers/analytics');
  }

  // Attendant Console Methods
  async getAttendantStats(): Promise<ApiResponse> {
    return this.request('/attendant/stats');
  }

  async getAttendantTables(): Promise<ApiResponse> {
    return this.request('/attendant/tables');
  }

  async getCustomerServices(): Promise<ApiResponse> {
    return this.request('/attendant/customer-services');
  }

  // Generic HTTP methods for admin endpoints
  async get(endpoint: string, params?: Record<string, any>): Promise<ApiResponse> {
    if (params) {
      const queryString = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryString.append(key, value.toString());
        }
      });
      const separator = endpoint.includes('?') ? '&' : '?';
      endpoint = `${endpoint}${separator}${queryString.toString()}`;
    }
    return this.request(endpoint);
  }

  async post(endpoint: string, data?: any): Promise<ApiResponse> {
    return this.request(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint: string, data?: any): Promise<ApiResponse> {
    return this.request(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string): Promise<ApiResponse> {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // App Configuration APIs
  async getAppConfig(): Promise<ApiResponse> {
    return this.request('/config/app');
  }

  async getFeatures(): Promise<ApiResponse> {
    return this.request('/config/features');
  }

  async checkFeature(featureKey: string): Promise<ApiResponse> {
    return this.request(`/config/features/${featureKey}/check`);
  }

  async getAllContent(): Promise<ApiResponse> {
    return this.request('/config/content');
  }

  async getContentBySection(section: string): Promise<ApiResponse> {
    return this.request(`/config/content/section/${section}`);
  }

  async getContentByKey(key: string): Promise<ApiResponse> {
    return this.request(`/config/content/key/${key}`);
  }

  async getSettings(): Promise<ApiResponse> {
    return this.request('/config/settings');
  }

  async getSettingValue(key: string): Promise<ApiResponse> {
    return this.request(`/config/settings/${key}`);
  }

  // Analytics APIs
  async trackEvent(eventData: any): Promise<ApiResponse> {
    return this.request('/config/analytics/track', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async getAnalytics(): Promise<ApiResponse> {
    return this.request('/config/analytics/events');
  }

  async getPerformanceMetrics(): Promise<ApiResponse> {
    return this.request('/config/analytics/performance');
  }

  async getUserEngagement(): Promise<ApiResponse> {
    return this.request('/config/analytics/engagement');
  }

  // Theme APIs
  async getThemes(): Promise<ApiResponse> {
    return this.request('/config/themes');
  }

  async setUserTheme(themeId: string): Promise<ApiResponse> {
    return this.request('/config/themes/user', {
      method: 'POST',
      body: JSON.stringify({ theme_id: themeId }),
    });
  }

  async getUserTheme(): Promise<ApiResponse> {
    return this.request('/config/themes/user');
  }

  async createCustomTheme(themeData: any): Promise<ApiResponse> {
    return this.request('/config/themes/custom', {
      method: 'POST',
      body: JSON.stringify(themeData),
    });
  }

  // Celebration APIs
  async triggerCelebration(celebrationData: any): Promise<ApiResponse> {
    return this.request('/config/celebrations/trigger', {
      method: 'POST',
      body: JSON.stringify(celebrationData),
    });
  }

  async getCelebrationHistory(): Promise<ApiResponse> {
    return this.request('/config/celebrations/history');
  }

  async getCelebrationStats(): Promise<ApiResponse> {
    return this.request('/config/celebrations/stats');
  }

  async getCelebrationLeaderboard(): Promise<ApiResponse> {
    return this.request('/config/celebrations/leaderboard');
  }

  // Feedback APIs
  async submitFeedback(feedbackData: any): Promise<ApiResponse> {
    return this.request('/config/feedback/submit', {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
  }

  async getFeedbackCategories(): Promise<ApiResponse> {
    return this.request('/config/feedback/categories');
  }

  async getUserFeedback(): Promise<ApiResponse> {
    return this.request('/config/feedback/user');
  }

  async getFeedbackStats(): Promise<ApiResponse> {
    return this.request('/config/feedback/stats');
  }

  async updateFeedbackStatus(feedbackId: string, status: string): Promise<ApiResponse> {
    return this.request(`/config/feedback/${feedbackId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // UI Config APIs
  async getUIConfig(): Promise<ApiResponse> {
    return this.request('/config/ui-config');
  }

  async setUIConfig(configData: any): Promise<ApiResponse> {
    return this.request('/config/ui-config', {
      method: 'POST',
      body: JSON.stringify(configData),
    });
  }

  async getUIConfigByType(type: string): Promise<ApiResponse> {
    return this.request(`/config/ui-config/${type}`);
  }

  async deleteUIConfig(key: string): Promise<ApiResponse> {
    return this.request(`/config/ui-config/${key}`, {
      method: 'DELETE',
    });
  }

  async resetUIConfig(): Promise<ApiResponse> {
    return this.request('/config/ui-config', {
      method: 'DELETE',
    });
  }

  // Admin APIs
  async getSystemHealth(): Promise<ApiResponse> {
    return this.request('/admin/system-health');
  }

  async getActivityLog(): Promise<ApiResponse> {
    return this.request('/admin/activity-log');
  }

  async getUsers(): Promise<ApiResponse> {
    return this.request('/admin/users');
  }

  async getUser(userId: string): Promise<ApiResponse> {
    return this.request(`/admin/users/${userId}`);
  }

  async banUser(userId: string): Promise<ApiResponse> {
    return this.request(`/admin/users/${userId}/ban`, {
      method: 'POST',
    });
  }

  async unbanUser(userId: string): Promise<ApiResponse> {
    return this.request(`/admin/users/${userId}/unban`, {
      method: 'POST',
    });
  }

  async impersonateUser(userId: string): Promise<ApiResponse> {
    return this.request(`/admin/users/${userId}/impersonate`, {
      method: 'POST',
    });
  }

  async updateUser(userId: string, userData: any): Promise<ApiResponse> {
    return this.request(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(userId: string): Promise<ApiResponse> {
    return this.request(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Feature Management APIs
  async getAdminFeatures(): Promise<ApiResponse> {
    return this.request('/admin/features');
  }

  async createFeature(featureData: any): Promise<ApiResponse> {
    return this.request('/admin/features', {
      method: 'POST',
      body: JSON.stringify(featureData),
    });
  }

  async getFeature(featureKey: string): Promise<ApiResponse> {
    return this.request(`/admin/features/${featureKey}`);
  }

  async updateFeature(featureKey: string, featureData: any): Promise<ApiResponse> {
    return this.request(`/admin/features/${featureKey}`, {
      method: 'PUT',
      body: JSON.stringify(featureData),
    });
  }

  async deleteFeature(featureKey: string): Promise<ApiResponse> {
    return this.request(`/admin/features/${featureKey}`, {
      method: 'DELETE',
    });
  }

  async toggleFeatureEnabled(featureKey: string): Promise<ApiResponse> {
    return this.request(`/admin/features/${featureKey}/toggle-enabled`, {
      method: 'POST',
    });
  }

  async toggleFeatureVisibility(featureKey: string): Promise<ApiResponse> {
    return this.request(`/admin/features/${featureKey}/toggle-visibility`, {
      method: 'POST',
    });
  }

  async updateFeatureSettings(featureKey: string, settings: any): Promise<ApiResponse> {
    return this.request(`/admin/features/${featureKey}/settings`, {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }

  // Content Management APIs
  async getAdminContent(): Promise<ApiResponse> {
    return this.request('/admin/content');
  }

  async createContent(contentData: any): Promise<ApiResponse> {
    return this.request('/admin/content', {
      method: 'POST',
      body: JSON.stringify(contentData),
    });
  }

  async getAdminContentByKey(key: string): Promise<ApiResponse> {
    return this.request(`/admin/content/${key}`);
  }

  async updateContent(key: string, contentData: any): Promise<ApiResponse> {
    return this.request(`/admin/content/${key}`, {
      method: 'PUT',
      body: JSON.stringify(contentData),
    });
  }

  async deleteContent(key: string): Promise<ApiResponse> {
    return this.request(`/admin/content/${key}`, {
      method: 'DELETE',
    });
  }

  async toggleContentActive(key: string): Promise<ApiResponse> {
    return this.request(`/admin/content/${key}/toggle-active`, {
      method: 'POST',
    });
  }

  // Settings APIs
  async getAdminSettings(): Promise<ApiResponse> {
    return this.request('/admin/settings');
  }

  async createSetting(settingData: any): Promise<ApiResponse> {
    return this.request('/admin/settings', {
      method: 'POST',
      body: JSON.stringify(settingData),
    });
  }

  async getAdminSetting(key: string): Promise<ApiResponse> {
    return this.request(`/admin/settings/${key}`);
  }

  async updateAdminSetting(key: string, settingData: any): Promise<ApiResponse> {
    return this.request(`/admin/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify(settingData),
    });
  }

  async deleteAdminSetting(key: string): Promise<ApiResponse> {
    return this.request(`/admin/settings/${key}`, {
      method: 'DELETE',
    });
  }

  async updateSettingValue(key: string, value: any): Promise<ApiResponse> {
    return this.request(`/admin/settings/${key}/value`, {
      method: 'POST',
      body: JSON.stringify({ value }),
    });
  }

  async resetSettingToDefault(key: string): Promise<ApiResponse> {
    return this.request(`/admin/settings/${key}/reset`, {
      method: 'POST',
    });
  }

  // Challenge Management APIs
  async processExpiredChallenges(): Promise<ApiResponse> {
    return this.request('/admin/challenges/process-expired', {
      method: 'POST',
    });
  }

  // Premium UI System APIs
  private async configRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${CONFIG_API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Config API request failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        data: null
      };
    }
  }

  // Analytics APIs
  async trackAnalyticsEvent(eventData: {
    event_type: string;
    category: string;
    action: string;
    label?: string;
    value?: number;
    metadata?: any;
  }): Promise<ApiResponse> {
    return this.configRequest('/analytics/track', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async getAnalyticsEvents(): Promise<ApiResponse> {
    return this.configRequest('/analytics/events');
  }

  async getPerformanceMetrics(): Promise<ApiResponse> {
    return this.configRequest('/analytics/performance');
  }

  async getEngagementStats(): Promise<ApiResponse> {
    return this.configRequest('/analytics/engagement');
  }

  // Theme APIs
  async getThemes(): Promise<ApiResponse> {
    return this.configRequest('/themes');
  }

  async setUserTheme(themeData: {
    theme_name: string;
    custom_colors?: any;
    preferences?: any;
  }): Promise<ApiResponse> {
    return this.configRequest('/themes/user', {
      method: 'POST',
      body: JSON.stringify(themeData),
    });
  }

  async getUserTheme(): Promise<ApiResponse> {
    return this.configRequest('/themes/user');
  }

  async createCustomTheme(themeData: {
    name: string;
    display_name: string;
    colors: any;
  }): Promise<ApiResponse> {
    return this.configRequest('/themes/custom', {
      method: 'POST',
      body: JSON.stringify(themeData),
    });
  }

  // Celebration APIs
  async triggerCelebration(celebrationData: {
    celebration_type: string;
    trigger_event: string;
    metadata?: any;
    is_nigerian_theme?: boolean;
  }): Promise<ApiResponse> {
    return this.configRequest('/celebrations/trigger', {
      method: 'POST',
      body: JSON.stringify(celebrationData),
    });
  }

  async getCelebrationHistory(): Promise<ApiResponse> {
    return this.configRequest('/celebrations/history');
  }

  async getCelebrationStats(): Promise<ApiResponse> {
    return this.configRequest('/celebrations/stats');
  }

  async getCelebrationLeaderboard(): Promise<ApiResponse> {
    return this.configRequest('/celebrations/leaderboard');
  }

  // Feedback APIs
  async submitFeedback(feedbackData: {
    type: string;
    category: string;
    message: string;
    rating?: number;
    metadata?: any;
  }): Promise<ApiResponse> {
    return this.configRequest('/feedback/submit', {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
  }

  async getFeedbackCategories(): Promise<ApiResponse> {
    return this.configRequest('/feedback/categories');
  }

  async getUserFeedback(): Promise<ApiResponse> {
    return this.configRequest('/feedback/user');
  }

  async getFeedbackStats(): Promise<ApiResponse> {
    return this.configRequest('/feedback/stats');
  }

  async updateFeedbackStatus(feedbackId: string, status: string): Promise<ApiResponse> {
    return this.configRequest(`/feedback/${feedbackId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // UI Configuration APIs
  async getUIConfig(): Promise<ApiResponse> {
    return this.configRequest('/ui-config');
  }

  async setUIConfig(configData: {
    type: string;
    key: string;
    value: any;
  }): Promise<ApiResponse> {
    return this.configRequest('/ui-config', {
      method: 'POST',
      body: JSON.stringify(configData),
    });
  }

  async getUIConfigByType(type: string): Promise<ApiResponse> {
    return this.configRequest(`/ui-config/${type}`);
  }

  async deleteUIConfigKey(key: string): Promise<ApiResponse> {
    return this.configRequest(`/ui-config/${key}`, {
      method: 'DELETE',
    });
  }

  async resetUIConfig(): Promise<ApiResponse> {
    return this.configRequest('/ui-config', {
      method: 'DELETE',
    });
  }
}

// Create and export a singleton instance
export const apiService = new ApiService(API_BASE_URL);

// Export types for use in components
export type { ApiResponse };
