import { query, action } from "./_generated/server";
import { v } from "convex/values";

// Get current CFP rankings from API
// This should be called periodically to update rankings
export const getCFPRankings = action({
  args: {
    season: v.number(),
    week: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.CFB_API_KEY;
    if (!apiKey) {
      throw new Error("CFB_API_KEY not configured");
    }

    // Fetch CFP rankings from College Football Data API
    const response = await fetch(
      `https://apinext.collegefootballdata.com/rankings?year=${args.season}${args.week ? `&week=${args.week}` : ""}`,
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Accept": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch rankings: ${response.statusText}`);
    }

    const rankings = await response.json();
    
    // Filter for CFP poll (pollId for CFP is typically 15)
    const cfpRankings = rankings.find((poll: any) => 
      poll.poll === "Playoff Committee Rankings" || 
      poll.pollId === 15
    );

    return cfpRankings?.ranks || [];
  },
});

// Get top 25 CFP teams (cached or from API)
export const getTop25 = query({
  args: {
    season: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const currentSeason = args.season || new Date().getFullYear();
    
    // TODO: Store CFP rankings in database and update periodically
    // For now, return teams sorted by record as placeholder
    const teams = await ctx.db
      .query("teams")
      .withIndex("by_season", (q) => q.eq("season", currentSeason))
      .filter((q) => q.eq(q.field("division"), "fbs"))
      .collect();

    // Sort by wins/losses (placeholder until we have actual rankings)
    const sorted = teams.sort((a, b) => {
      const aWinPct = a.wins / (a.wins + a.losses || 1);
      const bWinPct = b.wins / (b.wins + b.losses || 1);
      return bWinPct - aWinPct;
    });

    return sorted.slice(0, 25).map((team, index) => ({
      rank: index + 1,
      teamId: team.apiId,
      team: team.school,
      conference: team.conference,
      wins: team.wins,
      losses: team.losses,
    }));
  },
});

// Get top Group of 5 teams
export const getTopGroupOf5 = query({
  args: {
    season: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const currentSeason = args.season || new Date().getFullYear();
    
    const g5Conferences = [
      "American Athletic",
      "Conference USA",
      "Mid-American",
      "Mountain West",
      "Sun Belt",
    ];

    // Get all FBS teams for the season
    const allTeams = await ctx.db
      .query("teams")
      .withIndex("by_season", (q) => q.eq("season", currentSeason))
      .filter((q) => q.eq(q.field("division"), "fbs"))
      .collect();
    
    // Filter to Group of 5 conferences
    const teams = allTeams.filter(team => 
      team.conference && g5Conferences.includes(team.conference)
    );

    // Sort by wins/losses
    const sorted = teams.sort((a, b) => {
      const aWinPct = a.wins / (a.wins + a.losses || 1);
      const bWinPct = b.wins / (b.wins + b.losses || 1);
      return bWinPct - aWinPct;
    });

    return sorted.slice(0, 10).map((team) => ({
      teamId: team.apiId,
      team: team.school,
      conference: team.conference || "",
      wins: team.wins,
      losses: team.losses,
    }));
  },
});

