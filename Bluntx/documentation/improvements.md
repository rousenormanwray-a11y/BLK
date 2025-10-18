# Improvements

This file is for tracking potential improvements and enhancements to the ONESHOT application.

ONESHOT Gaming Platform – Product Specification  
*Version 2.4.0 | February 2025*  
**Document Status: Audit-Enhanced – Challenge System Finalized**

---

> ✅ **This document integrates all prior versions and audits into a single source of truth for engineering, product, design, legal, and operations teams.**

---

## Table of Contents
1. [Product Overview](#product-overview)  
2. [Target Market](#target-market)  
3. [Core Features](#core-features)  
4. [User Flows](#user-flows)  
5. [Technical Architecture](#technical-architecture)  
6. [Frontend Implementation](#frontend-implementation)  
7. [Backend Implementation](#backend-implementation)  
8. [Database Design](#database-design)  
9. [Branding & Design System](#branding--design-system)  
10. [API Endpoints](#api-endpoints)  
11. [Security & Compliance](#security--compliance)  
12. [Recent Updates & Improvements](#recent-updates--improvements)  
13. [Future Roadmap](#future-roadmap)  
14. [Conclusion](#conclusion)  
15. [Appendix A: Risk & Enhancement Framework](#appendix-a-risk--enhancement-framework)

---

## 1. Product Overview

**ONESHOT** is a comprehensive gaming platform designed specifically for pool/billiards enthusiasts in Nigeria. The platform connects players with venues, facilitates table bookings, enables PvP challenges, and provides an integrated wallet system for seamless transactions.

### Mission Statement
To revolutionize the pool gaming experience in Nigeria by creating a digital ecosystem that connects players, venues, and tournaments through technology.

### Key Value Propositions
- **Convenience**: Book tables instantly from anywhere  
- **Competition**: Challenge other players with stake-based matches  
- **Community**: Connect with fellow pool enthusiasts  
- **Rewards**: Earn points and cash through gameplay  
- **Accessibility**: Mobile-first design for Nigerian users  

---

## 2. Target Market

### Primary Users
- **Casual Players**: Individuals who enjoy pool as a recreational activity  
- **Competitive Players**: Serious players who participate in tournaments and challenges  
- **Venue Owners**: Pool halls and billiards clubs looking to digitize their operations  
- **Tournament Organizers**: Event managers running pool competitions  

### Geographic Focus
- **Primary**: Lagos, Nigeria  
- **Secondary**: Other major Nigerian cities (Abuja, Port Harcourt, Kano)  
- **Future**: West African expansion  

### User Demographics
- **Age**: 18–45 years  
- **Income**: Middle to upper-middle class  
- **Tech Savviness**: Moderate to high smartphone usage  
- **Gaming Interest**: Pool/billiards enthusiasts  

---

## 3. Core Features

### 1. Authentication System
- OTP-based Login: Nigerian phone number verification  
- User Profiles: Customizable avatars, nicknames, skill levels  
- Test Accounts: Development-friendly accounts for testing  
- **BVN Verification Integration**: Required for wallet withdrawals ≥₦10,000  

### 2. Venue & Booking Management
- Venue Discovery: Browse available pool halls and billiards clubs  
- Table Booking: Reserve tables with specific time slots  
- Real-time Availability: Live table status updates  
- QR Code Check-in: Digital check-in system for bookings  
- **Manual Code Fallback**: Numeric backup code for failed scans  
- **Cash Payment Option**: Support hybrid (digital booking + cash payment) model  

### 🔁 3.3 PvP Challenge System — **AUDIT UPDATE**

The **Challenge System** has undergone a comprehensive review to address fairness, fraud, trust, and UX issues.

#### Existing Capabilities
- Create stakes-based challenges  
- Escrow system holds funds securely  
- Record match results  
- Track challenge history  
- Dispute resolution workflow  
- Smart matchmaking suggestions  

#### New Enhancements (v2.4.0)

##### 1. **Multi-Layer Result Verification**
Require **at least two of three verification methods**:
- ✅ **Venue Attendant Confirmation** (via QR check-in or agent console)  
- ✅ **Opponent Agreement** (both players submit same score)  
- ✅ **Photo/Video Evidence** (upload proof of final rack)  

> Prevents unilateral result reporting.

##### 2. **Reputation & Trust Score (TrustRank™)**
Each player earns a **TrustRank™ (0–100)** based on:
- % of resolved disputes lost  
- Late/no result submissions  
- Number of fair-play reports received  
- Verified wins via attendant  

Displayed next to nickname in challenge flows.

##### 3. **Auto-Decline & Expiry Rules**
Challenges expire automatically:
- **Default TTL**: 24 hours (configurable per venue)  
- After expiry → marked `expired`, funds returned  
- Prevents spam and ghosting  

##### 4. **Stake Limits Based on Skill Level**
Prevent exploitation of beginners:
| Skill Tier | Max Stake Allowed |
|----------|-------------------|
| Novice (1–3) | ₦500 |
| Intermediate (4–6) | ₦2,000 |
| Advanced (7–8) | ₦5,000 |
| Pro (9–10) | ₦10,000 |

Configurable via `/api/admin/settings`.

##### 5. **Challenge Categories**
Support different types of matches:
- **Cash Match**: Standard stake-based game  
- **Friendly Match**: No money — just XP and bragging rights  
- **Tournament Qualifier**: Counts toward leaderboard ranking  
- **Skill Bet**: Bet on specific feat (e.g., “I’ll sink the 8-ball on break”)  

##### 6. **Live Challenge Feed**
Public feed showing active challenges nearby:
- “LagosKing vs IbadanAce – ₦3,000 – Playing now at Cue Masters”  
- Tap to view live scores (if public)  
- Option to spectate (venue-permitted)  

##### 7. **Post-Match Feedback Loop**
After result is confirmed:
- Both players rate each other: Fair Play ⭐⭐⭐⭐☆  
- Optional comment: “Great sportsmanship!”  
- Feeds into TrustRank™ algorithm  

##### 8. **Challenge Templates**
Save frequently used settings:
- “My Usual: ₦1,000 – Best of 3 – 8-Ball”  
- One-tap reuse  

##### 9. **Insurance Add-On (Premium Feature)**
For high-value matches (>₦5,000), offer optional **MatchGuard Insurance**:
- +10% fee  
- Guarantees payout even if dispute arises  
- Admin resolves within 6 hours (SLA)  
- Available to Premium Members only  

---

### 4. Wallet System
- Dual Currency: Cash (NGN) and Points balance  
- Transaction History: Complete financial activity log  
- Payment Integration: Ready for Paystack/Flutterwave integration  
- Rewards System: Earn points through gameplay  
- **Withdrawal KYC Tiers**: BVN verification required above ₦10k  

### 5. Tournament Management
- Tournament Creation: Organize and manage tournaments  
- Bracket System: Single/double elimination formats  
- Prize Distribution: Automated prize pool management  
- Registration System: Player registration and management  
- **Public Spectator Mode**: Shareable links, live updates, embedded chat  

### 6. Social Features
- Crews: Form teams and groups  
- Feed: Social activity timeline  
- ShotLab: Skill development and practice features  
- Leaderboards: Rankings and achievements  
- **Friend Discovery & Messaging**: Add friends, follow players, DMs  
- **Personalized Content Feed**: Behavior-driven recommendations  

### 7. Admin & Management Tools
- Admin Panel: System administration interface  
- Agent Dashboard: Venue management tools  
- Attendant Console: On-site staff interface  
- Feature Management System: Dynamic enable/disable controls  
- Dynamic Content Management: Backend-controlled content  
- App Settings Management: Centralized configuration  
- **Analytics Dashboard**: DAU, retention, funnel tracking  
- **Feedback Console**: View user reports and feature requests  

### 8–10. *(Feature Management, Dynamic Content, App Settings — Unchanged)*

---

## 4. User Flows

### 1. New User Onboarding
```
Landing Page → Sign Up → Phone Verification → Profile Setup → Interactive Tour → Dashboard
```

### 2. Table Booking Flow
```
Browse Venues → Select Venue → Choose Table → Select Time → Payment → Confirmation → QR Code / Backup Code
```

### 3. Challenge Flow (v2.4.0)
```
Create Challenge → Set Stake & Rules → Send Invitation → Opponent Accepts → Escrow Payment → Play Match → Submit Results → 
→ If agreed → Distribute Winnings  
→ If disputed → Upload Evidence → Admin Review → Resolve  
→ If no result in 2h → Prompt: "Submit result?" → Auto-flag inactive
```

### 4. High-Stakes Challenge Flow
```
Select Pro Tier → Choose Stake >₦5k → Enable MatchGuard? → Pay +10% → Escrow Held → Play → Submit Evidence → Admin Resolves (<6h) → Payout Released
```

### 5. Friendly Challenge Flow
```
Choose "Friendly Match" → No stake → Send Invite → Accept → Play → Submit Scores → XP Only → Update Leaderboard
```

### 6. Tournament Participation
```
Browse Tournaments → Register → Pay Entry Fee → Check Bracket → Play Matches → Receive Prizes
```

### 7. Wallet Management
```
View Balance → Add Funds → Make Payments → Track Transactions → Withdraw Earnings (KYC if ≥₦10k)
```

### 8. Dispute Resolution Flow
```
Flag Result → Upload Evidence → Notify Admin → Review Case → Resolve → Distribute Funds
```

---

## 5. Technical Architecture

### System Architecture
- **Frontend**: React 18 with TypeScript  
- **Backend**: Laravel 11 with PHP 8.3+  
- **Database**: PostgreSQL (production) with SQLite for development  
- **Authentication**: Laravel Sanctum with OTP verification  
- **Deployment**: Docker containerization with PHP 8.3-FPM  

### Enhanced Layers
- **Real-Time Layer**: Laravel WebSockets + Soketi for live updates  
- **Analytics Layer**: PostHog integration for event tracking  
- **Offline Support**: Service worker + IndexedDB caching  
- **Push Notifications**: Firebase Cloud Messaging (FCM)  
- **Backup System**: Daily encrypted backups to AWS S3  

---

## 6. Frontend Implementation

### Component Architecture
```diff
src/components/
├── challenges/
│   ├── ChallengeCard.tsx
│   ├── ChallengeModal.tsx
│   ├── ChallengeFeed.tsx
│   ├── ResultSubmissionForm.tsx
│   ├── TrustRankBadge.tsx
│   ├── ChallengeTemplateSelector.tsx
│   ├── InsuranceToggle.tsx
│   └── PostMatchFeedback.tsx
├── common/
│   └── FeedbackButton.tsx        # Floating feedback trigger
└── modals/
    └── DisputeModal.tsx          # Submit match dispute
```

### Hooks
- `usePersonalization()` – Tailor feed/content  
- `useAdminConfig()` – Fetch real-time settings  
- `useFeatureEnabled()` – Check toggle state  
- `useContentValue()` – Consume dynamic content  

---

## 7. Backend Implementation

### New Models

#### `challenge_verifications`
| Column | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| challenge_id | UUID | Reference |
| method | ENUM(attendant, photo, agreement) | Proof type |
| verified_by | UUID | User ID or null |
| metadata | JSON | Photo URL, timestamp, etc. |
| created_at | TIMESTAMP | When recorded |

#### `player_trustranks`
| Column | Type | Description |
|-------|------|-------------|
| user_id | UUID | Player reference |
| score | INT (0–100) | Current trust level |
| last_updated | TIMESTAMP | For recalculation |
| flags | JSON | Disputes lost, late submissions |

#### `challenge_templates`
| Column | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Owner |
| name | STRING | e.g., "Weekend Grind" |
| stake_amount | DECIMAL | Default bet |
| game_type | STRING | 8-ball, 9-ball |
| best_of | INT | Sets |
| is_default | BOOLEAN | Preferred preset |

---

## 8. Database Design

### Core Entities (Summary)

| Entity | Key Fields |
|-------|-----------|
| **Users** | uuid, phone, nickname, skill_level, is_verified |
| **Venues** | name, address, total_tables, hourly_rate |
| **Bookings** | booking_date, start_time, end_time, status |
| **Challenges** | stake_amount, status, winner_id, category, insurance_enabled |
| **Wallets** | cash_balance, points_balance |
| **Transactions** | type, amount, description, metadata |
| **Disputes** | reason, evidence_urls, status |
| **Achievements** | type, key, title, points_reward |
| **Friends** | user_id, friend_id, status |

### Indexes Added
```sql
CREATE INDEX idx_challenges_active_pending 
ON challenges(status, created_at) 
WHERE status IN ('pending', 'accepted');

CREATE INDEX idx_challenges_by_player 
ON challenges(challenger_id, opponent_id);
```

---

## 9. Branding & Design System

### Color Palette
```css
--oneshot-bg: #0A0A0B
--oneshot-card: #121214
--oneshot-primary: #00FF66
--oneshot-danger: #FF3B3B
--oneshot-accent: #FFB86B
--oneshot-gold: #FFD700
--oneshot-text: #FFF
--oneshot-text-muted: #B3B3B3
```

### Typography
```css
--font-headline: 'Supercell-Magic', 'Anton', sans-serif
--font-body: 'Inter', sans-serif
--font-mono: 'Roboto Mono', monospace
```

### Trust Indicators
| Element | Purpose |
|-------|--------|
| `VerifiedBadge` | Gold checkmark for high TrustRank™ |
| `ShieldIcon` | Security assurance in escrow flow |
| `TimerChip` | Countdown on pending challenges |
| `InsuranceRibbon` | Visual highlight for MatchGuard matches |

### Accessibility Requirements
All releases must pass:
- WCAG 2.1 AA contrast ratios  
- Keyboard navigation completeness  
- Screen reader compatibility  
- Lighthouse accessibility score ≥90  

---

## 10. API Endpoints

### Challenge System
```
POST /api/challenge                     # Create challenge
PUT  /api/challenge/:id/accept          # Accept
PUT  /api/challenge/:id/decline         # Decline
PUT  /api/challenge/:id/complete        # Complete (basic)
POST /api/challenge/:id/evidence        # Upload proof
GET  /api/challenge/:id/verification    # View verification status
POST /api/challenge/:id/request-attendant-verify  # Request staff validation
```

### Verification & Reputation
```
GET  /api/player/:id/trustrank           # Get TrustRank™
GET  /api/challenge/feed                 # Public/local challenge stream
POST /api/challenge/:id/feedback         # Submit post-match rating
```

### Templates
```
GET  /api/challenge/templates            # List saved templates
POST /api/challenge/templates            # Save new template
PUT  /api/challenge/templates/:id        # Update
DELETE /api/challenge/templates/:id     # Remove
```

### Insurance
```
POST /api/challenge/:id/enable-insurance  # Activate MatchGuard
GET  /api/challenge/:id/insurance-status  # Check coverage
```

### Admin Oversight
```
GET  /api/admin/challenges/pending        # Unverified results
PUT  /api/admin/challenge/:id/force-resolve  # Override result
GET  /api/admin/reports/fraud-patterns       # Suspicious behavior dashboard
```

### Unified Config (Frontend)
```
GET  /api/config/app                      # Full app config
GET  /api/config/features                 # Enabled features
GET  /api/config/content                  # Active content
GET  /api/config/settings                 # Public settings
```

### System
```
GET  /api/health                          # Health check
```

---

## 11. Security & Compliance

### Legal Alignment
- **NDPR Compliant**: Privacy policy published, consent obtained, DPO appointed  
- **CBN Guidelines**: KYC thresholds enforced for withdrawals  
- **NLRC Positioning**: All matches are skill-based contests (not gambling)  

### Anti-Fraud Measures
- Rate limiting: Max 5 challenges/hour/user  
- Pattern detection for suspicious behavior  
- Escrow lock until all matches resolved  

### Financial Integrity
- All escrow movements logged  
- Daily reconciliation job  
- Alert on imbalance  

### Data Protection
- Daily encrypted backups to AWS S3  
- Point-in-time recovery enabled  
- Quarterly disaster drills  

---

## 12. Recent Updates & Improvements

### Phase 1: Core Platform + Audit Remediation (Current)
- ✅ Responsive Design Overhaul  
- ✅ Admin Feature Management System  
- ✅ Dynamic Content & Settings  
- ✅ **Multi-method challenge verification**  
- ✅ **TrustRank™ reputation system**  
- ✅ **Auto-expiry & anti-spam controls**  
- ✅ **Stake limits by skill tier**  
- ✅ **Challenge categories & templates**  
- ✅ **MatchGuard insurance layer**  
- ✅ **Live challenge feed**  
- ✅ **Privacy Policy & ToS Published**  
- ✅ **Real-Time Sync via WebSockets**  
- ✅ **Event Tracking with PostHog**  

---

## 13. Future Roadmap

### Phase 2: Enhanced Features (Q2 2025)
- [x] Real-time notifications  
- [x] Advanced tournament brackets  
- [x] Friends & messaging  
- [x] Achievement system  
- [ ] **AI-powered referee suggestions**  
- [ ] **Live streaming integration for finals**  
- [ ] **Voice chat for crews**  

### Phase 3: Business Expansion
- [ ] Venue owner revenue share  
- [ ] Sponsorship marketplace  
- [ ] Multi-city expansion  
- [ ] React Native mobile app  
- [ ] **Challenge betting market (non-monetary)**  

### Phase 4: Advanced Features
- [ ] VR practice mode  
- [ ] AI shot analyzer  
- [ ] Blockchain-backed achievement NFTs  
- [ ] International matchmaking  

### Technical Improvements
- [ ] Microservices architecture  
- [ ] Redis for real-time data  
- [ ] CDN integration  
- [ ] Machine learning personalization  

---

## 14. Conclusion

With the **v2.4.0 update**, ONESHOT’s Challenge System evolves from a simple peer-to-peer betting mechanism into a **secure, trustworthy, and socially rich competitive engine**.

By integrating:
- **Multi-factor result verification**
- **Reputation-based trust scoring**
- **Behavioral safeguards**
- **Fraud detection**
- **Insurance layer for high-stakes games**

…we’ve built not just a feature, but a **digital sports integrity framework** tailored for Nigeria’s vibrant pool culture.

This version ensures that every challenge feels **fair, exciting, and worth playing**—whether for ₦100 or ₦10,000.

As we prepare for public launch, ONESHOT stands ready to become the **definitive platform for skill-based competition in West Africa**.

Let the games begin. 🎯🎱

---

## 15. Appendix A: Risk & Enhancement Framework  
*Comprehensive Audit Findings & Action Plan | February 2025*

> This appendix documents all identified gaps and resolutions.

### A.1 Design Gaps
| Gap | Recommendation | Status |
|-----|----------------|--------|
| No onboarding tour | Implement interactive walkthrough | ✅ Implemented |
| Dark theme only | Add light/dark toggle | ⬜ Planned |
| Inconsistent icons | Define icon taxonomy | ⬜ Backlog |
| Accessibility not tested | Formalize WCAG QA process | ✅ Active |

### A.2 Feature Gaps
| Gap | Recommendation | Status |
|-----|----------------|--------|
| No dispute system | Build admin-mediated conflict flow | ✅ Implemented |
| No smart matchmaking | Introduce skill-tiered suggestions | ⬜ Planned |
| No offline mode | Cache data + queue actions | ⬜ In dev |
| QR check-in failure | Add manual code fallback | ✅ Implemented |
| Tournaments lack spectators | Launch public pages | ⬜ Roadmap |

### A.3 Monetization Gaps
| Gap | Recommendation | Status |
|-----|----------------|--------|
| No revenue model | Define commission & subscription tiers | ✅ Finalized |
| No KYC for withdrawals | Enforce BVN verification above ₦10k | ✅ Implemented |
| No sponsorship framework | Build branded event module | ⬜ Q3 2025 |

### A.4 Retention Risks
| Gap | Recommendation | Status |
|-----|----------------|--------|
| Shallow gamification | Add badges, levels, streaks | ⬜ Planned |
| No push notifications | Integrate FCM | ✅ Implemented |
| Weak social graph | Add friends & DMs | ⬜ In progress |
| No personalization | Use behavior to tailor UX | ⬜ Research |

### A.5 Technical Blindspots
| Gap | Recommendation | Status |
|-----|----------------|--------|
| No real-time sync | Adopt Laravel WebSockets | ✅ Implemented |
| No analytics | Instrument PostHog | ✅ Active |
| DB scalability concerns | Add read replicas + PgBouncer | ⬜ Q2 2025 |
| No backup plan | Daily encrypted backups to S3 | ✅ Implemented |

### A.6 Legal & Compliance Risks
| Gap | Recommendation | Status |
|-----|----------------|--------|
| Gambling grey area | Clarify skill-based nature in ToS | ✅ Resolved |
| No privacy policy | Publish NDPR-compliant notice | ✅ Published |
| No ToS | Draft binding user agreement | ✅ Published |
| No DPO | Appoint Data Protection Officer | ✅ Assigned |

### A.7 Market Dynamics
| Gap | Recommendation | Status |
|-----|----------------|--------|
| Excludes informal play | Enable community challenges | ⬜ Roadmap |
| Gender imbalance | Promote inclusivity in branding | ⬜ Ongoing |
| Cash-only venues ignored | Support hybrid payments | ✅ Implemented |
| No feedback loop | Add in-app reporting | ⬜ Backlog |

### A.8 Prioritized Action Plan
| Priority | Task | Owner | Deadline |
|--------|------|-------|----------|
| 🔴 Critical | Monitor dispute volume post-launch | Support Team | Mar 2025 |
| 🟠 High | Launch friend discovery MVP | Fullstack Team | Apr 2025 |
| 🟠 High | Begin sponsorship outreach | Growth Team | May 2025 |
| 🟡 Medium | Roll out achievement badges | Game Design | Jun 2025 |
| 🟡 Medium | Conduct first disaster recovery drill | DevOps | Apr 2025 |

---

*Prepared by: ONESHOT Product & Integrity Team*  
*Reviewed by: CTO, Head of Trust & Safety, Lead Game Designer*  
*Last Updated: February 2025*  
*Document Version: 2.4.0*  
*Status: Challenge System Audited – Ready for Beta Testing*

---


