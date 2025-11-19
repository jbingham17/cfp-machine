# Setup Guide for CFP Machine

This guide will help you get the application running in its current state.

## Prerequisites

1. **Node.js 18+** installed
2. **npm** or **yarn** package manager
3. **College Football Data API key** (get one at [collegefootballdata.com](https://collegefootballdata.com))

## Setup Steps

### 1. Install Dependencies

```bash
cd cfp-machine
npm install
```

### 2. Set Up Convex

Convex needs to be initialized to generate the `_generated` files that the app depends on:

```bash
npx convex dev
```

This will:
- Prompt you to create a new Convex project or link to an existing one
- Generate the `convex/_generated` directory with API types
- Start the Convex development server

**Important**: The app will not compile without the Convex generated files.

### 3. Configure Environment Variables

Create a `.env.local` file in the `cfp-machine` directory:

```env
# College Football Data API Key
CFB_API_KEY=your-api-key-here

# Convex URL (provided after running `npx convex dev`)
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
```

### 4. Run the Development Server

```bash
npm run dev
```

The application should now be available at `http://localhost:3000`.

## Current Application State

### ✅ Working Features

- **UI Components**: All React components are implemented and should render
- **Type Safety**: TypeScript types are defined throughout
- **Routing**: Next.js routes are set up (`/`, `/predictor`, `/bracket/[id]`, etc.)
- **State Management**: Zustand store for predictions is configured
- **Convex Backend**: Schema and queries are defined

### ⚠️ Features Requiring Data

The following features will work once data is synced to Convex:

- **Team Rankings**: Will show empty state until teams are synced
- **Game Schedules**: Will show empty state until games are synced
- **Simulation**: Will work once game data and probabilities are available

### 📝 TODO Items (Non-blocking)

These features are partially implemented but won't prevent the app from running:

1. **Simulation Engine Integration**: The "Run Simulation" button is wired but needs to call the simulation engine
2. **Bracket Creation**: Bracket storage is set up but needs to be connected to the UI
3. **OG Image Generation**: Route placeholder exists at `/api/og/bracket/[id]` but needs implementation
4. **Conference Tiebreakers**: Framework exists but needs conference-specific rules
5. **Analytics**: Not yet implemented

## Troubleshooting

### "Cannot find module './_generated/server'"

**Solution**: Run `npx convex dev` to generate the Convex files.

### "NEXT_PUBLIC_CONVEX_URL is not defined"

**Solution**: Add the Convex URL to your `.env.local` file. You'll get this URL when you run `npx convex dev`.

### "CFB_API_KEY not configured"

**Solution**: Add your College Football Data API key to `.env.local`. This is only needed for features that call the API directly (most features use Convex queries).

### Empty Teams/Rankings

**Solution**: Data needs to be synced to Convex. Use the sync functions in `convex/sync.ts` or the Convex dashboard to populate team and game data.

## Next Steps

1. **Sync Data**: Use `convex/sync.ts` functions to populate teams and games
2. **Test Simulation**: Once data is available, test the simulation engine
3. **Implement Missing Features**: Complete the TODO items as needed

## Development Notes

- The app uses Next.js 15 with the App Router
- Convex handles all backend/database operations
- TypeScript is strictly typed throughout
- UI components use shadcn/ui and Tailwind CSS

