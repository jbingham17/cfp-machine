import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Generate a short shareable ID
function generateBracketId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Create a new bracket
export const createBracket = mutation({
  args: {
    season: v.number(),
    week: v.number(),
    selectedGames: v.array(v.object({
      gameId: v.number(),
      homeTeamId: v.number(),
      awayTeamId: v.number(),
      homeTeam: v.string(),
      awayTeam: v.string(),
      winner: v.union(v.literal("home"), v.literal("away")),
      homeScore: v.optional(v.number()),
      awayScore: v.optional(v.number()),
      userSelected: v.boolean(),
      week: v.number(),
      season: v.number(),
    })),
    simulatedGames: v.array(v.object({
      gameId: v.number(),
      homeTeamId: v.number(),
      awayTeamId: v.number(),
      homeTeam: v.string(),
      awayTeam: v.string(),
      winner: v.union(v.literal("home"), v.literal("away")),
      homeScore: v.optional(v.number()),
      awayScore: v.optional(v.number()),
      userSelected: v.boolean(),
      week: v.number(),
      season: v.number(),
    })),
    conferenceChampions: v.array(v.object({
      conference: v.string(),
      teamId: v.number(),
      team: v.string(),
      record: v.object({
        teamId: v.number(),
        team: v.string(),
        wins: v.number(),
        losses: v.number(),
        conferenceWins: v.number(),
        conferenceLosses: v.number(),
        conference: v.optional(v.string()),
        division: v.optional(v.string()),
      }),
    })),
    cfpRankings: v.object({
      teams: v.array(v.object({
        rank: v.number(),
        teamId: v.number(),
        team: v.string(),
        record: v.object({
          teamId: v.number(),
          team: v.string(),
          wins: v.number(),
          losses: v.number(),
          conferenceWins: v.number(),
          conferenceLosses: v.number(),
          conference: v.optional(v.string()),
          division: v.optional(v.string()),
        }),
        conferenceChampion: v.boolean(),
        strengthOfSchedule: v.optional(v.number()),
      })),
      playoffTeams: v.array(v.any()),
      top4Byes: v.array(v.any()),
      hosts: v.array(v.any()),
      visitors: v.array(v.any()),
    }),
    simulationSeed: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Generate short shareable ID
    const shareableId = generateBracketId();
    
    const now = new Date().toISOString();
    
    const bracketDocId = await ctx.db.insert("brackets", {
      bracketId: shareableId,
      season: args.season,
      week: args.week,
      createdAt: now,
      updatedAt: now,
      selectedGames: args.selectedGames,
      simulatedGames: args.simulatedGames,
      conferenceChampions: args.conferenceChampions,
      cfpRankings: args.cfpRankings,
      viewCount: 0,
      simulationSeed: args.simulationSeed,
    });
    
    return shareableId;
  },
});

// Get bracket by ID
export const getBracket = query({
  args: {
    bracketId: v.string(),
  },
  handler: async (ctx, args) => {
    const bracket = await ctx.db
      .query("brackets")
      .withIndex("by_bracket_id", (q) => q.eq("bracketId", args.bracketId))
      .first();
    
    if (!bracket) {
      return null;
    }
    
    // Increment view count
    await ctx.db.patch(bracket._id, {
      viewCount: bracket.viewCount + 1,
    });
    
    return bracket;
  },
});

// Get bracket by Convex ID (internal)
export const getBracketById = query({
  args: {
    id: v.id("brackets"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

