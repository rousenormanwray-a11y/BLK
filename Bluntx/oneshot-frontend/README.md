# ONESHOT Frontend

A React-based frontend application for the ONESHOT pool game platform.

## Features

- **Authentication**: OTP-based login system
- **User Profiles**: Complete user profile management
- **Venue & Booking Management**: Real-time availability and QR code check-in
- **PvP Challenge System**: Stakes, escrow, and match results
- **Wallet System**: Dual currency support with transaction history
- **Tournament Management**: Brackets and prize distribution
- **Social Features**: Crews, Feed, ShotLab, and Leaderboards
- **Admin & Management Tools**: Comprehensive admin panel

## Tech Stack

- **React 18**: Modern React with hooks and functional components
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React Context API**: State management
- **TanStack React Query**: Data fetching and caching
- **React Router DOM**: Client-side routing
- **Axios**: HTTP client for API communication

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:8001/api
REACT_APP_USE_SAMPLE_DATA=false
```

## Project Structure

```
src/
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── bookings/       # Booking management
│   ├── challenges/     # Challenge system
│   ├── crews/          # Social features
│   ├── dashboard/      # Main dashboard
│   ├── feed/           # Social feed
│   ├── leaderboard/    # Leaderboards
│   ├── navigation/     # Navigation components
│   ├── profile/        # User profiles
│   ├── shotlab/        # Skill development
│   ├── tournaments/    # Tournament management
│   └── wallet/         # Wallet system
├── contexts/           # React contexts
├── services/           # API services
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── App.tsx             # Main application component
```

## Available Scripts

- `npm start`: Runs the app in development mode
- `npm test`: Launches the test runner
- `npm run build`: Builds the app for production
- `npm run eject`: Ejects from Create React App

## API Integration

The frontend communicates with the Laravel backend through the API service located in `src/services/api.ts`. The service includes:

- Authentication endpoints
- Wallet management
- Booking system
- Challenge system
- Tournament management
- Leaderboard data
- Social features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
