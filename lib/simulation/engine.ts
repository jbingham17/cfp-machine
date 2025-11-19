// Core simulation engine for game outcomes

import type { GameOutcome, SimulationParams, SimulationResult, TeamRecord } from "@/types/bracket";
import type { Game, GamePrediction } from "@/lib/cfb-api";
import CFBApiClient from "@/lib/cfb-api";

export class SimulationEngine {
  private apiClient: CFBApiClient;

  constructor(apiKey?: string) {
    this.apiClient = new CFBApiClient(apiKey);
  }

  /**
   * Simulate game outcomes based on user selections and API probabilities
   */
  async simulate(params: SimulationParams): Promise<SimulationResult> {
    const { season, week, selectedGames } = params;
    
    // Get all remaining games for the season
    const remainingGames = await this.getRemainingGames(season, week);
    
    // Get win probabilities for games that need simulation
    const predictions = await this.getGamePredictions(season, week);
    const predictionMap = new Map(
      predictions.map(p => [p.gameId, p])
    );

    // Combine user selections and simulated outcomes
    const allOutcomes = new Map<number, GameOutcome>();
    
    // Add user-selected games
    selectedGames.forEach((outcome, gameId) => {
      allOutcomes.set(gameId, {
        ...outcome,
        userSelected: true,
      });
    });

    // Simulate remaining games
    for (const game of remainingGames) {
      if (!allOutcomes.has(game.id)) {
        const simulated = this.simulateGame(game, predictionMap.get(game.id));
        allOutcomes.set(game.id, simulated);
      }
    }

    // Calculate team records from all outcomes
    const teamRecords = this.calculateTeamRecords(allOutcomes, season);

    return {
      gameOutcomes: allOutcomes,
      teamRecords,
      conferenceChampions: [], // Will be calculated separately
      cfpRankings: { teams: [], playoffTeams: [], top4Byes: [], hosts: [], visitors: [] }, // Will be calculated separately
    };
  }

  /**
   * Get remaining games for a season starting from a specific week
   */
  private async getRemainingGames(season: number, startWeek: number): Promise<Game[]> {
    const games: Game[] = [];
    
    // Fetch games for remaining weeks (assuming season goes to week 16)
    for (let week = startWeek; week <= 16; week++) {
      try {
        const weekGames = await this.apiClient.getGamesByWeek(season, week);
        // Filter out completed games (games with final scores)
        games.push(...weekGames.filter(g => !g.home_points || !g.away_points));
      } catch (error) {
        console.warn(`Failed to fetch games for week ${week}:`, error);
      }
    }
    
    return games;
  }

  /**
   * Get game predictions/win probabilities from API
   */
  private async getGamePredictions(season: number, week?: number): Promise<GamePrediction[]> {
    try {
      return await this.apiClient.getGamePredictions({
        year: season,
        week,
      });
    } catch (error) {
      console.warn("Failed to fetch game predictions, using fallback:", error);
      return [];
    }
  }

  /**
   * Simulate a single game outcome based on win probabilities
   */
  private simulateGame(game: Game, prediction?: GamePrediction): GameOutcome {
    let homeWinProbability = 0.5; // Default 50/50 if no prediction
    
    if (prediction?.homeWinProbability !== undefined) {
      homeWinProbability = prediction.homeWinProbability;
    } else if (prediction?.awayWinProbability !== undefined) {
      homeWinProbability = 1 - prediction.awayWinProbability;
    }

    // Use weighted random selection
    const random = Math.random();
    const winner: 'home' | 'away' = random < homeWinProbability ? 'home' : 'away';

    return {
      gameId: game.id,
      homeTeamId: game.home_id || 0,
      awayTeamId: game.away_id || 0,
      homeTeam: game.home_team,
      awayTeam: game.away_team,
      winner,
      userSelected: false,
      week: game.week,
      season: game.season,
    };
  }

  /**
   * Calculate team records from game outcomes
   */
  private calculateTeamRecords(
    outcomes: Map<number, GameOutcome>,
    season: number
  ): Map<number, TeamRecord> {
    const records = new Map<number, TeamRecord>();

    outcomes.forEach((outcome) => {
      const { homeTeamId, awayTeamId, homeTeam, awayTeam, winner, week } = outcome;
      
      // Initialize records if needed
      if (!records.has(homeTeamId)) {
        records.set(homeTeamId, {
          teamId: homeTeamId,
          team: homeTeam,
          wins: 0,
          losses: 0,
          conferenceWins: 0,
          conferenceLosses: 0,
        });
      }
      
      if (!records.has(awayTeamId)) {
        records.set(awayTeamId, {
          teamId: awayTeamId,
          team: awayTeam,
          wins: 0,
          losses: 0,
          conferenceWins: 0,
          conferenceLosses: 0,
        });
      }

      const homeRecord = records.get(homeTeamId)!;
      const awayRecord = records.get(awayTeamId)!;

      if (winner === 'home') {
        homeRecord.wins++;
        awayRecord.losses++;
      } else {
        awayRecord.wins++;
        homeRecord.losses++;
      }

      // TODO: Determine if conference game and update conference records
      // This will require team conference data
    });

    return records;
  }
}

