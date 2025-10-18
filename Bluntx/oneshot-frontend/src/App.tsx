import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
// import { AnimatePresence } from 'framer-motion';
import { isDevelopmentMode } from './services/testAccount';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { FeedbackProvider } from './contexts/FeedbackContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ResponsiveProvider } from './contexts/ResponsiveContext';
import { NavigationProvider } from './contexts/NavigationContext';
import { NavigationPersistenceProvider } from './components/navigation/NavigationPersistence';
import { ChatProvider } from './contexts/ChatContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { NotificationManagementProvider } from './contexts/NotificationManagementContext';
import { AchievementProvider } from './contexts/AchievementContext';
import { PrizeDistributionProvider } from './contexts/PrizeDistributionContext';
import { RankingsProvider } from './contexts/RankingsContext';
import { BreadcrumbProvider } from './contexts/BreadcrumbContext';
import { ConfettiProvider } from './components/ui/PremiumConfettiIntegration';
import { AnalyticsProvider } from './components/ui/PremiumIconAnalytics';
import { ThemeProvider as UIPremiumThemeProvider } from './components/ui/PremiumThemeSwitcher';
import { AccessibilityProvider } from './components/ui/PremiumAccessibility';
import { TranslationProvider } from './contexts/TranslationContext';

// Components
import LandingPage from './components/landing/LandingPage';
import Login from './components/auth/Login';
import Onboarding from './components/auth/Onboarding';
import Signup from './components/auth/Signup';
import TestAccounts from './components/auth/TestAccounts';
import RoleBasedRoute from './components/auth/RoleBasedRoute';
import Dashboard from './components/dashboard/Dashboard';
import EnhancedUserDashboard from './components/dashboard/EnhancedUserDashboard';
import DynamicDashboard from './components/dashboard/DynamicDashboard';
import HypeFeed from './components/feed/HypeFeed';
// Viral Features
import InviteFriendsSystem from './components/viral/InviteFriendsSystem';
import CrewBattles from './components/viral/CrewBattles';
import ShareYourWinPage from './components/viral/ShareYourWinPage';
// Social Features
import CommentSystemPage from './components/social/CommentSystemPage';
import SocialInteractionsPage from './components/social/SocialInteractionsPage';
// Search Features
import GlobalSearchPage from './components/search/GlobalSearchPage';
import SearchBar from './components/search/SearchBar';
import EnhancedAgentDashboard from './components/agent/EnhancedAgentDashboard';
import EnhancedAttendantConsole from './components/attendant/EnhancedAttendantConsole';
import AttendantMatchVerification from './components/attendant/AttendantMatchVerification';
import Challenges from './components/challenges/Challenges';
import Bookings from './components/bookings/Bookings';
import Tournaments from './components/tournaments/Tournaments';
import Crews from './components/crews/Crews';
import AchievementDashboard from './components/crews/AchievementDashboard';
import ChatRoomsList from './components/crews/ChatRoomsList';
import CrewChat from './components/crews/CrewChat';
import CrewCompetitions from './components/crews/CrewCompetitions';
import CrewInvitations from './components/crews/CrewInvitations';
import CrewTournaments from './components/crews/CrewTournaments';
import LiveScore from './components/crews/LiveScore';
import LiveTournamentDashboard from './components/crews/LiveTournamentDashboard';
import PrizeDistributionDashboard from './components/crews/PrizeDistributionDashboard';
import RankingsDashboard from './components/crews/RankingsDashboard';
import TournamentAnalytics from './components/crews/TournamentAnalytics';
import TournamentBooking from './components/crews/TournamentBooking';
import TournamentSpectator from './components/crews/TournamentSpectator';
import ShotLab from './components/shotlab/ShotLab';
import Wallet from './components/wallet/Wallet';
import Profile from './components/profile/Profile';
import Feed from './components/feed/Feed';
import EnhancedFeedSystem from './components/feed/EnhancedFeedSystem';
import AdvancedCommentSystem from './components/feed/AdvancedCommentSystem';
import PostReportingSystem from './components/feed/PostReportingSystem';
import Leaderboard from './components/leaderboard/Leaderboard';
import Support from './components/support/Support';
import Shop from './components/shop/Shop';
import QRBonusScanner from './components/qr/QRBonusScanner';
import ChallengeTemplateManager from './components/challenges/ChallengeTemplateManager';
import ChallengeFeed from './components/challenges/ChallengeFeed';
import ChallengeTemplateSelector from './components/challenges/ChallengeTemplateSelector';
import ChallengeVerificationWorkflow from './components/challenges/ChallengeVerificationWorkflow';
import EnhancedChallengeModal from './components/challenges/EnhancedChallengeModal';
import InsuranceToggle from './components/challenges/InsuranceToggle';
import PostMatchFeedback from './components/challenges/PostMatchFeedback';
import PremiumChallengeCard from './components/challenges/PremiumChallengeCard';
import StakeLimitsValidator from './components/challenges/StakeLimitsValidator';
import TrustRankBadge from './components/challenges/TrustRankBadge';
import AchievementSystem from './components/gamification/AchievementSystem';
import TierProgression from './components/gamification/TierProgression';
import AdvancedTierSystem from './components/gamification/AdvancedTierSystem';
import XPManagement from './components/gamification/XPManagement';
import TournamentBracket from './components/tournaments/TournamentBracket';
import LiveScoring from './components/tournaments/LiveScoring';
import TournamentVoting from './components/tournaments/TournamentVoting';
import AdvancedTournamentManager from './components/tournaments/AdvancedTournamentManager';
import TournamentManagementDashboard from './components/tournaments/TournamentManagementDashboard';
import LiveTournamentStreaming from './components/tournaments/LiveTournamentStreaming';
import TournamentPerformanceAnalytics from './components/tournaments/TournamentPerformanceAnalytics';
import IntelligentTournamentScheduling from './components/tournaments/IntelligentTournamentScheduling';
import PrizeDistributionSystem from './components/tournaments/PrizeDistributionSystem';
import VenueAnalyticsDashboard from './components/venues/VenueAnalyticsDashboard';
import IntelligentBookingOptimization from './components/venues/IntelligentBookingOptimization';
import VenueRevenueManagement from './components/venues/VenueRevenueManagement';
import EquipmentMaintenanceSystem from './components/venues/EquipmentMaintenanceSystem';
import VenueStaffManagement from './components/venues/VenueStaffManagement';
import CustomerInsightsAnalytics from './components/venues/CustomerInsightsAnalytics';
import FriendsManagement from './components/friends/FriendsManagement';
import UserProfile from './components/friends/UserProfile';
import FriendRequests from './components/friends/FriendRequests';
import NearbyPlayers from './components/location/NearbyPlayers';
import VenueDetails from './components/location/VenueDetails';
import PlayerMatching from './components/location/PlayerMatching';
import LocationNotifications from './components/location/LocationNotifications';
import LocationPrivacyManager from './components/location/LocationPrivacyManager';
import LocationHistory from './components/location/LocationHistory';
import FriendlyDuels from './components/duels/FriendlyDuels';
import DuelExecution from './components/duels/DuelExecution';
import DuelResults from './components/duels/DuelResults';
import AdminPanel from './components/admin/AdminPanel';
import AdminDashboard from './components/admin/AdminDashboard';
import CentralAdminPanel from './components/admin/CentralAdminPanel';
import SystemHealthMonitor from './components/admin/SystemHealthMonitor';
import ActivityLogs from './components/admin/ActivityLogs';
import AdvancedChallengeManagement from './components/admin/AdvancedChallengeManagement';
import NotificationManagementDashboard from './components/admin/NotificationManagementDashboard';
import VenueOwnerDashboard from './components/venue-owner/VenueOwnerDashboard';
import VenueManagement from './components/venue-owner/VenueManagement';
import VenueRegistration from './components/venues/VenueRegistration';
import VenueCommissionDashboard from './components/venues/VenueCommissionDashboard';
import AdminCommissionSettings from './components/admin/AdminCommissionSettings';
import AgentNetworkDashboard from './components/agent/AgentNetworkDashboard';
import SubscriptionDashboard from './components/subscription/SubscriptionDashboard';
import InsuranceDashboard from './components/insurance/InsuranceDashboard';
import AdminFeatureControl from './components/admin/AdminFeatureControl';
import HouseLoanDashboard from './components/loans/HouseLoanDashboard';
import DailySpinWheel from './components/spinwheel/DailySpinWheel';
import ShoutoutsDashboard from './components/shoutouts/ShoutoutsDashboard';
import CrewSponsorshipsDashboard from './components/sponsorships/CrewSponsorshipsDashboard';
import PersonasDashboard from './components/personas/PersonasDashboard';
import SkillAnalyticsDashboard from './components/analytics/SkillAnalyticsDashboard';
import ReputationDashboard from './components/reputation/ReputationDashboard';
import AdminReputationManagement from './components/admin/AdminReputationManagement';
import KingsArenaDashboard from './components/tournaments/KingsArenaDashboard';
import VoiceEffectsDashboard from './components/voiceeffects/VoiceEffectsDashboard';
import PaymentGateway from './components/payment/PaymentGateway';
import PaymentProcessor from './components/payment/PaymentProcessor';
import RealTimeManager from './components/realtime/RealTimeManager';
import EnhancedFraudDetectionDashboard from './components/admin/EnhancedFraudDetectionDashboard';
import AgentDashboard from './components/agent/AgentDashboard';
import AttendantConsole from './components/attendant/AttendantConsole';
import AnalyticsDashboard from './components/analytics/AnalyticsDashboard';
import UserBehaviorAnalytics from './components/analytics/UserBehaviorAnalytics';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';
import BackendStatus from './components/common/BackendStatus';
import DynamicContent from './components/common/DynamicContent';
import FeatureGate from './components/common/FeatureGate';
import NotificationBell from './components/common/NotificationBell';
import PremiumLoadingSpinner from './components/common/PremiumLoadingSpinner';
import ProfileModal from './components/common/ProfileModal';
import ResponsiveLayout from './components/common/ResponsiveLayout';
import { ResponsiveWrapper } from './components/common/ResponsiveWrapper';
import PoolIcons from './components/icons/PoolIcons';
import BottomNavigation from './components/navigation/BottomNavigation';
import Header from './components/navigation/Header';
import TopNavigation from './components/navigation/TopNavigation';
import DesktopSidebar from './components/navigation/DesktopSidebar';
import TabletNavigation from './components/navigation/TabletNavigation';
import Breadcrumb from './components/navigation/Breadcrumb';
import ToastContainer from './components/notifications/ToastContainer';
import FeatureShowcase from './components/demo/FeatureShowcase';
import PremiumIconIntegrationGuide from './components/demo/PremiumIconIntegrationGuide';
import PremiumIconShowcase from './components/demo/PremiumIconShowcase';
import PremiumUIDashboard from './components/demo/PremiumUIDashboard';
import PremiumUIShowcase from './components/demo/PremiumUIShowcase';
import ResponsiveTest from './components/test/ResponsiveTest';
import ComponentTest from './components/test/ComponentTest';
import PremiumUIExample from './components/examples/PremiumUIExample';
import ConsoleLayout from './components/console/ConsoleLayout';
import { PageTransition } from './components/ui';
import PremiumNavigationComponents from './components/ui/PremiumNavigationComponents';
import PremiumUIIntegration from './components/ui/PremiumUIIntegration';
import PremiumFeedbackComponents from './components/ui/PremiumFeedbackComponents';
import PremiumGamificationComponents from './components/ui/PremiumGamificationComponents';
import PremiumSocialComponents from './components/ui/PremiumSocialComponents';
import UIEnhancementsDemo from './components/ui/UIEnhancementsDemo';
import PremiumShop from './components/ui/PremiumShop';
import PremiumOnboarding from './components/ui/PremiumOnboarding';
import { AccessibilityPanel } from './components/ui/PremiumAccessibility';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Main Layout Component
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar - Hidden on mobile/tablet */}
      <div className="hidden xl:flex xl:flex-shrink-0">
        <DesktopSidebar />
      </div>
      
      {/* Tablet Navigation - Hidden on mobile/desktop */}
      <div className="hidden md:flex xl:hidden md:flex-shrink-0">
        <TabletNavigation />
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation - Hidden on desktop since sidebar has logo */}
        <div className="xl:hidden">
          <TopNavigation />
        </div>
        
        {/* Breadcrumb Navigation */}
        <Breadcrumb />
        
        {/* Main Content */}
        <main className="flex-1 pb-20 xl:pb-0 md:ml-20 xl:ml-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <PageTransition>
              {children}
            </PageTransition>
          </div>
        </main>
        
        {/* Bottom Navigation - Hidden on tablet/desktop */}
        <div className="md:hidden">
          <BottomNavigation />
        </div>
      </div>
    </div>
  );
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();
  
  return (
    <Router>
      <NavigationProvider>
        <NavigationPersistenceProvider>
          <BreadcrumbProvider>
            <Routes>
        {/* Public Routes */}
        <Route path="/" element={isAuthenticated ? <Navigate to="/hype-feed" replace /> : <LandingPage />} />
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/signup" element={<Signup />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/test-accounts" element={<TestAccounts />} />
        <Route path="/showcase" element={<FeatureShowcase />} />
        <Route path="/premium-ui" element={<PremiumUIShowcase />} />
        <Route path="/demo/icons" element={<PremiumIconShowcase />} />
        <Route path="/demo/icons/guide" element={<PremiumIconIntegrationGuide />} />
        <Route path="/demo/premium-ui" element={<PremiumUIDashboard />} />
        <Route path="/demo/examples" element={<PremiumUIExample />} />
        <Route path="/ui-demo" element={<UIEnhancementsDemo />} />
        <Route path="/premium-shop" element={<PremiumShop />} />
        <Route path="/premium-onboarding" element={<PremiumOnboarding />} />
        <Route path="/console" element={
          <ConsoleLayout 
            title="Console"
            subtitle="System Console"
            icon="🖥️"
            color="#10B981"
            bgColor="#065F46"
          >
            <div className="p-8 text-center">
              <h2 className="text-xl font-bold mb-4">Console Dashboard</h2>
              <p className="text-oneshot-text-muted">System console interface</p>
            </div>
          </ConsoleLayout>
        } />
        <Route path="/responsive-test" element={<ResponsiveTest />} />
        <Route path="/component-test" element={<ComponentTest />} />
        
        {/* Legacy routes for backward compatibility */}
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />
        <Route path="/signup" element={<Navigate to="/auth/signup" replace />} />
        
        {/* Protected Routes with Bottom Navigation */}
        <Route path="/hype-feed" element={
          <ProtectedRoute>
            <MainLayout>
              <HypeFeed />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Viral Features Routes */}
        <Route path="/invite-friends" element={
          <ProtectedRoute>
            <MainLayout>
              <InviteFriendsSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crew-battles" element={
          <ProtectedRoute>
            <MainLayout>
              <CrewBattles />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/share-win" element={
          <ProtectedRoute>
            <MainLayout>
              <ShareYourWinPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Social Features Routes */}
        <Route path="/comments" element={
          <ProtectedRoute>
            <MainLayout>
              <CommentSystemPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/social-interactions" element={
          <ProtectedRoute>
            <MainLayout>
              <SocialInteractionsPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Search Features Routes */}
        <Route path="/search" element={
          <ProtectedRoute>
            <MainLayout>
              <GlobalSearchPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/search-bar" element={
          <ProtectedRoute>
            <MainLayout>
              <SearchBar />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/enhanced-dashboard" element={
          <ProtectedRoute>
            <MainLayout>
              <EnhancedUserDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/dynamic-dashboard" element={
          <ProtectedRoute>
            <MainLayout>
              <DynamicDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/backend-status" element={
          <ProtectedRoute>
            <MainLayout>
              <BackendStatus />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/notifications" element={
          <ProtectedRoute>
            <MainLayout>
              <NotificationBell />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/challenges" element={
          <ProtectedRoute>
            <MainLayout>
              <Challenges />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/challenges/feed" element={
          <ProtectedRoute>
            <MainLayout>
              <ChallengeFeed />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        
        <Route path="/bookings" element={
          <ProtectedRoute>
            <MainLayout>
              <Bookings />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments" element={
          <ProtectedRoute>
            <MainLayout>
              <Tournaments />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/advanced" element={
          <ProtectedRoute>
            <MainLayout>
              <AdvancedTournamentManager />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/manage" element={
          <ProtectedRoute>
            <MainLayout>
              <TournamentManagementDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/streaming" element={
          <ProtectedRoute>
            <MainLayout>
              <LiveTournamentStreaming />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/analytics" element={
          <ProtectedRoute>
            <MainLayout>
              <TournamentPerformanceAnalytics />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/scheduling" element={
          <ProtectedRoute>
            <MainLayout>
              <IntelligentTournamentScheduling />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/prizes" element={
          <ProtectedRoute>
            <MainLayout>
              <PrizeDistributionSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/analytics" element={
          <ProtectedRoute>
            <MainLayout>
              <VenueAnalyticsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Analytics Routes */}
        <Route path="/analytics" element={
          <ProtectedRoute>
            <MainLayout>
              <AnalyticsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/analytics/user-behavior" element={
          <ProtectedRoute>
            <MainLayout>
              <UserBehaviorAnalytics />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/optimization" element={
          <ProtectedRoute>
            <MainLayout>
              <IntelligentBookingOptimization />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/revenue" element={
          <ProtectedRoute>
            <MainLayout>
              <VenueRevenueManagement />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/equipment" element={
          <ProtectedRoute>
            <MainLayout>
              <EquipmentMaintenanceSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/staff" element={
          <ProtectedRoute>
            <MainLayout>
              <VenueStaffManagement />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/customers" element={
          <ProtectedRoute>
            <MainLayout>
              <CustomerInsightsAnalytics />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews" element={
          <ProtectedRoute>
            <MainLayout>
              <Crews />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/achievements" element={
          <ProtectedRoute>
            <MainLayout>
              <AchievementDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/chat" element={
          <ProtectedRoute>
            <MainLayout>
              <ChatRoomsList />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/competitions" element={
          <ProtectedRoute>
            <MainLayout>
              <CrewCompetitions />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/invitations" element={
          <ProtectedRoute>
            <MainLayout>
              <CrewInvitations />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/tournaments" element={
          <ProtectedRoute>
            <MainLayout>
              <CrewTournaments />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/prizes" element={
          <ProtectedRoute>
            <MainLayout>
              <PrizeDistributionDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crews/rankings" element={
          <ProtectedRoute>
            <MainLayout>
              <RankingsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/shotlab" element={
          <ProtectedRoute>
            <MainLayout>
              <ShotLab />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/wallet" element={
          <ProtectedRoute>
            <MainLayout>
              <Wallet />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/profile" element={
          <ProtectedRoute>
            <MainLayout>
              <Profile />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/feed" element={
          <ProtectedRoute>
            <MainLayout>
              <Feed />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/enhanced-feed" element={
          <ProtectedRoute>
            <MainLayout>
              <EnhancedFeedSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/feed/comments/:postId" element={
          <ProtectedRoute>
            <MainLayout>
              <AdvancedCommentSystem postId={window.location.pathname.split('/').pop() || ''} />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/feed/reports" element={
          <ProtectedRoute>
            <MainLayout>
              <PostReportingSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/leaderboard" element={
          <ProtectedRoute>
            <MainLayout>
              <Leaderboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/support" element={
          <ProtectedRoute>
            <MainLayout>
              <Support />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/shop" element={
          <ProtectedRoute>
            <MainLayout>
              <Shop />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/qr-scanner" element={
          <ProtectedRoute>
            <MainLayout>
              <QRBonusScanner />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/challenge-templates" element={
          <ProtectedRoute>
            <MainLayout>
              <ChallengeTemplateManager />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/achievements" element={
          <ProtectedRoute>
            <MainLayout>
              <AchievementSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tier-progression" element={
          <ProtectedRoute>
            <MainLayout>
              <TierProgression />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tier-system" element={
          <ProtectedRoute>
            <MainLayout>
              <AdvancedTierSystem />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/xp-management" element={
          <ProtectedRoute>
            <MainLayout>
              <XPManagement />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/:tournamentId/bracket" element={
          <ProtectedRoute>
            <MainLayout>
              <TournamentBracket tournamentId="current" />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/:tournamentId/live" element={
          <ProtectedRoute>
            <MainLayout>
              <LiveScoring tournamentId="current" />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/tournaments/:tournamentId/voting" element={
          <ProtectedRoute>
            <MainLayout>
              <TournamentVoting tournamentId="current" />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/nearby" element={
          <ProtectedRoute>
            <MainLayout>
              <NearbyPlayers />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/venues/:venueId" element={
          <ProtectedRoute>
            <VenueDetails venueId="current" />
          </ProtectedRoute>
        } />
        
        <Route path="/player-matching" element={
          <ProtectedRoute>
            <MainLayout>
              <PlayerMatching />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/location-notifications" element={
          <ProtectedRoute>
            <MainLayout>
              <LocationNotifications />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/location-privacy" element={
          <ProtectedRoute>
            <MainLayout>
              <LocationPrivacyManager />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/location-history" element={
          <ProtectedRoute>
            <MainLayout>
              <LocationHistory />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/duels" element={
          <ProtectedRoute>
            <MainLayout>
              <FriendlyDuels />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/duels/:duelId/play" element={
          <ProtectedRoute>
            <DuelExecution duelId="current" onComplete={() => {}} onCancel={() => {}} />
          </ProtectedRoute>
        } />
        
        <Route path="/duels/:duelId/results" element={
          <ProtectedRoute>
            <DuelResults duelResult={{} as any} onClose={() => {}} onPlayAgain={() => {}} />
          </ProtectedRoute>
        } />
        
        <Route path="/friends" element={
          <ProtectedRoute>
            <MainLayout>
              <FriendsManagement />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/friends/requests" element={
          <ProtectedRoute>
            <MainLayout>
              <FriendRequests />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/users/:userId/profile" element={
          <ProtectedRoute>
            <UserProfile userId="current" />
          </ProtectedRoute>
        } />
        
        <Route path="/subscription" element={
          <ProtectedRoute>
            <MainLayout>
              <SubscriptionDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/insurance" element={
          <ProtectedRoute>
            <MainLayout>
              <InsuranceDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/loans" element={
          <ProtectedRoute>
            <MainLayout>
              <HouseLoanDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/spin-wheel" element={
          <ProtectedRoute>
            <MainLayout>
              <DailySpinWheel />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/shoutouts" element={
          <ProtectedRoute>
            <MainLayout>
              <ShoutoutsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/crew-sponsorships" element={
          <ProtectedRoute>
            <MainLayout>
              <CrewSponsorshipsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/personas" element={
          <ProtectedRoute>
            <MainLayout>
              <PersonasDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/skill-analytics" element={
          <ProtectedRoute>
            <MainLayout>
              <SkillAnalyticsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/reputation" element={
          <ProtectedRoute>
            <MainLayout>
              <ReputationDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/kings-arena" element={
          <ProtectedRoute>
            <MainLayout>
              <KingsArenaDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/voice-effects" element={
          <ProtectedRoute>
            <MainLayout>
              <VoiceEffectsDashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Central Admin Route (No Bottom Navigation) */}
        <Route path="/admin" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <CentralAdminPanel />
            </div>
          </RoleBasedRoute>
        } />
        
        {/* Legacy Admin Routes (for backward compatibility) */}
        <Route path="/admin-legacy" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AdminPanel />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin-dashboard" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AdminDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/fraud-detection" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <EnhancedFraudDetectionDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/system-health" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <SystemHealthMonitor />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/activity-logs" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <ActivityLogs />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/challenge-management" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AdvancedChallengeManagement />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/notifications" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <NotificationManagementDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/commission-settings" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AdminCommissionSettings />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/feature-control" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AdminFeatureControl />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/admin/reputation-management" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AdminReputationManagement />
            </div>
          </RoleBasedRoute>
        } />
        
        {/* Agent Routes (No Bottom Navigation) */}
        <Route path="/agent" element={
          <RoleBasedRoute allowedRoles={['agent', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AgentDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/enhanced-agent" element={
          <RoleBasedRoute allowedRoles={['agent', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <EnhancedAgentDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/agent/network" element={
          <RoleBasedRoute allowedRoles={['agent', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AgentNetworkDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        {/* Attendant Routes (No Bottom Navigation) */}
        <Route path="/attendant" element={
          <RoleBasedRoute allowedRoles={['attendant', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <AttendantConsole />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/enhanced-attendant" element={
          <RoleBasedRoute allowedRoles={['attendant', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <EnhancedAttendantConsole />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/attendant/verify" element={
          <RoleBasedRoute allowedRoles={['attendant', 'admin']}>
            <div className="min-h-screen">
              <AttendantMatchVerification />
            </div>
          </RoleBasedRoute>
        } />
        
        {/* Venue Registration Route (Public) */}
        <Route path="/venue-registration" element={
          <div className="min-h-screen">
            <VenueRegistration />
          </div>
        } />
        
        {/* Venue Owner Routes (No Bottom Navigation) */}
        <Route path="/venue-owner" element={
          <RoleBasedRoute allowedRoles={['venue_owner', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <VenueOwnerDashboard />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/venue-owner/management" element={
          <RoleBasedRoute allowedRoles={['venue_owner', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <VenueManagement />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/venue-owner/commission" element={
          <RoleBasedRoute allowedRoles={['venue_owner', 'admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <VenueCommissionDashboard venueId="current" />
            </div>
          </RoleBasedRoute>
        } />
        
        {/* Payment Routes */}
        <Route path="/admin/payment-gateway" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <PaymentGateway />
            </div>
          </RoleBasedRoute>
        } />
        
        <Route path="/payment/process" element={
          <ProtectedRoute>
            <MainLayout>
              <PaymentProcessor 
                amount={0}
                description=""
                onSuccess={() => {}}
                onError={() => {}}
                onCancel={() => {}}
              />
            </MainLayout>
          </ProtectedRoute>
        } />
        
        {/* Real-time Features Route */}
        <Route path="/admin/realtime" element={
          <RoleBasedRoute allowedRoles={['admin']}>
            <div className="min-h-screen flex flex-col">
              <Breadcrumb />
              <RealTimeManager />
            </div>
          </RoleBasedRoute>
        } />
        
        {/* Default redirect for authenticated users */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BreadcrumbProvider>
        </NavigationPersistenceProvider>
      </NavigationProvider>
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ResponsiveProvider>
          <TranslationProvider>
            <ThemeProvider>
              <AuthProvider>
              <NotificationProvider>
                <NotificationManagementProvider>
                  <AchievementProvider>
                    <PrizeDistributionProvider>
                      <RankingsProvider>
                        <ChatProvider>
                          <FeedbackProvider>
                            <ConfettiProvider>
                              <AnalyticsProvider>
                                <UIPremiumThemeProvider>
                                  <AccessibilityProvider>
                                    <div className="min-h-screen bg-oneshot-bg text-oneshot-text font-body">
                                      <AppRoutes />
                                      <ToastContainer position="top-right" />
                                      <AccessibilityPanel />
                                    </div>
                                  </AccessibilityProvider>
                                </UIPremiumThemeProvider>
                              </AnalyticsProvider>
                            </ConfettiProvider>
                          </FeedbackProvider>
                        </ChatProvider>
                      </RankingsProvider>
                    </PrizeDistributionProvider>
                  </AchievementProvider>
                </NotificationManagementProvider>
              </NotificationProvider>
              </AuthProvider>
            </ThemeProvider>
          </TranslationProvider>
        </ResponsiveProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;