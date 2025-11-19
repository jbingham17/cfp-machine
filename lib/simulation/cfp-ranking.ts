// CFP ranking algorithm following official CFP Selection Committee Protocol

import type { TeamRecord, CFPTeam, CFPRanking, ConferenceChampion } from "@/types/bracket";
import type { GameOutcome } from "@/types/bracket";

/**
 * Generate CFP rankings based on team records, conference champions, and CFP criteria
 * 
 * Follows the official CFP Selection Committee Protocol:
 * - Strength of schedule
 * - Head-to-head competition
 * - Comparative outcomes of common opponents
 * - Other relevant factors
 * 
 * @param teamRecords - Final team records after all games
 * @param conferenceChampions - Predicted conference champions
 * @param gameOutcomes - All game outcomes for strength of schedule calculations
 * @returns CFP rankings (top 25) with playoff teams identified
 */
export function generateCFPRankings(
  teamRecords: Map<number, TeamRecord>,
  conferenceChampions: ConferenceChampion[],
  gameOutcomes: Map<number, GameOutcome>
): CFPRanking {
  // Convert team records to CFP teams
  const cfpTeams: CFPTeam[] = Array.from(teamRecords.values()).map(record => {
    const isChampion = conferenceChampions.some(
      champ => champ.teamId === record.teamId
    );
    
    // Calculate strength of schedule (simplified - win percentage of opponents)
    const strengthOfSchedule = calculateStrengthOfSchedule(
      record.teamId,
      gameOutcomes,
      teamRecords
    );
    
    return {
      rank: 0, // Will be assigned after sorting
      teamId: record.teamId,
      team: record.team,
      record,
      conferenceChampion: isChampion,
      strengthOfSchedule,
    };
  });

  // Sort teams using CFP criteria
  const sorted = sortTeamsByCFPCriteria(cfpTeams, gameOutcomes);

  // Assign ranks
  sorted.forEach((team, index) => {
    team.rank = index + 1;
  });

  // Get top 25
  const top25 = sorted.slice(0, 25);

  // Identify playoff teams (5 conference champs + 7 at-large)
  const playoffTeams = selectPlayoffTeams(top25, conferenceChampions);

  // Separate into groups per CFP protocol
  const top4Byes = playoffTeams.slice(0, 4);
  const hosts = playoffTeams.slice(4, 8);
  const visitors = playoffTeams.slice(8, 12);

  return {
    teams: top25,
    playoffTeams,
    top4Byes,
    hosts,
    visitors,
  };
}

/**
 * Sort teams using CFP selection criteria
 */
function sortTeamsByCFPCriteria(
  teams: CFPTeam[],
  gameOutcomes: Map<number, GameOutcome>
): CFPTeam[] {
  return teams.sort((a, b) => {
    // 1. Conference champions get priority
    if (a.conferenceChampion && !b.conferenceChampion) return -1;
    if (!a.conferenceChampion && b.conferenceChampion) return 1;

    // 2. Overall record (win percentage)
    const aWinPct = a.record.wins / (a.record.wins + a.record.losses || 1);
    const bWinPct = b.record.wins / (b.record.wins + b.record.losses || 1);
    if (Math.abs(aWinPct - bWinPct) > 0.01) {
      return bWinPct - aWinPct;
    }

    // 3. Strength of schedule
    if (a.strengthOfSchedule && b.strengthOfSchedule) {
      const sosDiff = b.strengthOfSchedule - a.strengthOfSchedule;
      if (Math.abs(sosDiff) > 0.01) {
        return sosDiff;
      }
    }

    // 4. Head-to-head (if teams played)
    const headToHead = getHeadToHeadResult(a.record.teamId, b.record.teamId, gameOutcomes);
    if (headToHead !== null) {
      return headToHead;
    }

    // 5. Common opponents (simplified - compare win percentage vs common opponents)
    const commonOpponentDiff = compareCommonOpponents(
      a.record.teamId,
      b.record.teamId,
      gameOutcomes
    );
    if (commonOpponentDiff !== 0) {
      return commonOpponentDiff;
    }

    // 6. Conference record (if same conference)
    if (a.record.conference === b.record.conference) {
      const aConfWinPct = a.record.conferenceWins / 
        (a.record.conferenceWins + a.record.conferenceLosses || 1);
      const bConfWinPct = b.record.conferenceWins / 
        (b.record.conferenceWins + b.record.conferenceLosses || 1);
      if (Math.abs(aConfWinPct - bConfWinPct) > 0.01) {
        return bConfWinPct - aConfWinPct;
      }
    }

    // Final tiebreaker: alphabetical (arbitrary but consistent)
    return a.record.team.localeCompare(b.record.team);
  });
}

/**
 * Select 12 playoff teams: 5 conference champions + 7 at-large
 */
function selectPlayoffTeams(
  top25: CFPTeam[],
  conferenceChampions: ConferenceChampion[]
): CFPTeam[] {
  const championIds = new Set(conferenceChampions.map(c => c.teamId));
  
  // Get top 5 conference champions from top 25
  const topChampions = top25
    .filter(team => championIds.has(team.teamId))
    .slice(0, 5);
  
  // Get remaining teams (at-large candidates)
  const atLargeCandidates = top25.filter(
    team => !championIds.has(team.teamId)
  );
  
  // Take top 7 at-large teams
  const top7AtLarge = atLargeCandidates.slice(0, 7);
  
  // Combine and sort: champions first, then at-large
  const allPlayoffTeams = [...topChampions, ...top7AtLarge];
  
  // Re-sort the combined list to maintain ranking order
  return top25.filter(team => 
    allPlayoffTeams.some(pt => pt.teamId === team.teamId)
  ).slice(0, 12);
}

/**
 * Calculate strength of schedule (win percentage of opponents)
 */
function calculateStrengthOfSchedule(
  teamId: number,
  gameOutcomes: Map<number, GameOutcome>,
  teamRecords: Map<number, TeamRecord>
): number {
  const opponents = new Set<number>();
  
  // Find all opponents
  gameOutcomes.forEach((outcome) => {
    if (outcome.homeTeamId === teamId) {
      opponents.add(outcome.awayTeamId);
    } else if (outcome.awayTeamId === teamId) {
      opponents.add(outcome.homeTeamId);
    }
  });
  
  if (opponents.size === 0) return 0;
  
  // Calculate average win percentage of opponents
  let totalWinPct = 0;
  let count = 0;
  
  opponents.forEach(opponentId => {
    const opponent = teamRecords.get(opponentId);
    if (opponent) {
      const winPct = opponent.wins / (opponent.wins + opponent.losses || 1);
      totalWinPct += winPct;
      count++;
    }
  });
  
  return count > 0 ? totalWinPct / count : 0;
}

/**
 * Get head-to-head result between two teams
 * @returns -1 if teamA won, 1 if teamB won, null if they didn't play
 */
function getHeadToHeadResult(
  teamAId: number,
  teamBId: number,
  gameOutcomes: Map<number, GameOutcome>
): number | null {
  for (const outcome of gameOutcomes.values()) {
    if (
      (outcome.homeTeamId === teamAId && outcome.awayTeamId === teamBId) ||
      (outcome.homeTeamId === teamBId && outcome.awayTeamId === teamAId)
    ) {
      if (outcome.winner === 'home') {
        return outcome.homeTeamId === teamAId ? -1 : 1;
      } else {
        return outcome.awayTeamId === teamAId ? -1 : 1;
      }
    }
  }
  return null;
}

/**
 * Compare teams based on common opponents
 */
function compareCommonOpponents(
  teamAId: number,
  teamBId: number,
  gameOutcomes: Map<number, GameOutcome>
): number {
  // Find common opponents
  const teamAOpponents = new Set<number>();
  const teamBOpponents = new Set<number>();
  
  gameOutcomes.forEach((outcome) => {
    if (outcome.homeTeamId === teamAId) teamAOpponents.add(outcome.awayTeamId);
    if (outcome.awayTeamId === teamAId) teamAOpponents.add(outcome.homeTeamId);
    if (outcome.homeTeamId === teamBId) teamBOpponents.add(outcome.awayTeamId);
    if (outcome.awayTeamId === teamBId) teamBOpponents.add(outcome.homeTeamId);
  });
  
  const commonOpponents = Array.from(teamAOpponents).filter(id => 
    teamBOpponents.has(id)
  );
  
  if (commonOpponents.length === 0) return 0;
  
  // Calculate win percentage vs common opponents
  let teamAWins = 0;
  let teamALosses = 0;
  let teamBWins = 0;
  let teamBLosses = 0;
  
  gameOutcomes.forEach((outcome) => {
    const isTeamAGame = outcome.homeTeamId === teamAId || outcome.awayTeamId === teamAId;
    const isTeamBGame = outcome.homeTeamId === teamBId || outcome.awayTeamId === teamBId;
    const isCommonOpponent = commonOpponents.includes(
      outcome.homeTeamId === teamAId || outcome.homeTeamId === teamBId
        ? outcome.awayTeamId
        : outcome.homeTeamId
    );
    
    if (isTeamAGame && isCommonOpponent) {
      const won = (outcome.homeTeamId === teamAId && outcome.winner === 'home') ||
                  (outcome.awayTeamId === teamAId && outcome.winner === 'away');
      if (won) teamAWins++;
      else teamALosses++;
    }
    
    if (isTeamBGame && isCommonOpponent) {
      const won = (outcome.homeTeamId === teamBId && outcome.winner === 'home') ||
                  (outcome.awayTeamId === teamBId && outcome.winner === 'away');
      if (won) teamBWins++;
      else teamBLosses++;
    }
  });
  
  const teamAWinPct = teamAWins / (teamAWins + teamALosses || 1);
  const teamBWinPct = teamBWins / (teamBWins + teamBLosses || 1);
  
  return teamBWinPct - teamAWinPct;
}

