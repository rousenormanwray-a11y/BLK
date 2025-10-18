# ONESHOT Services Documentation

## Overview

This directory contains all the core business logic services for the ONESHOT application. These services handle complex calculations, business rules, and data processing that power the entire application.

## Services Architecture

### Core Services

#### 1. **RankingService** (`rankingService.ts`)
Handles all ranking logic, tier calculations, and challenge eligibility.

**Key Features:**
- Player tier management (Bronze, Silver, Gold, Platinum, Diamond)
- Challenge eligibility rules (Top 10, Gold membership requirements)
- XP and level calculations
- ELO-based ranking system
- Seasonal reset logic

**Main Methods:**
- `getPlayerTier(rank)` - Get tier based on rank
- `checkChallengeEligibility(challenger, opponent)` - Check if challenge is allowed
- `calculateMatchXP(winner, loser, stake)` - Calculate XP rewards
- `calculateNewRank(winner, loser)` - Update player ranks

#### 2. **WalletService** (`walletService.ts`)
Manages all wallet operations, payment calculations, and transaction logic.

**Key Features:**
- Double-entry accounting system
- Payment provider integration (Paystack, Flutterwave, Monnify)
- Escrow management for challenges
- Fraud detection and anomaly scoring
- Transaction limits and validation

**Main Methods:**
- `calculatePaymentFees(amount, provider)` - Calculate payment fees
- `calculateChallengeEscrow(stake, participants, insurance)` - Calculate escrow amounts
- `calculateAnomalyScore(transaction, userHistory)` - Detect suspicious transactions
- `calculateTransactionLimits(userLevel, isGoldMember, accountAge)` - Get spending limits

#### 3. **ChallengeService** (`challengeService.ts`)
Handles all challenge logic, escrow management, and dispute resolution.

**Key Features:**
- PvP and crew challenge creation
- Challenge lifecycle management (pending, accepted, completed, disputed)
- Counter-offer system
- Dispute resolution workflow
- Escrow fund management

**Main Methods:**
- `createChallenge(challengerId, opponentId, stake, type)` - Create new challenge
- `acceptChallenge(challengeId, acceptorId)` - Accept a challenge
- `createCounterOffer(challengeId, countererId, newStake, message)` - Make counter offer
- `createDispute(challengeId, reporterId, reason, description)` - Create dispute

#### 4. **TournamentService** (`tournamentService.ts`)
Manages tournaments, bracket generation, and match management.

**Key Features:**
- Multiple tournament types (single elimination, double elimination, round robin, Swiss)
- Automatic bracket generation
- Match scheduling and management
- Prize pool calculations
- Participant requirements and validation

**Main Methods:**
- `createTournament(name, description, type, entryFee, maxParticipants)` - Create tournament
- `registerParticipant(tournamentId, userId, userData)` - Register for tournament
- `generateBracket(tournamentId)` - Generate tournament bracket
- `submitMatchResult(matchId, result, submitterId)` - Submit match results

#### 5. **GamificationService** (`gamificationService.ts`)
Handles XP calculations, achievements, quests, and rewards.

**Key Features:**
- XP and level progression system
- Achievement and badge system
- Daily and weekly quests
- Season pass management
- Loot box system
- Streak bonuses and multipliers

**Main Methods:**
- `awardXP(userId, action, metadata)` - Award XP for actions
- `calculateLevelFromXP(totalXP)` - Calculate level from XP
- `generateDailyQuests(userId)` - Generate daily quests
- `openLootBox(userId, lootBoxId)` - Open loot box

#### 6. **BookingService** (`bookingService.ts`)
Manages table bookings, availability, and venue operations.

**Key Features:**
- Real-time availability checking
- Surge pricing calculations
- Booking validation and conflict detection
- QR code generation for check-ins
- Waitlist management
- Venue discovery and location services

**Main Methods:**
- `getAvailableSlots(venueId, date, duration)` - Get available time slots
- `createBooking(userId, venueId, tableId, date, startTime, duration)` - Create booking
- `cancelBooking(bookingId, userId, reason)` - Cancel booking
- `checkIn(bookingId, qrCode)` - Check in to booking

#### 7. **NotificationService** (`notificationService.ts`)
Handles all notifications, real-time updates, and communication.

**Key Features:**
- Multi-channel notifications (push, email, SMS)
- Notification preferences management
- Real-time event broadcasting
- Template-based messaging
- Delivery tracking and retry logic

**Main Methods:**
- `sendNotification(userId, type, title, message, options)` - Send notification
- `sendChallengeNotification(challengerId, opponentId, challengeId, type)` - Send challenge notification
- `sendTournamentNotification(userId, tournamentId, type)` - Send tournament notification
- `getNotificationPreferences(userId)` - Get user preferences

#### 8. **ServiceManager** (`serviceManager.ts`)
Centralized service management and business logic orchestration.

**Key Features:**
- Service health monitoring
- Business event processing
- Cross-service workflow orchestration
- Error handling and retry logic
- Performance monitoring

**Main Methods:**
- `processChallengeFlow(challengerId, opponentId, stake, type)` - Complete challenge flow
- `processBookingFlow(userId, venueId, tableId, date, startTime, duration)` - Complete booking flow
- `processWalletTransaction(userId, type, amount, metadata)` - Process wallet transaction
- `getSystemHealth()` - Get overall system health

## Business Logic Flows

### Challenge Flow
1. **Eligibility Check** - Verify challenger can challenge opponent
2. **Challenge Creation** - Create challenge with stake and terms
3. **Escrow Locking** - Lock funds from both participants
4. **Notification** - Notify opponent of challenge
5. **Response Handling** - Accept, decline, or counter-offer
6. **Match Execution** - Start and complete match
7. **Result Processing** - Update ranks, award XP, release escrow
8. **Dispute Handling** - Handle any disputes that arise

### Booking Flow
1. **Availability Check** - Check venue and table availability
2. **Price Calculation** - Calculate base price, surge pricing, and upsells
3. **Payment Processing** - Process payment through wallet
4. **Booking Creation** - Create confirmed booking
5. **QR Generation** - Generate QR code for check-in
6. **Notification** - Send confirmation and reminder notifications
7. **Check-in/Check-out** - Handle venue check-in and check-out

### Tournament Flow
1. **Tournament Creation** - Create tournament with rules and prizes
2. **Registration** - Allow participants to register
3. **Bracket Generation** - Generate tournament bracket
4. **Match Scheduling** - Schedule matches and notify participants
5. **Match Execution** - Execute matches and collect results
6. **Prize Distribution** - Calculate and distribute prizes
7. **Ranking Updates** - Update player rankings based on results

## Data Models

### Core Entities
- **Player** - User profile with rank, tier, XP, and stats
- **Challenge** - PvP or crew challenge with stake and terms
- **Tournament** - Tournament with participants, bracket, and prizes
- **Booking** - Table booking with time, venue, and payment
- **Transaction** - Wallet transaction with amount and metadata
- **Notification** - User notification with type and content

### Relationships
- Players can create multiple challenges
- Tournaments have multiple participants and matches
- Bookings belong to venues and users
- Transactions are linked to wallets and users
- Notifications are sent to users based on events

## Error Handling

### Error Types
- **ValidationError** - Invalid input data
- **NotFoundError** - Resource not found
- **UnauthorizedError** - Insufficient permissions
- **InsufficientFundsError** - Not enough funds
- **ConflictError** - Resource conflict

### Error Response Format
```typescript
{
  success: false,
  error: {
    message: string,
    code: string,
    details?: any
  },
  metadata: {
    timestamp: Date,
    requestId: string,
    processingTime: number
  }
}
```

## Configuration

### Service Constants
```typescript
SERVICE_CONSTANTS = {
  MAX_LEVEL: 100,
  XP_PER_LEVEL_BASE: 1000,
  CHALLENGE_EXPIRY_HOURS: 24,
  DEFAULT_BOOKING_DURATION: 60,
  PLATFORM_FEE_PERCENTAGE: 0.1,
  // ... more constants
}
```

### Service Configuration
```typescript
ServiceManagerConfig = {
  enableNotifications: boolean,
  enableRealTimeUpdates: boolean,
  enableAnalytics: boolean,
  enableCaching: boolean,
  cacheTimeout: number
}
```

## Usage Examples

### Basic Service Usage
```typescript
import { RankingService, WalletService, ServiceManager } from './services';

// Get service instances
const rankingService = RankingService.getInstance();
const walletService = WalletService.getInstance();
const serviceManager = ServiceManager.getInstance();

// Check challenge eligibility
const eligibility = rankingService.checkChallengeEligibility(challenger, opponent);

// Calculate payment fees
const fees = walletService.calculatePaymentFees(amount, 'paystack');

// Process complete challenge flow
const result = await serviceManager.processChallengeFlow(
  challengerId,
  opponentId,
  stake,
  'pvp'
);
```

### Error Handling
```typescript
import { ServiceHelpers, ValidationError } from './services';

try {
  // Validate required fields
  ServiceHelpers.validateRequired(data, ['userId', 'amount']);
  
  // Process transaction
  const result = await walletService.processTransaction(data);
  
  return ServiceHelpers.createSuccessResponse(result);
} catch (error) {
  if (error instanceof ValidationError) {
    return ServiceHelpers.createErrorResponse(error);
  }
  throw error;
}
```

## Testing

### Unit Tests
Each service should have comprehensive unit tests covering:
- Happy path scenarios
- Error conditions
- Edge cases
- Boundary conditions

### Integration Tests
Test service interactions and workflows:
- Challenge flow end-to-end
- Booking flow end-to-end
- Tournament flow end-to-end
- Cross-service dependencies

### Mock Data
Use mock data for testing:
- Mock user profiles
- Mock transaction history
- Mock venue and table data
- Mock notification preferences

## Performance Considerations

### Caching
- Cache frequently accessed data
- Implement cache invalidation strategies
- Use appropriate cache timeouts

### Database Optimization
- Index frequently queried fields
- Optimize complex queries
- Use connection pooling

### Real-time Updates
- Use WebSocket connections for real-time events
- Implement event queuing for high-volume scenarios
- Batch notifications when possible

## Security

### Input Validation
- Sanitize all user inputs
- Validate data types and ranges
- Check for SQL injection and XSS

### Authentication
- Verify user permissions for all operations
- Implement rate limiting
- Log all sensitive operations

### Data Protection
- Encrypt sensitive data
- Implement audit trails
- Follow data retention policies

## Monitoring

### Health Checks
- Monitor service availability
- Track response times
- Alert on service degradation

### Metrics
- Track business metrics (challenges, bookings, transactions)
- Monitor error rates
- Measure user engagement

### Logging
- Log all business events
- Include correlation IDs
- Implement structured logging

## Future Enhancements

### Planned Features
- Machine learning for fraud detection
- Advanced analytics and reporting
- Multi-currency support
- International expansion

### Scalability
- Microservices architecture
- Event-driven architecture
- Horizontal scaling
- Load balancing

## Contributing

### Code Standards
- Follow TypeScript best practices
- Use consistent naming conventions
- Add comprehensive documentation
- Include unit tests

### Pull Request Process
1. Create feature branch
2. Implement changes with tests
3. Update documentation
4. Submit pull request
5. Code review and approval
6. Merge to main branch

## Support

For questions or issues with the services:
1. Check the documentation
2. Review existing issues
3. Create new issue with details
4. Contact the development team

---

*This documentation is maintained by the ONESHOT development team. Last updated: January 2024*
