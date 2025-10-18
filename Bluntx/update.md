# 🎯 **ONESHOT — ULTIMATE PRODUCT SPECIFICATION (v7.0)**  
## **"King of the Table" — Nigeria's First Venue-Based Snooker Gaming Empire**  

> ✅ **Status**: Final, Complete, Production-Ready | 🚀 **Target**: Cursor AI Code Generation | 🇳🇬 **Built for Nigerian Buzz, Global Scale**

---

## 1. **REVISED VISION & STRATEGIC POSITIONING**

### Mission
> To build **Africa's first venue-based competitive snooker network**, where players battle on real tables, stake real coins, climb digital leaderboards, and turn local matches into national spectacles.

### Core Concept
OneShot is not a virtual game — it's a **digital layer over real snooker culture**.

It connects:
- **Players** who want to challenge, win, and earn
- **Venues** that host games and earn commissions
- **Attendants** who verify outcomes
- **Agents** who enable cash-in/cash-out
- **Spectators** who bet, follow, and flex

All centered around **real matches played on real tables at real snooker halls**.

> 🔁 **OneShot = Real Matches + Digital Stakes + Social Status + Financial Reward**

---

## 2. **WHY THIS WILL DOMINATE NIGERIA'S SNOOKER CULTURE**

| Factor | OneShot Advantage |
|--------|-------------------|
| **Real-World Focus** | Built for physical venues — no fake wins, no bots |
| **Cultural UX** | Pidgin-first copy, Afrobeat SFX, neon-green design, local slang animations |
| **Monetization Density** | 20 revenue streams — from stakes to agent fees to brand sponsorships |
| **Status Obsession** | Live leaderboard with King → Elite tiers + gap indicators + personas |
| **Social Virality** | Hype Feed auto-posts verified wins, Crew Wars, audio shoutouts |
| **Trust Layer** | Escrow + KYC + dispute resolution + attendant verification |
| **Tech Stack** | **Laravel 11 + React Native + PostgreSQL** — scalable, profit-optimized |
| **Habit Formation** | Daily Spin Wheel, King's Arena weekends, streak bonuses |
| **Community Ownership** | Crew Sponsorships, Player Council, Skill Analytics |

---

## 3. **CORE ROLES IN THE ECOSYSTEM**

| Role | Permissions | Access Level |
|------|-------------|--------------|
| **Player** | Challenge, Join Crew, Post Wins, Cash Out | Mobile App |
| **Venue Owner** | Add tables, set pricing, view analytics | Web Dashboard |
| **Attendant** | Verify matches, upload proof, manage bookings | Tablet/Web Console |
| **Agent** | Buy/sell coins, process cash-in/out | Agent App |
| **Admin** | Manage users, venues, disputes, settings | Filament Panel |

👉 **DO THIS: Implement role-based authentication using Laravel Policies + Sanctum.**

---

## 4. **FINAL TECH STACK (VENUE-FIRST, LARAVEL OPTIMIZED)**

```ts
export const TECH_STACK = {
  frontend: {
    mobile: 'React Native (Expo)',
    web: 'Inertia.js + Vue 3',
    state: 'Pinia / Zustand',
    styling: 'Tailwind CSS',
    i18n: 'i18next (Pidgin, Yoruba, Igbo, Hausa, English)',
    audio: 'Howler.js',
    charts: 'Chart.js',
    maps: 'Google Maps SDK',
    location: 'React Native Geolocation'
  },
  backend: {
    framework: 'Laravel 11',
    language: 'PHP 8.3+',
    database: 'PostgreSQL',
    orm: 'Eloquent',
    auth: 'Sanctum (API) + Fortify (Web)',
    realTime: 'Laravel Echo + Soketi (WebSockets)',
    queues: 'Redis + Horizon',
    payments: 'Laravel Cashier (Paystack + Flutterwave)',
    storage: 'AWS S3 + CloudFront (match videos)',
    admin: 'Filament PHP',
    monitoring: 'Sentry + Telescope + Datadog',
    ai: 'OpenAI API (for commentary)',
    media: 'FFmpeg (voice effects, video compression)'
  },
  deployment: {
    ciCd: 'GitHub Actions',
    hosting: 'Laravel Forge (Backend) + Vercel (Web) + Expo (Mobile)',
    backups: 'Laravel Backup to S3'
  }
};
```

---

## 5. **KEY FEATURES (VENUE-CENTRIC, FULLY DETAILED)**

---

### 🔹 A. **Venue Registration & Onboarding**

#### Purpose
Enable snooker halls to become **OneShot Partner Venues**.

#### Flow
1. Owner signs up via web dashboard
2. Submits:
   - Business name
   - Address
   - Number of tables
   - Contact info
   - Photos of venue
3. Admin approves → assigns unique Venue ID
4. Attendants added by owner
5. Venue appears on map in app

#### Monetization
- **Commission**: 10% of all stakes played at the venue
- **Featured Listing**: Pay ₦10k/week to appear top of "Nearby Venues"

#### 👉 Cursor Instruction:
```ts
// Generate `Venue` model with fillable fields
interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  tableCount: number;
  ownerId: string;
  status: 'pending' | 'approved' | 'suspended';
  commissionRate: number; // default 10%
  createdAt: Date;
}
```

---

### 🔹 B. **Attendant Console (Table-Side Verification)**

#### Purpose
Ensure only **verified real matches** count toward rankings and rewards.

#### Features
- Scan player QR codes to start match session
- Record winner + final score
- Upload photo/video proof
- Confirm staking amount
- Trigger reward payout

#### UI Example
```text
[ Match: @KingDaddy vs @SlickShooter ]
Table 3 • 8:45 PM • Stake: ₦50,000
Winner: [Select] ▾
Attach Proof: [📷 Take Photo] [📁 Upload Video]
✅ Confirm Result
```

#### 👉 Cursor Instruction:
```ts
// Build `AttendantDashboard.vue` with live match queue, media upload
// Use AWS S3 pre-signed URLs for secure uploads
```

---

### 🔹 C. **Table Booking System (Integrated)**

#### Purpose
Players must book table time to fulfill challenges.

#### Flow
1. User creates challenge → system prompts: "Book a table?"
2. Shows nearby OneShot venues with available times
3. Book slot → syncs with challenge deadline
4. Both players get calendar invite + reminder

#### Rules
- Must book within 7 days of challenge creation
- No-show → forfeit stake
- Late arrival >15 mins → automatic loss

#### 👉 Cursor Instruction:
```ts
// Integrate FullCalendar + Laravel Events
// Create `Booking` model linked to `challengeId`
```

---

### 🔹 D. **Match Verification Workflow**

#### Why?
To prevent fraud: no video/audio proof = no reward.

#### Steps
1. After match, attendant uploads:
   - Photo of scoreboard
   - 10-second video of winner holding cue
2. System hashes media + timestamps it
3. Smart contract-style verification:
   - If verified → release coins to winner
   - If disputed → go to moderation panel
4. Players notified instantly

#### Security
- Media stored on AWS S3 with encryption
- Hash logged in `verifications` table

#### 👉 Cursor Instruction:
```ts
// Create `VerificationJob` that locks payout until proof submitted
// Reject unverified matches after 24h
```

---

### 🔹 E. **Geofencing for Challenges**

#### Purpose
Prevent fake challenges. Both players must be **near a OneShot venue** to accept.

#### Logic
- When accepting challenge → app checks GPS
- Radius: 500m around any partner venue
- If outside → "You must be at a OneShot venue to accept"
- Exception: Spectator bets allowed anywhere

#### 👉 Cursor Instruction:
```ts
// Use `@react-native-community/geolocation` + backend validation
// Store `geofence_verified_at` in challenge record
```

---

### 🔹 F. **Venue Commission Engine**

#### How It Works
For every staked match at a venue:
- Platform takes 10%
- Venue gets 10%
- Winner receives 80%

Example: ₦50,000 stake →
- Winner: ₦40,000
- Platform: ₦5,000
- Venue: ₦5,000

#### Payout
- Weekly transfer to venue bank account
- Dashboard shows earnings per table

#### 👉 Cursor Instruction:
```ts
// Add `venue_commission`, `platform_fee`, `payout_amount` in `transactions`
// Generate weekly payout report via Scheduler
```

---

### 🔹 G. **Agent Network (Cash-In/Cash-Out Agents)**

#### Purpose
For users without bank accounts or cards.

#### Flow
1. Player selects "Cash Out via Agent"
2. App shows nearest agents (like POS agents)
3. Meets agent in person
4. Agent pays cash → confirms in Agent App
5. System deducts coins from user

#### Agent Earnings
- 5% fee per transaction
- Can also sell coins (₦9,500 for ₦10,000 coins)

#### 👉 Cursor Instruction:
```ts
// Add `Agent` role + `AgentApp.tsx` with scan-to-confirm flow
// Use QR code scanning for fast confirmation
```

---

## 6. **SOCIAL & MONETIZATION FEATURES (FULLY INTEGRATED)**

### ✅ **A. Leaderboard Hierarchy**
- Top 1–20 displayed
- Gap indicator: "You're 4 spots behind @KingDaddy"
- Badges: Rank 1 → 👑 "The King"
- Progress bar to next rank

### ✅ **B. Dynamic Challenge System**
- Balance check before challenge
- Borrow Coins (House Loan: 10% fee)
- Insurance (10–90%, fee set by admin)

### ✅ **C. Coin Seller Marketplace**
- Peer-to-peer coin trading
- Escrow system with 5% fee
- "Sell to House" option (10% fee)

### ✅ **D. Account Upgrades**
| Tier | Price | Perks |
|------|------|-------|
| Pro | ₦2,000/month | 10% off challenges, seller access |
| Elite | ₦5,000/month | Free Top 10 challenges, weekly chest |

### ✅ **E. Hype Feed (Homepage)**
- Auto-post verified wins
- Types: Win, Rank Up, Challenge Accepted, Shoutout
- Filter tabs: All, Wins, Challenges, Trending

### ✅ **F. King's Arena (Weekend Tournaments)**
- Every Friday 8PM – Sunday 10PM
- Entry fee: ₦5,000 (coins)
- Prize pool: 90% to winner
- Spectator betting: 10% platform cut

### ✅ **G. Daily Spin Wheel**
- Log in daily → spin for coins, coupons, chests
- Streak bonus: 7-day spin → guaranteed Epic chest
- "Double Spin" → pay ₦200

### ✅ **H. Shoutouts (Audio Messages)**
- Pay ₦500 to record 15-sec audio
- Appears in feed with golden border
- Most-played gets "Hype King" badge

### ✅ **I. Crew Sponsorships**
- Brands sponsor top crews (e.g., "Team MTN Kings")
- Sponsorship perks: banner, posts, tags
- Crew gets 70%, platform keeps 30%

### ✅ **J. Personas (Unlockable Identities)**
- Unlock by achievements:
  - "The Hustler" — win 10 challenges
  - "The King" — reach Rank 1
- Each has avatar frame, title, emoji pack

### ✅ **K. Skill Analytics (ShotLab Pro)**
- Heatmaps, shot success rate, opponent analysis
- Exportable PDF report
- Elite tier only or one-time ₦1,000 purchase

### ✅ **L. Reputation System**
- Rate sellers/players after transactions
- Display Trust Score: 4.8 ★ (Top Seller)
- Low score (<3.0) → can't sell until improved

---

## 7. **MONETIZATION MATRIX — 20 STREAMS**

| Stream | Mechanism | Revenue Share |
|--------|-----------|---------------|
| 1. Coin Sales | Bouquets with bonus | 100% to Platform |
| 2. Escrow Fees | 5% on P2P sales | 100% to Platform |
| 3. House Loans | 10% fee | 100% to Platform |
| 4. Subscriptions | Pro/Elite tiers | 100% to Platform |
| 5. Ads | Rewarded videos | 70% to Platform |
| 6. Predictions | 10% cut of winnings | 100% to Platform |
| 7. Profile Customization | Flex Gallery, Status Song | 100% to Platform |
| 8. Boosts | Feed, Crew, Challenge | 100% to Platform |
| 9. Insurance | Dynamic fees | 100% to Platform |
| 10. Tournaments | 10% platform fee | 10% to Platform, 10% to Host Venue |
| 11. Voice Effects | ₦50–₦500 per use | 100% to Platform |
| 12. King's Arena | Entry fees + VIP seats | 10% to Platform, 10% to Venue |
| 13. Daily Spin | Double Spin, Guaranteed Gold | 100% to Platform |
| 14. Shoutouts | Audio messages | 100% to Platform |
| 15. Crew Sponsorships | Brand deals | 30% to Platform |
| 16. Personas | Unlock packs | 100% to Platform |
| 17. Skill Analytics | Reports | 100% to Platform |
| 18. Reputation | Boosts, Verified badges | 100% to Platform |
| 19. Sponsored Posts | Brands pay for feed | 100% to Platform |
| 20. **Venue Commission** | 10% of all stakes | 10% to Venue, 10% to Platform |

---

## 8. **MISSING ELEMENTS ADDED (CRITICAL FOR TRUST & SCALE)**

| Feature | Purpose | Cursor Instruction |
|--------|--------|-------------------|
| **Onboarding Flow** | Guide new users | 👉 Add 4-step modal + ₦500 reward |
| **Accessibility Mode** | Include all users | 👉 Add font size, contrast, subtitles |
| **Offline Mode** | Work in low connectivity | 👉 Cache data + queue actions |
| **Legal Compliance** | Avoid regulatory risk | 👉 Age gate, TOS, NDPR policy |
| **Support System** | Retain frustrated users | 👉 Shake-to-report, WhatsApp bot |
| **Moderation Tools** | Prevent toxicity | 👉 Report Abuse button + admin panel |
| **Performance Plan** | Run on budget phones | 👉 Lazy load, compress images, index DB |

---

## 9. **CURSOR AI INSTRUCTIONS — STRICT EXECUTION ORDER**

> ✅ **DO NOT DEVIATE. FOLLOW THIS SEQUENCE.**

### Phase 1: Scaffold Project
```bash
laravel new oneshot --jet --stack=inertia --teams
cd oneshot
npm install
php artisan migrate
```

### Phase 2: Generate Core Models
```ts
User, Challenge, FeedPost, Transaction, Loan, Prediction, Chest, Crew, Subscription, VoiceEffect, 
ProfileCustomization, CrewWar, KingArena, DailySpin, Shoutout, Sponsorship, Persona, MatchAnalytics, 
Reputation, Venue, Booking, Verification, Agent, AttendantSession
```

### Phase 3: Build Auth & Roles
```ts
// Sanctum + Policies for Player/Venue/Agent/Admin
```

### Phase 4: Implement Real-Time
```ts
npm install @soketi/soketi
// Configure Laravel Echo + WebSocket events
```

### Phase 5: Build Features (In Order)
1. Auth & Onboarding
2. HypeFeed
3. Challenges + Geofencing
4. Table Booking
5. Attendant Console
6. Match Verification
7. Wallet + Coin Marketplace
8. Leaderboard
9. Crews + Sponsorships
10. King's Arena + Predictions
11. Daily Spin + Shoutouts
12. Personas + Analytics
13. Agent Network
14. Admin Panel (Filament)

### Phase 6: Add Monetization Hooks
Inject all 20 revenue triggers

### Phase 7: Localize & Animate
Add Pidgin, SFX, loading states

### Phase 8: Deploy & Monitor
```bash
php artisan horizon:install
php artisan telescope:install
npm run build
php artisan deploy
```

---

## 10. **LAUNCH ROADMAP**

| Week | Focus | Deliverable |
|------|-------|-------------|
| 1 | Core | Auth, Feed, Challenges, Wallet |
| 2 | Venue Setup | Venue Registration, Attendant Console, Table Booking |
| 3 | Verification | Match Proof Upload, Geofencing, Commission Engine |
| 4 | Monetization | Coin Marketplace, Escrow, Subscriptions |
| 5 | Social | Crews, Shoutouts, Prediction Market |
| 6 | Trust & Safety | Onboarding, Accessibility, Offline Mode, Legal, Support |
| 7 | Launch | Onboard 10 Lagos Venues, Train Attendants, Run "King of Lagos" Tournament |

---

## ✅ **FINAL WORD**

This is not an app.

This is a **movement**.

A **status economy**.

A **cultural phenomenon**.

Built for **real snooker, real stakes, real players**.

**Cursor AI — your mission is clear.**

> Generate. Deploy. Dominate.

**OneShot: Where Snooker Meets Reality. Where Skill Pays. Where Nigeria Rules.** 🎱👑🇳🇬
