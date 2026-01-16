# Game of Creators

A production-ready MVP for a creator marketing platform built with Next.js, Supabase, and TypeScript.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database & Auth**: Supabase
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Icons**: Lucide React

## Features

- 🔐 Full authentication flow (Login/Register)
- 🔗 Connect TikTok and LinkedIn accounts (Mock OAuth)
- 📤 Submit post URLs with validation
- 📊 Track metrics (views, likes, comments, shares)
- 🏆 Leaderboard sorted by views
- 📈 Dashboard with overview stats
- 🔄 Refresh metrics on demand

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the migration script from `supabase/migrations/20240101000000_initial_schema.sql` in the Supabase SQL Editor
3. Copy your project URL and anon key

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── (dashboard)/          # Protected dashboard routes
│   │   ├── dashboard/        # Overview page
│   │   ├── connect/          # Connect platforms
│   │   ├── submit/           # Submit posts
│   │   ├── submissions/      # View submissions
│   │   └── leaderboard/      # Leaderboard
│   ├── api/                  # API routes
│   │   ├── submissions/      # POST submission
│   │   └── metrics/refresh/  # POST refresh metrics
│   └── login/                # Auth page
├── components/ui/            # UI components
├── lib/
│   ├── supabase/            # Supabase clients
│   └── services/            # Platform service (Abstract Factory)
├── types/                   # TypeScript interfaces
└── supabase/migrations/     # Database schema
```

## Database Schema

- **creator_accounts**: Connected social media accounts
- **submissions**: Submitted posts
- **metrics**: Performance metrics for each submission

## Architecture Patterns

- **Abstract Factory Pattern**: Platform-specific logic (TikTok/LinkedIn) is handled through the PlatformService factory
- **Server Components**: Dashboard pages use React Server Components for optimal performance
- **Client Components**: Interactive forms and tables use client-side rendering
- **Row Level Security**: Supabase RLS policies ensure users can only access their own data

## Mock Features

- OAuth connections are simulated (no real API integration)
- Metrics are generated with realistic random values
- Network latency is simulated with setTimeout

## License

MIT
