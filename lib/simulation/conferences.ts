// Conference championship prediction logic

import type { TeamRecord, ConferenceChampion, GameOutcome } from "@/types/bracket";

/**
 * Determine conference champions based on final standings and tiebreaker rules
 * 
 * @param teamRecords - Map of team records after all games are simulated
 * @param gameOutcomes - All game outcomes (for head-to-head calculations)
 * @returns Array of conference champions
 */
export function predictConferenceChampions(
  teamRecords: Map<number, TeamRecord>,
  gameOutcomes: Map<number, GameOutcome>
): ConferenceChampion[] {
  const champions: ConferenceChampion[] = [];
  
  // Group teams by conference
  const teamsByConference = new Map<string, TeamRecord[]>();
  teamRecords.forEach((record) => {
    if (!record.conference) return;
    
    if (!teamsByConference.has(record.conference)) {
      teamsByConference.set(record.conference, []);
    }
    teamsByConference.get(record.conference)!.push(record);
  });

  // For each conference, determine the champion
  teamsByConference.forEach((teams, conference) => {
    // Sort by conference record
    const sorted = teams.sort((a, b) => {
      // First by conference wins
      if (b.conferenceWins !== a.conferenceWins) {
        return b.conferenceWins - a.conferenceWins;
      }
      // Then by conference losses (fewer is better)
      if (a.conferenceLosses !== b.conferenceLosses) {
        return a.conferenceLosses - b.conferenceLosses;
      }
      
      // Apply tiebreaker rules (head-to-head, common opponents, etc.)
      // TODO: Implement conference-specific tiebreaker rules
      // For now, use overall record as tiebreaker
      const aWinPct = a.wins / (a.wins + a.losses || 1);
      const bWinPct = b.wins / (b.wins + b.losses || 1);
      return bWinPct - aWinPct;
    });

    const champion = sorted[0];
    if (champion) {
      champions.push({
        conference,
        teamId: champion.teamId,
        team: champion.team,
        record: champion,
      });
    }
  });

  return champions;
}

/**
 * Apply conference-specific tiebreaker rules
 * 
 * @param teams - Teams with identical conference records
 * @param conference - Conference name
 * @param gameOutcomes - All game outcomes for head-to-head calculations
 * @returns Sorted teams (champion first)
 */
export function applyTiebreakers(
  teams: TeamRecord[],
  conference: string,
  gameOutcomes: Map<number, GameOutcome>
): TeamRecord[] {
  // TODO: Implement conference-specific tiebreaker rules from ESPN reference
  // This is a placeholder that will be expanded with actual rules
  
  // For now, use head-to-head if applicable
  const headToHead = calculateHeadToHead(teams, gameOutcomes);
  if (headToHead) {
    return headToHead;
  }
  
  // Fallback to overall record
  return teams.sort((a, b) => {
    const aWinPct = a.wins / (a.wins + a.losses || 1);
    const bWinPct = b.wins / (b.wins + b.losses || 1);
    return bWinPct - aWinPct;
  });
}

/**
 * Calculate head-to-head results between tied teams
 */
function calculateHeadToHead(
  teams: TeamRecord[],
  gameOutcomes: Map<number, GameOutcome>
): TeamRecord[] | null {
  const teamIds = new Set(teams.map(t => t.teamId));
  const headToHeadWins = new Map<number, number>();
  
  // Initialize win counts
  teams.forEach(team => headToHeadWins.set(team.teamId, 0));
  
  // Count head-to-head wins
  gameOutcomes.forEach((outcome) => {
    const { homeTeamId, awayTeamId, winner } = outcome;
    
    if (teamIds.has(homeTeamId) && teamIds.has(awayTeamId)) {
      if (winner === 'home') {
        headToHeadWins.set(homeTeamId, (headToHeadWins.get(homeTeamId) || 0) + 1);
      } else {
        headToHeadWins.set(awayTeamId, (headToHeadWins.get(awayTeamId) || 0) + 1);
      }
    }
  });
  
  // Check if all teams have played each other
  const allPlayed = teams.every(team => {
    const opponents = teams.filter(t => t.teamId !== team.teamId);
    return opponents.every(opp => {
      return Array.from(gameOutcomes.values()).some(outcome => 
        (outcome.homeTeamId === team.teamId && outcome.awayTeamId === opp.teamId) ||
        (outcome.awayTeamId === team.teamId && outcome.homeTeamId === opp.teamId)
      );
    });
  });
  
  if (!allPlayed) {
    return null; // Can't use head-to-head if not all teams played
  }
  
  // Sort by head-to-head wins
  return teams.sort((a, b) => {
    const aWins = headToHeadWins.get(a.teamId) || 0;
    const bWins = headToHeadWins.get(b.teamId) || 0;
    return bWins - aWins;
  });
}

