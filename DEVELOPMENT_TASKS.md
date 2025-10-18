# **Comprehensive App Remapping: OneShot – Social-First Snooker Gaming & Competitions Platform**

---

## 🎯 **Vision**
Transform **OneShot** from a functional snooker booking & challenge app into a **social-first, gamified, viral-driven competitive snooker platform** with **Nigerian cultural flair**, emphasizing **community, status, competition, and monetization**.

We will pivot the product to focus on:
- **Social feeds (Hype Feed) as the central hub**
- **Leaderboard dominance and prestige**
- **Dynamic challenges with staking & insurance**
- **Player engagement through crews, follows, rewards, and upgrades**
- **Monetization via coins, escrow cashouts, and premium tiers**

This remap turns **OneShot into a "Snooker TikTok + Fantasy Sports + Betting" hybrid**, optimized for **Nigeria’s mobile-first, social-loving, competitive users**.

---

## 🔍 **Current State Analysis (Based on Screens)**

### ✅ Strengths
- Strong **dark theme with vibrant neon green accents** → highly engaging for younger audiences.
- Clear **dashboard hierarchy** with balance, actions, and feed.
- **"Hype Feed" concept** is promising — could be the core of social virality.
- **Crews, Tournaments, Challenges** are present — foundation exists.
- **Local flavor**: Pidgin English ("How far, King?", "No gist yet") → culturally resonant.

### ❌ Gaps & Loopholes
| Area | Issue |
|------|-------|
| **Navigation** | Left sidebar on desktop is cluttered; mobile bottom nav is too small. No clear prioritization. |
| **Social Engagement** | Hype Feed is empty/underused. No follow, like, comment, or share mechanics. |
| **Leaderboard** | Not visible on dashboard. No ranking gap visibility. No prestige indicators. |
| **Challenges** | Static buttons; no dynamic balance checks or tiered requirements. |
| **Cashout Flow** | No dedicated seller page or escrow system. |
| **User Growth** | No referral, invite, or viral loop. No reward stacking or insurance. |
| **Premium Features** | No upgrade paths or tiered benefits. |
| **UI/UX** | Icons lack consistency. Missing micro-interactions. Mobile feels cramped. |

---

## 🚀 **Remapped Product Strategy**

### 1. **Core Pillars**
| Pillar | Focus |
|-------|-------|
| **Social First** | Feeds, shares, follows, comments, likes, crew posts |
| **Competitive Edge** | Leaderboards, rankings, challenges, tournaments |
| **Monetization** | Coins, staking, insurance, escrow, seller network |
| **Gamification** | Levels, badges, rewards, streaks, duels |
| **Viral Growth** | Invite, refer, share wins, crew battles |

---

## 🧱 **Feature Re-Architecture & Additions**

### ✅ **1. Social Feed (Hype Feed) – The Heart of the App**
> **Goal**: Make this the first thing users see upon login.

#### ➤ **New Hype Feed Cards**
Each card type should be visually distinct and interactive:

| Card Type | Content | Action |
|---------|--------|--------|
| **Win Post** | Player's win + video/photo + stakes | Like, Comment, Share |
| **Challenge Accepted** | “@KingDaddy accepted my duel!” | View Challenge |
| **Crew Win** | Crew wins tournament | Join Crew |
| **Rank Up** | “@SlickShooter moved from #25 to #10!” | Follow |
| **Reward Chest Opened** | “@TigerEye opened a golden chest!” | Send Reward |
| **Insurance Claim** | “@BabaJide claimed 70% insurance!” | Buy Insurance |

#### ➤ **Feed UI Enhancements**
- **Infinite scroll** with pull-to-refresh
- **Filter tabs**: All, Wins, Challenges, Crew, Trending
- **“Share Your Win” button** becomes prominent post-match
- **Auto-post** after win if user enables it in settings
- **Live reactions** (emoji pop-ups when liked)

---

### ✅ **2. Leaderboard – Status & Prestige Engine**

#### ➤ **Hierarchy & Visibility**
- **Top 1–20 displayed prominently** on Dashboard & Profile
- **Descending order**: Rank 1 at top → Rank 20 at bottom
- **Gap indicator**: e.g., “You’re 3 spots behind @KingDaddy”
- **Rank progression bar** below rank number
- **Prestige Badges**: 
  - Top 1 → “The King”
  - Top 3 → “Royal Guard”
  - Top 10 → “Elite”
  - Top 20 → “Champion”

#### ➤ **Leaderboard Pages**
- **Global Leaderboard** (default)
- **Regional Leaderboard** (Nigeria, Lagos, Abuja, etc.)
- **Crew Leaderboard**
- **Weekly/Monthly Rankings**

#### ➤ **UI Suggestion**
```plaintext
[👑 Rank 1] @KingDaddy – ⬆️ 2 spots – $50k
[🥈 Rank 2] @SlickShooter – ⬇️ 1 spot – $48k
...
[🏅 Rank 20] @TigerEye – ⬆️ 5 spots – $25k
```
→ With **progress bars** showing how close you are to next rank.

---

### ✅ **3. Challenges – Dynamic & Tiered**

#### ➤ **Challenge Mechanics**
- **Challenge someone only if you have sufficient balance**
- **Balance requirement increases with rank**:
  - Rank 1–10: Requires **₦100,000+**
  - Rank 11–20: Requires **₦50,000+**
  - Rank 21+: Requires **₦10,000+**
- **Admin sets thresholds dynamically** in console

#### ➤ **Insufficient Balance?**
- Prompt: “Need more coins? Top up or buy from players!”
- Redirect to **Coin Market** or **Buy Coins** flow

#### ➤ **Insurance System**
- Players can **insure 10–90%** of stake for a fee (set by admin)
- Example: Stake ₦50,000 → Insure 70% → Pay ₦2,500 fee
- If lose → get back ₦35,000 (70% of stake)
- **Insurance only available if player has ≥₦10,000 in balance**

---

### ✅ **4. Coin Economy & Cashout System**

#### ➤ **Coins = In-App Currency**
- **Rack Balance** = coins used for challenges, tournaments, insurance
- **Buy Coins**:
  - From **admin-bought bouquets** (₦5k, ₦10k, ₦50k, ₦100k)
  - Or **from other players** (peer-to-peer marketplace)

#### ➤ **Dedicated Coin Seller Page**
- **Redirect when user clicks "Cash Out"**
- **Seller Dashboard**:
  - Analytics: sales volume, conversion rate, disputes
  - Escrow system: funds held until buyer confirms
  - Conflict resolution: appeal process with admin
  - **Escrow fee** set by admin (e.g., 5%)

#### ➤ **Cashout Flow**
1. Click **Cash Out** → Redirect to **Seller Marketplace**
2. Choose seller → Enter amount → Confirm
3. Funds go to **escrow**
4. Buyer confirms receipt → Seller gets paid
5. Dispute option if issue arises

---

### ✅ **5. Account Upgrades – 3-Tier System**

| Tier | Name | Cost | Perks |
|------|------|------|-------|
| **Basic** | Shooter | Free | Standard features |
| **Pro** | Ace | ₦2,000/month | - Lower challenge fees (e.g., 10% off top 10)<br>- Access to seller dashboard<br>- Early tournament access<br>- Custom profile banner |
| **Elite** | King | ₦5,000/month | - **Free challenges to top 1–10**<br>- **Priority queue** for matches<br>- **Exclusive rewards chest** weekly<br>- **Custom avatar frame**<br>- **Invite-only crews**<br>- **Personal match scheduler** |

> **Upgrade triggers**: Monthly subscription, one-time purchase, or achievement-based (e.g., win 50 games).

---

### ✅ **6. Crew & Community Features**

#### ➤ **Crew System**
- Players can create/join crews
- Crews have **leaderboards**, **shared goals**, and **group challenges**
- **Crew vs Crew** tournaments
- **Crew rewards**: Bonus coins for top-performing members

#### ➤ **Follow & Invite**
- Follow players → see their wins, challenges, and feed
- Invite to **duel**, **crew**, or **tournament**
- **Referral bonus**: Get ₦1,000 for every friend who joins and plays

---

### ✅ **7. Reward Chests & Stacking**

#### ➤ **Reward Chests**
- Players can **send chests** to others during duels/tournaments
- Chests contain:
  - Coins
  - Badges
  - Insurance coupons
  - Exclusive emojis
- **Stackable**: Multiple chests can be sent to same player
- **Openable only after win** → creates anticipation

#### ➤ **Staking Rewards**
- When you support a player in a duel, you earn **a % of their winnings** if they win
- Example: You send ₦5,000 → They win ₦100,000 → You get ₦5,000 back

---

### ✅ **8. UI/UX Overhaul – Nigerian Buzz-Worthy Design**

#### ➤ **Color Palette**
- **Primary**: Neon Green (#00FF00), Black Background
- **Accent**: Gold (#FFD700), Red (#FF0000), Purple (#8A2BE2)
- **Text**: White / Light Gray

#### ➤ **Icons & Micro-Interactions**
- **Animated icons** on tap (e.g., star glow, coin spin)
- **Sound effects** on wins, challenges, cashouts
- **Vibrant avatars** with crown, badge, level indicators

#### ➤ **Navigation Redesign**
##### **Mobile Bottom Nav (Simplified)**
```plaintext
[🏠 Home]     [🎯 Challenges]     [🏆 Leaderboard]     [💬 Feed]     [👤 Profile]
```

##### **Desktop Sidebar (Streamlined)**
```plaintext
Dashboard
Challenges
Tournaments
Crews
Wallet
Leaderboard
Profile
Support
```

> Remove redundant items like "Bookings", "ShotLab", "Feed" from sidebar → move to **Home tab**.

---

### ✅ **9. New Feature Ideas (Bonus)**

| Feature | Description |
|--------|-------------|
| **"Show Me Kings" Button** | Auto-matches you with top 10 players (only if you meet balance threshold) |
| **Daily Quests** | Complete 3 challenges → get ₦1,000 bonus |
| **Streak Mode** | Win 5 in a row → unlock special reward chest |
| **Live Match Stream** | Watch top matches live (optional in-app streaming) |
| **Snooker Tips AI** | "ShotLab" gives AI-powered shot advice |
| **Voice Chat in Crews** | Team communication during tournaments |
| **Local Language Support** | Pidgin, Yoruba, Igbo toggle in settings |

---

## 📱 **UI/UX Wireframe Suggestions (Based on Screens)**

### **Dashboard (Mobile & Desktop)**
```plaintext
[Top Bar] 
  Logo | Search | Notifications | Profile

[Main Section]
  🟩 Rack Balance: ₦25,000
    [Top Up +]        [Cash Out]

  🌟 Hype Feed
    [Card 1: Win Post] → Like, Comment, Share
    [Card 2: Challenge] → Accept/Decline
    [Card 3: Rank Up] → Follow

  🏆 Leaderboard (Top 10)
    [Rank 1] @KingDaddy → ⬆️ 2
    [Rank 2] @SlickShooter → ⬇️ 1
    ...
    [Your Rank] → You're 5 spots behind @KingDaddy

  🎮 Quick Actions
    [Quick Match]   [Show Me Kings]   [Join Crew]   [Book Table]
```

---

## 🔐 **Security & Compliance**

- **KYC for sellers** (mandatory)
- **Age verification** (18+ for staking)
- **Transaction logs** for audit
- **Dispute resolution** panel with admin mediation
- **Fraud detection** for repeated losses or fake wins

---

## 📈 **Growth & Viral Loops**

| Loop | Mechanism |
|------|----------|
| **Invite Friends** | Get ₦1,000 per successful referral |
| **Share Wins** | Boosts visibility → more followers |
| **Crew Battles** | Encourages team collaboration |
| **Challenge Top Players** | Drives engagement and FOMO |
| **Daily Challenges** | Keeps users returning |

---

## 🛠️ **Tech Implementation Notes**

- **Backend**: Node.js + Firebase (real-time updates)
- **Frontend**: React Native (mobile), Next.js (web)
- **Database**: MongoDB (flexible schema for leaderboards, feeds)
- **APIs**: Stripe/Paystack for payments, Web3 for future crypto integration
- **Push Notifications**: For challenges, wins, messages

---

## ✅ **Final Recommendations**

| Area | Recommendation |
|------|----------------|
| **Navigation** | Simplify → Home, Challenges, Leaderboard, Feed, Profile |
| **Social Feed** | Make it scrollable, interactive, and auto-populated |
| **Leaderboard** | Show top 20, gaps, progress bars, badges |
| **Challenges** | Add dynamic balance checks, insurance, and tiered costs |
| **Cashout** | Redirect to **Seller Marketplace** with escrow |
| **Upgrades** | 3-tier system with exclusive perks |
| **Design** | Use Nigerian slang, vibrant colors, animations, and sounds |
| **Viral** | Referrals, shares, crew battles, daily quests |

---

## 🎉 **Conclusion: OneShot – The King of Snooker Social Gaming**

By transforming OneShot into a **social-first, competitive, monetizable snooker platform**, we unlock:
- **Massive user growth** via viral loops
- **High retention** through gamification
- **Revenue streams** from coins, upgrades, escrow, and ads
- **Cultural relevance** with local language and design

> **OneShot isn’t just a snooker app — it’s a lifestyle. A kingdom. A game.**

Let’s make it **the most talked-about app in Nigeria**.

---

Would you like me to generate:
- A **Figma wireframe mockup**?
- A **database schema**?
- A **feature roadmap**?
- A **pitch deck**?

Let me know!
