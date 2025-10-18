# ONESHOT - Crews Feature Product Specifications

## Overview
The Crews feature enables users to form groups, create competitions, invite members, and manage crew activities within the ONESHOT pool/billiards platform.

## Core Features

### 1. Crew Management
- **Crew Creation**: Users can create new crews with custom names, descriptions, and member limits
- **Crew Discovery**: Browse and discover public crews to join
- **Crew Membership**: Join/leave crews with proper role management (Owner, Admin, Member)
- **Crew Settings**: Configure crew privacy, member limits, and other settings

### 2. Crew Invitations System
- **Invite by Email/Phone**: Send invitations to potential members via email or phone number
- **Invitation Management**: Track pending, accepted, declined, and expired invitations
- **Token-based Security**: Secure invitation links with expiration dates
- **Notification System**: Email/SMS notifications for invitations (framework ready)

### 3. Crew Competitions
- **Competition Creation**: Create various types of pool competitions (8-ball, 9-ball, 10-ball, Snooker, Carom)
- **Competition Formats**: Support for Single Elimination, Double Elimination, Round Robin, and Swiss formats
- **Voting System**: Crew members can upvote/downvote proposed competitions
- **Competition Status**: Draft → Voting → Confirmed → Ongoing → Completed/Cancelled workflow

### 4. Crew Tournaments (Crew Wars/Trybe Wars)
- **Tournament Creation**: Create crew wars, trybe wars, and multi-crew tournaments
- **Democratic Voting**: Crew members vote on proposed dates and venues
- **Weighted Voting System**: Crew leaders and admins have higher voting power
- **Venue & Date Selection**: Multiple proposed options with democratic selection
- **Tournament Management**: Venue attendants and admins can manage tournaments
- **Crew Registration**: Crews can register for tournaments with entry fees
- **Tournament Types**: Crew War, Trybe War, Crew vs Crew, Multi-Crew tournaments
- **Game Types**: 8-ball, 9-ball, 10-ball, Snooker, Carom, Mixed
- **Tournament Formats**: Single Elimination, Double Elimination, Round Robin, Swiss
- **Tournament Brackets**: Visual bracket management with match scheduling and results
- **Match Management**: Schedule matches, submit results, and track tournament progress
- **Venue Booking Integration**: Automatic venue and table booking for tournaments
- **Tournament Status Workflow**: Draft → Voting → Confirmed → Ongoing → Completed/Cancelled

### 5. Tournament Bracket Management
- **Visual Bracket Display**: Interactive tournament bracket visualization
- **Match Scheduling**: Schedule individual matches with date, time, venue, and table
- **Result Submission**: Submit match results with automatic winner advancement
- **Tournament Progress Tracking**: Real-time tournament progress and standings
- **Match Status Management**: Pending → Ongoing → Completed workflow
- **Automatic Bracket Generation**: Generate brackets based on tournament format and participants

### 6. Tournament Venue Booking Integration
- **Automatic Venue Booking**: Book venues and tables directly from tournament management
- **Availability Checking**: Real-time availability checking for venues and tables
- **Booking Confirmation**: Automated booking confirmations and payment processing
- **Booking Management**: View, modify, and cancel tournament bookings
- **Cost Calculation**: Automatic cost calculation based on venue rates and duration
- **Conflict Prevention**: Prevent double-booking of venues/tables across tournaments

## Technical Implementation

### Database Schema

#### Core Tables
- `crews`: Main crew information
- `crew_members`: Crew membership with roles
- `crew_invitations`: Invitation management
- `crew_competitions`: Competition details
- `crew_competition_votes`: Competition voting system
- `crew_competition_bookings`: Competition venue bookings
- `crew_tournaments`: Tournament details with voting system
- `crew_tournament_votes`: Tournament date/venue voting
- `crew_tournament_participants`: Crew tournament registrations
- `tournament_matches`: Individual tournament matches and results
- `tournament_bookings`: Venue and table bookings for tournaments

#### Key Relationships
- Crew → Members (One-to-Many)
- Crew → Invitations (One-to-Many)
- Crew → Competitions (One-to-Many)
- Crew → Tournaments (One-to-Many, as organizer)
- Crew → Tournament Participations (One-to-Many)
- Competition → Votes (One-to-Many)
- Competition → Bookings (One-to-Many)
- Tournament → Votes (One-to-Many)
- Tournament → Participants (One-to-Many)
- Tournament → Matches (One-to-Many)
- Tournament → Bookings (One-to-Many)
- Tournament → Venue Attendant (Many-to-One)
- Tournament → Admin (Many-to-One)
- Match → Tournament (Many-to-One)
- Match → Crew1 (Many-to-One)
- Match → Crew2 (Many-to-One)
- Match → Winner (Many-to-One)

### API Endpoints

#### Crew Management
- `GET /api/crews` - List all crews
- `POST /api/crews` - Create new crew
- `GET /api/crews/my` - Get user's crews
- `GET /api/crews/{id}` - Get crew details
- `POST /api/crews/{id}/join` - Join crew
- `POST /api/crews/{id}/leave` - Leave crew

#### Invitations
- `POST /api/crew-invitations/send` - Send invitation
- `GET /api/crew-invitations/pending` - Get pending invitations
- `POST /api/crew-invitations/accept/{token}` - Accept invitation
- `POST /api/crew-invitations/decline/{token}` - Decline invitation

#### Competitions
- `GET /api/crew-competitions` - List competitions
- `POST /api/crew-competitions` - Create competition
- `GET /api/crew-competitions/{id}` - Get competition details
- `POST /api/crew-competitions/{id}/vote` - Vote on competition
- `POST /api/crew-competitions/{id}/book-venue` - Book venue

#### Tournaments
- `GET /api/crew-tournaments` - List tournaments
- `POST /api/crew-tournaments` - Create tournament
- `GET /api/crew-tournaments/{id}` - Get tournament details
- `POST /api/crew-tournaments/{id}/vote` - Vote on date/venue
- `POST /api/crew-tournaments/{id}/register` - Register crew
- `GET /api/crew-tournaments/{id}/participants` - Get participants
- `GET /api/crew-tournaments/{id}/matches` - Get tournament matches
- `POST /api/crew-tournaments/{id}/create-bracket` - Generate tournament bracket
- `POST /api/tournament-matches/{id}/schedule` - Schedule match
- `POST /api/tournament-matches/{id}/result` - Submit match result
- `GET /api/tournament-matches/{id}` - Get match details
- `GET /api/tournament-availability` - Get venue availability
- `POST /api/tournament-bookings` - Book tournament venue
- `POST /api/tournament-bookings/{id}/cancel` - Cancel tournament booking
- `GET /api/tournament-bookings` - Get tournament bookings

### Frontend Components

#### Main Components
- `Crews.tsx` - Main crews dashboard with tabbed interface
- `CrewCompetitions.tsx` - Competition management interface
- `CrewTournaments.tsx` - Tournament management interface
- `CrewInvitations.tsx` - Invitation management interface
- `TournamentBracket.tsx` - Tournament bracket management and match scheduling
- `TournamentBooking.tsx` - Tournament venue booking integration
- `LiveScore.tsx` - Real-time score tracking and match management
- `LiveTournamentDashboard.tsx` - Live tournament overview and match tracking
- `TournamentSpectator.tsx` - Spectator mode for non-participants
- `TournamentAnalytics.tsx` - Comprehensive tournament analytics dashboard
- `NotificationBell.tsx` - Real-time notification system
- `NotificationContext.tsx` - Notification state management

#### Key Features
- **Tabbed Interface**: My Crews, Discover, Create, Invitations, Competitions, Tournaments, Bracket, Booking, Live, Spectate, Analytics
- **Crew Selection**: Click to select crew for management actions
- **Real-time Updates**: React Query for data synchronization with live updates
- **Error Handling**: Comprehensive error states and user feedback
- **Responsive Design**: Mobile-first responsive layout
- **Voting Interface**: Interactive voting system for tournaments
- **Tournament Management**: Venue attendant and admin management tools
- **Bracket Visualization**: Interactive tournament bracket display with match management
- **Match Scheduling**: Schedule individual matches with venue and table selection
- **Result Submission**: Submit match results with automatic bracket advancement
- **Venue Booking**: Integrated venue and table booking for tournaments
- **Availability Checking**: Real-time venue and table availability
- **Live Score Tracking**: Real-time score updates with 2-second refresh intervals
- **Match Management**: Start, pause, stop, and end match functionality
- **Real-time Notifications**: Browser notifications with priority levels
- **Spectator Mode**: Live tournament viewing for non-participants
- **Tournament Analytics**: Comprehensive performance metrics and statistics
- **Notification System**: Real-time alerts for tournament events

## User Workflows

### 1. Creating a Crew
1. User navigates to Crews → Create tab
2. Fills in crew name, description, and member limit
3. System creates crew with user as owner
4. User can immediately start inviting members

### 2. Inviting Members
1. User selects a crew from My Crews
2. Clicks "Invite Members" button
3. Navigates to Invitations tab
4. Enters email or phone number
5. System sends invitation with secure token
6. Invitee receives notification and can accept/decline

### 3. Creating Competitions
1. User selects a crew from My Crews
2. Clicks "Competitions" button
3. Navigates to Competitions tab → Create
4. Fills in competition details (type, format, dates, etc.)
5. Competition starts in "Voting" status
6. Crew members can vote to approve the competition

### 4. Voting on Competitions
1. Crew members see competitions in "Voting" status
2. Can upvote or downvote proposed competitions
3. Competition moves to "Confirmed" status based on votes
4. Confirmed competitions can be booked at venues

### 5. Booking Venues
1. User with admin/owner role selects confirmed competition
2. Clicks "Book Venue" button
3. Selects venue, table, date, and time
4. System checks for conflicts and processes booking
5. Competition status updates to "Confirmed" with venue details

### 6. Creating Tournaments (Crew Wars)
1. User navigates to Crews → Tournaments tab
2. Selects organizing crew from My Crews
3. Clicks "Create Tournament" button
4. Fills in tournament details (type, format, game type, entry fee)
5. Proposes multiple dates and venues for voting
6. Sets voting deadline and registration deadline
7. Tournament starts in "Voting" status

### 7. Voting on Tournament Details
1. Crew members see tournaments in "Voting" status
2. Can vote on preferred dates and venues from proposed options
3. Vote weight is based on crew role (leaders have more influence)
4. Real-time voting results are displayed
5. After voting deadline, tournament moves to "Confirmed" status

### 8. Registering for Tournaments
1. Crew owners/admins can register their crew for tournaments
2. System checks crew eligibility and available slots
3. Entry fee is tracked and payment status is managed
4. Registered crews appear in tournament participants list

### 9. Tournament Management
1. Venue attendants and admins can manage assigned tournaments
2. Can view voting results and participant lists
3. Can finalize voting and confirm tournament details
4. Can track tournament progress and manage status

### 10. Tournament Bracket Management
1. Tournament organizer generates bracket after registration closes
2. System automatically creates matches based on tournament format
3. Organizer can schedule individual matches with date, time, venue, and table
4. Match results are submitted by authorized users (venue attendants, admins)
5. System automatically advances winners to next round
6. Tournament progress is tracked in real-time with visual bracket updates

### 11. Tournament Venue Booking
1. Tournament organizer selects venue and date for tournament
2. System checks venue and table availability in real-time
3. Organizer can book specific time slots with automatic cost calculation
4. Booking confirmation includes venue details, table assignment, and total cost
5. Organizer can view, modify, or cancel tournament bookings
6. System prevents double-booking conflicts across tournaments

## Security & Permissions

### Role-Based Access Control
- **Owner**: Full control over crew, can invite/remove members, create competitions/tournaments, book venues
- **Admin**: Can invite members, create competitions/tournaments, book venues (cannot remove owner)
- **Member**: Can vote on competitions/tournaments, view crew details (cannot invite or create competitions/tournaments)
- **Venue Attendant**: Can manage assigned tournaments, view voting results, confirm tournament details
- **System Admin**: Full system access, can assign venue attendants and admins to tournaments

### Data Validation
- Input validation on all forms
- Server-side validation for all API endpoints
- SQL injection prevention through Eloquent ORM
- XSS protection through proper data sanitization

### Authentication
- All crew-related endpoints require authentication
- Token-based invitation system with expiration
- Secure invitation links that can only be used once

## Future Enhancements

### Phase 2 Features (Completed)
- **Tournament Brackets**: ✅ Visual tournament bracket management for crew tournaments
- **Tournament Booking**: ✅ Integrated venue and table booking for tournaments
- **Match Management**: ✅ Schedule matches and submit results with automatic bracket advancement
- **Live Score Tracking**: ✅ Real-time score tracking with live updates and match management
- **Real-time Notifications**: ✅ Comprehensive notification system with browser notifications
- **Tournament Spectator Mode**: ✅ Live tournament viewing for non-participants
- **Tournament Analytics**: ✅ Comprehensive analytics dashboard with performance metrics

### Phase 3 Features (Next)
- **Prize Distribution**: Automated prize pool distribution for tournaments
- **Crew Rankings**: Leaderboards and ranking systems based on tournament performance
- **Social Features**: Crew chat, photo sharing, achievements
- **Mobile App**: Native mobile application for iOS and Android
- **Advanced Analytics**: Machine learning insights and predictive analytics

### Phase 3 Features
- **Crew Challenges**: Inter-crew competitions and challenges
- **Seasonal Leagues**: Organized league play with tournament integration
- **Sponsorship Integration**: Sponsor partnerships and branding for tournaments
- **Mobile App**: Native mobile application with tournament features
- **Analytics Dashboard**: Detailed crew, competition, and tournament analytics
- **Tournament Streaming**: Live streaming capabilities for major tournaments

## Performance Considerations

### Database Optimization
- Indexed foreign keys for fast lookups
- Pagination for large result sets
- Efficient query optimization with Eloquent relationships

### Caching Strategy
- React Query for client-side caching
- API response caching for frequently accessed data
- Database query result caching

### Scalability
- Horizontal scaling support through stateless API design
- Database sharding considerations for large datasets
- CDN integration for static assets

## Testing Strategy

### Backend Testing
- Unit tests for all models and controllers
- Integration tests for API endpoints
- Database migration testing
- Authentication and authorization testing

### Frontend Testing
- Component unit tests with React Testing Library
- Integration tests for user workflows
- End-to-end tests for critical paths
- Accessibility testing

## Deployment & Monitoring

### Production Deployment
- Docker containerization for consistent environments
- Environment-specific configuration management
- Database migration automation
- API versioning strategy

### Monitoring & Analytics
- Application performance monitoring
- Error tracking and alerting
- User behavior analytics
- API usage metrics

## Conclusion

The Crews feature provides a comprehensive platform for pool/billiards enthusiasts to form communities, organize competitions, and manage their gaming activities. The new Crew Tournament system adds powerful capabilities for democratic tournament organization with voting systems, venue management, and multi-crew competitions.

### Key Achievements:
- **Democratic Tournament Creation**: Crew members can vote on dates and venues
- **Weighted Voting System**: Crew leaders have appropriate influence in decisions
- **Venue Management**: Venue attendants and admins can manage tournaments
- **Multi-Crew Support**: Support for various tournament types (Crew Wars, Trybe Wars, etc.)
- **Tournament Brackets**: Visual bracket management with match scheduling and results
- **Venue Booking Integration**: Automatic venue and table booking for tournaments
- **Match Management**: Schedule matches, submit results, and track tournament progress
- **Live Score Tracking**: Real-time score updates with live match management
- **Real-time Notifications**: Comprehensive notification system with browser alerts
- **Tournament Spectator Mode**: Live tournament viewing for non-participants
- **Tournament Analytics**: Comprehensive performance metrics and statistics dashboard
- **Comprehensive API**: Full REST API for tournament management, booking, and analytics
- **Scalable Architecture**: Database design supports thousands of tournaments and matches

The modular design allows for future expansion while maintaining a clean, user-friendly interface. The implementation follows modern web development best practices with a focus on security, performance, and user experience. The feature is ready for production deployment and can scale to support thousands of users, crews, and tournaments.
