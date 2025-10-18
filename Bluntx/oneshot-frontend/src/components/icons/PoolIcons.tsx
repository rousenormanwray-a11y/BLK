import React from 'react';

// Premium Snooker/Pool Icons Component
export const PoolIcons = {
  // Cue Stick
  CueStick: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M3 12h18l-2-2H5l-2 2zm0 2l2 2h14l2-2H3z"/>
      <path d="M8 6h8v2H8V6zm0 4h8v2H8v-2z"/>
    </svg>
  ),

  // Pool Ball
  PoolBall: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="12" cy="12" r="10" fill="currentColor"/>
      <circle cx="12" cy="12" r="8" fill="white"/>
      <text x="12" y="16" textAnchor="middle" fontSize="8" fill="currentColor">8</text>
    </svg>
  ),

  // Pool Table
  PoolTable: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <rect x="2" y="6" width="20" height="12" rx="2" fill="currentColor"/>
      <rect x="4" y="8" width="16" height="8" fill="green"/>
      <circle cx="6" cy="10" r="1" fill="white"/>
      <circle cx="18" cy="10" r="1" fill="white"/>
      <circle cx="6" cy="14" r="1" fill="white"/>
      <circle cx="18" cy="14" r="1" fill="white"/>
    </svg>
  ),

  // Trophy
  Trophy: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V7C19 8.1 18.1 9 17 9H15V11H17C17.55 11 18 11.45 18 12S17.55 13 17 13H7C6.45 13 6 12.55 6 12S6.45 11 7 11H9V9H7C5.9 9 5 8.1 5 7V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7Z"/>
    </svg>
  ),

  // Target
  Target: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2"/>
      <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="2"/>
      <circle cx="12" cy="12" r="2" fill="currentColor"/>
    </svg>
  ),

  // Crown
  Crown: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M5 16L3 8L8.5 10L12 4L15.5 10L21 8L19 16H5ZM12 6L10.5 9.5L7 8L8 14H16L17 8L13.5 9.5L12 6Z"/>
    </svg>
  ),

  // Lightning
  Lightning: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M7 2V13H10V22L17 10H13L17 2H7Z"/>
    </svg>
  ),

  // Diamond
  Diamond: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6 2L2 7L12 22L22 7L18 2H6ZM8 4H16L18.5 7H5.5L8 4Z"/>
    </svg>
  ),

  // Fire
  Fire: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C8.5 2 6 4.5 6 8C6 10.5 7.5 12.5 9.5 13.5C8.5 14.5 8 15.5 8 16.5C8 19 10 21 12.5 21C15 21 17 19 17 16.5C17 15.5 16.5 14.5 15.5 13.5C17.5 12.5 19 10.5 19 8C19 4.5 16.5 2 13 2H12Z"/>
    </svg>
  ),

  // Star
  Star: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
    </svg>
  ),

  // Medal
  Medal: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
      <circle cx="12" cy="12" r="4" fill="white"/>
    </svg>
  ),

  // Wallet
  Wallet: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M21 7H3C1.9 7 1 7.9 1 9V19C1 20.1 1.9 21 3 21H21C22.1 21 23 20.1 23 19V9C23 7.9 22.1 7 21 7ZM21 19H3V9H21V19Z"/>
      <path d="M16 13C16.55 13 17 12.55 17 12S16.55 11 16 11S15 11.45 15 12S15.45 13 16 13Z"/>
    </svg>
  ),

  // Calendar
  Calendar: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M19 3H18V1H16V3H8V1H6V3H5C3.89 3 3.01 3.9 3.01 5L3 19C3 20.1 3.89 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V8H19V19Z"/>
      <path d="M7 10H9V12H7V10ZM11 10H13V12H11V10ZM15 10H17V12H15V10Z"/>
    </svg>
  ),

  // Users
  Users: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M16 4C18.2 4 20 5.8 20 8S18.2 12 16 12S12 10.2 12 8S13.8 4 16 4ZM16 10C17.1 10 18 9.1 18 8S17.1 6 16 6S14 6.9 14 8S14.9 10 16 10ZM8 4C10.2 4 12 5.8 12 8S10.2 12 8 12S4 10.2 4 8S5.8 4 8 4ZM8 10C9.1 10 10 9.1 10 8S9.1 6 8 6S6 6.9 6 8S6.9 10 8 10ZM8 13C5.8 13 0 14.2 0 16.4V18H16V16.4C16 14.2 10.2 13 8 13ZM16 13C13.8 13 8 14.2 8 16.4V18H24V16.4C24 14.2 18.2 13 16 13Z"/>
    </svg>
  ),

  // Chart
  Chart: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M3 13H5V21H3V13ZM7 9H9V21H7V9ZM11 17H13V21H11V17ZM15 5H17V21H15V5ZM19 1H21V21H19V1Z"/>
    </svg>
  ),

  // Gear
  Gear: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 8C9.79 8 8 9.79 8 12S9.79 16 12 16S16 14.21 16 12S14.21 8 12 8ZM19.14 12.97C19.18 12.65 19.2 12.33 19.2 12S19.18 11.35 19.14 11.03L21.16 9.37C21.34 9.22 21.39 8.95 21.28 8.73L19.36 5.28C19.24 5.05 18.99 4.96 18.77 5.05L16.38 6.05C16.04 5.66 15.66 5.32 15.24 5.07L14.91 2.42C14.86 2.18 14.66 2 14.42 2H9.58C9.34 2 9.14 2.18 9.09 2.42L8.76 5.07C8.34 5.32 7.96 5.66 7.62 6.05L5.23 5.05C5.01 4.96 4.76 5.05 4.64 5.28L2.72 8.73C2.61 8.95 2.66 9.22 2.84 9.37L4.86 11.03C4.82 11.35 4.8 11.67 4.8 12S4.82 12.65 4.86 12.97L2.84 14.63C2.66 14.78 2.61 15.05 2.72 15.27L4.64 18.72C4.76 18.95 5.01 19.04 5.23 18.95L7.62 17.95C7.96 18.34 8.34 18.68 8.76 18.93L9.09 21.58C9.14 21.82 9.34 22 9.58 22H14.42C14.66 22 14.86 21.82 14.91 21.58L15.24 18.93C15.66 18.68 16.04 18.34 16.38 17.95L18.77 18.95C18.99 19.04 19.24 18.95 19.36 18.72L21.28 15.27C21.39 15.05 21.34 14.78 21.16 14.63L19.14 12.97Z"/>
    </svg>
  ),

  // Notification
  Notification: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 22C13.1 22 14 21.1 14 20H10C10 21.1 10.9 22 12 22ZM18 16V11C18 7.93 16.36 5.36 13.5 4.68V4C13.5 3.17 12.83 2.5 12 2.5S10.5 3.17 10.5 4V4.68C7.63 5.36 6 7.92 6 11V16L4 18V19H20V18L18 16Z"/>
    </svg>
  ),

  // Profile
  Profile: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"/>
    </svg>
  ),

  // Home
  Home: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z"/>
    </svg>
  ),

  // Feed
  Feed: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M4 6H20V8H4V6ZM4 11H20V13H4V11ZM4 16H20V18H4V16Z"/>
    </svg>
  ),

  // Exclamation
  Exclamation: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
    </svg>
  ),

  // Bell
  Bell: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 22C13.1 22 14 21.1 14 20H10C10 21.1 10.9 22 12 22ZM18 16V11C18 7.93 16.36 5.36 13.5 4.68V4C13.5 3.17 12.83 2.5 12 2.5S10.5 3.17 10.5 4V4.68C7.63 5.36 6 7.92 6 11V16L4 18V19H20V18L18 16Z"/>
    </svg>
  ),

  // Plus
  Plus: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
    </svg>
  ),

  // Chat
  Chat: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
    </svg>
  ),

  // CheckCircle
  CheckCircle: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
    </svg>
  ),

  // Clock
  Clock: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 20C7.59 20 4 16.41 4 12S7.59 4 12 4 20 7.59 20 12 16.41 20 12 20M12.5 7H11V13L16.25 16.15L17 14.92L12.5 12.25V7Z"/>
    </svg>
  ),

  // Verified
  Verified: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
    </svg>
  ),

  // Comment
  Comment: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
    </svg>
  ),

  // Share
  Share: ({ className = "w-6 h-6", ...props }: any) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.50-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
    </svg>
  )
};

export default PoolIcons;
