// Types for bracket and simulation data

export interface GameOutcome {
  gameId: number;
  homeTeamId: number;
  awayTeamId: number;
  homeTeam: string;
  awayTeam: string;
  winner: 'home' | 'away';
  homeScore?: number;
  awayScore?: number;
  userSelected: boolean; // true if user picked, false if simulated
  week: number;
  season: number;
}

export interface TeamRecord {
  teamId: number;
  team: string;
  wins: number;
  losses: number;
  conferenceWins: number;
  conferenceLosses: number;
  conference?: string;
  division?: string;
}

export interface ConferenceChampion {
  conference: string;
  teamId: number;
  team: string;
  record: TeamRecord;
}

export interface CFPTeam {
  rank: number;
  teamId: number;
  team: string;
  record: TeamRecord;
  conferenceChampion: boolean;
  strengthOfSchedule?: number;
}

export interface CFPRanking {
  teams: CFPTeam[];
  playoffTeams: CFPTeam[]; // Top 12
  top4Byes: CFPTeam[]; // Seeds 1-4
  hosts: CFPTeam[]; // Seeds 5-8
  visitors: CFPTeam[]; // Seeds 9-12
}

export interface Bracket {
  id: string;
  createdAt: string;
  updatedAt: string;
  season: number;
  week: number;
  
  // User selections
  selectedGames: Map<number, GameOutcome>; // gameId -> outcome
  
  // Simulation results
  simulatedGames: Map<number, GameOutcome>; // gameId -> outcome
  allGameOutcomes: Map<number, GameOutcome>; // Combined selected + simulated
  
  // Predictions
  conferenceChampions: ConferenceChampion[];
  cfpRankings: CFPRanking;
  
  // Metadata
  viewCount: number;
  simulationSeed?: number; // For reproducibility
}

export interface SimulationParams {
  season: number;
  week: number;
  selectedGames: Map<number, GameOutcome>;
  useCachedProbabilities?: boolean;
}

export interface SimulationResult {
  gameOutcomes: Map<number, GameOutcome>;
  teamRecords: Map<number, TeamRecord>;
  conferenceChampions: ConferenceChampion[];
  cfpRankings: CFPRanking;
}

