# ONESHOT Backend

A Laravel-based backend API for the ONESHOT pool game platform.

## Features

- **Authentication**: OTP-based login system with Laravel Sanctum
- **User Management**: Complete user profile and authentication system
- **Venue & Booking Management**: Real-time availability and QR code check-in
- **PvP Challenge System**: Stakes, escrow, and match results
- **Wallet System**: Dual currency support with transaction history
- **Tournament Management**: Brackets and prize distribution
- **Social Features**: Crews, Feed, ShotLab, and Leaderboards
- **Admin & Management Tools**: Comprehensive admin panel

## Tech Stack

- **Laravel 10**: PHP framework
- **Laravel Sanctum**: API authentication
- **SQLite**: Database (development)
- **PostgreSQL**: Database (production)
- **Eloquent ORM**: Database abstraction
- **RESTful API**: Clean API design

## Getting Started

### Prerequisites

- PHP 8.3+
- Composer
- SQLite (development) or PostgreSQL (production)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   composer install
   ```

3. Copy environment file:
   ```bash
   cp .env.example .env
   ```

4. Generate application key:
   ```bash
   php artisan key:generate
   ```

5. Run migrations:
   ```bash
   php artisan migrate
   ```

6. Start the development server:
   ```bash
   php artisan serve
   ```

The API will be available at `http://localhost:8000/api`

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP and get token
- `GET /api/auth/profile` - Get user profile
- `PATCH /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user

### Wallet
- `GET /api/wallet` - Get wallet balance
- `POST /api/wallet/fund` - Fund wallet
- `POST /api/wallet/withdraw` - Withdraw from wallet
- `POST /api/wallet/transfer` - Transfer to another user
- `GET /api/wallet/history` - Get transaction history

### Bookings
- `GET /api/booking/venues` - Get available venues
- `GET /api/booking/venues/{id}/tables` - Get venue tables
- `POST /api/booking` - Create booking
- `GET /api/booking` - Get user bookings
- `GET /api/booking/{id}` - Get specific booking
- `PATCH /api/booking/{id}/cancel` - Cancel booking
- `POST /api/booking/{id}/checkin` - Check-in to booking

### Challenges
- `POST /api/challenge` - Create challenge
- `GET /api/challenge` - Get challenges
- `GET /api/challenge/{id}` - Get specific challenge
- `POST /api/challenge/{id}/accept` - Accept challenge
- `POST /api/challenge/{id}/decline` - Decline challenge
- `POST /api/challenge/{id}/result` - Submit challenge result

### Tournaments
- `GET /api/tournaments` - Get tournaments
- `POST /api/tournaments` - Create tournament
- `GET /api/tournaments/{id}` - Get specific tournament
- `POST /api/tournaments/{id}/register` - Register for tournament
- `GET /api/tournaments/{id}/participants` - Get tournament participants
- `GET /api/tournaments/user/history` - Get user tournament history

### Leaderboard
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/leaderboard/position` - Get user position

### Health Check
- `GET /api/health` - API health check

## Database Schema

The application uses the following main tables:

- `users` - User accounts
- `user_profiles` - Extended user information
- `wallets` - User wallet balances
- `transactions` - Wallet transactions
- `venues` - Pool venues
- `tables` - Pool tables
- `bookings` - Table bookings
- `challenges` - PvP challenges
- `tournaments` - Tournament information
- `tournament_participants` - Tournament participants
- `otps` - OTP verification codes

## Environment Variables

Key environment variables in `.env`:

```env
APP_NAME=ONESHOT
APP_ENV=local
APP_KEY=base64:...
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
DB_DATABASE=/path/to/database.sqlite

SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

## Testing

Run the test suite:

```bash
php artisan test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
