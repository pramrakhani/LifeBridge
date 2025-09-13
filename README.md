# LifeBridge

A React Native app built with Expo SDK 54 that connects generations through skills, stories, and opportunities.

## Features

### 🏠 Home Screen
- Welcome dashboard with quick actions
- Recent activity tracking
- Beautiful gradient design

### 🤝 Skill Exchange
- User profiles with skills to teach and learn
- Smart matching algorithm for suggested connections
- Connect with other users based on complementary skills

### 💼 Jobs
- Browse community micro-work opportunities
- Filter by category (Education, Design, Creative, Language)
- Support for paid, token-based, and skill exchange jobs
- Job application system

### 📚 Stories & Mentors
- Share and read generational stories
- Support for text, audio, and video content
- Mentorship request system
- Category-based filtering

### 👤 Profile & Chat
- Comprehensive user profile management
- Skills management (teaching/learning)
- In-app chat system
- User statistics and activity tracking

## Technical Details

- **Expo SDK**: 54
- **React Navigation**: 7
- **UI Components**: Expo Vector Icons, Linear Gradient
- **Design**: Warm gradient theme (orange → pink → purple)
- **Platform**: Cross-platform (iOS, Android, Web)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Run on your preferred platform:
   ```bash
   npm run android  # Android
   npm run ios      # iOS
   npm run web      # Web
   ```

## App Structure

```
src/
├── screens/
│   ├── HomeScreen.js          # Main dashboard
│   ├── SkillExchangeScreen.js # Skill matching and connections
│   ├── JobsScreen.js          # Job browsing and applications
│   ├── StoriesScreen.js       # Stories and mentorship
│   └── ProfileScreen.js       # User profile and chat
└── components/                # Reusable components (future)
```

## Key Features Implemented

- ✅ Splash screen with 3-second delay
- ✅ Bottom tab navigation with 5 tabs
- ✅ User profile system with skills management
- ✅ Skill matching algorithm
- ✅ Job posting and browsing system
- ✅ Stories sharing with media support
- ✅ Mentorship request system
- ✅ In-app chat interface
- ✅ Demo data for all features
- ✅ Consistent warm gradient design theme
- ✅ Responsive UI with proper styling

## Demo Data

The app comes pre-loaded with:
- 5 sample user profiles
- 5 community jobs
- 5 stories with different content types
- 4 chat conversations
- Complete user statistics

## Design System

- **Primary Color**: #FF6B6B (Coral Red)
- **Gradient**: Orange → Pink → Purple
- **Typography**: Sans-serif fonts
- **Components**: Rounded buttons, cards with soft shadows
- **Icons**: Expo Vector Icons (Ionicons)

Built with ❤️ using Expo SDK 54
