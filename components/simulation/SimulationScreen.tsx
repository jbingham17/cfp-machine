"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TeamSchedule } from "./TeamSchedule";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function SimulationScreen() {
  const [currentWeek] = useState<number>(14);
  const [currentSeason] = useState<number>(2024);
  const [isSimulating, setIsSimulating] = useState(false);

  // Fetch CFP rankings and Group of 5 teams
  const cfpTeams = useQuery(api.rankings.getTop25, { season: currentSeason });
  const g5Teams = useQuery(api.rankings.getTopGroupOf5, { season: currentSeason });

  const handleSimulate = async () => {
    setIsSimulating(true);
    // TODO: Call simulation engine
    // This will be implemented when we connect the simulation engine
    setTimeout(() => setIsSimulating(false), 1000);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">CFP Simulation</h1>
            <p className="text-muted-foreground">
              Select game outcomes and simulate the College Football Playoff rankings
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-muted-foreground">Season: </span>
              <span className="font-medium">{currentSeason}</span>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Week: </span>
              <span className="font-medium">{currentWeek}</span>
            </div>
            <Button onClick={handleSimulate} disabled={isSimulating}>
              {isSimulating ? "Simulating..." : "Run Simulation"}
            </Button>
          </div>
        </div>
      </div>

      {/* Top 25 CFP Teams Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Top 25 CFP Teams</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {!cfpTeams ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Loading CFP rankings...</p>
                <p className="text-sm mt-2">Teams will appear here once rankings are loaded</p>
              </div>
            ) : cfpTeams.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No CFP rankings available</p>
              </div>
            ) : (
              cfpTeams.map((team) => (
                <TeamSchedule
                  key={team.teamId}
                  teamId={team.teamId}
                  teamName={team.team}
                  rank={team.rank}
                  conference={team.conference}
                  wins={team.wins}
                  losses={team.losses}
                  season={currentSeason}
                  week={currentWeek}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Group of 5 Teams Section */}
      <Card>
        <CardHeader>
          <CardTitle>Top Group of 5 Teams</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Top teams from Group of 5 conferences (AAC, C-USA, MAC, Mountain West, Sun Belt)
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {!g5Teams ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Loading Group of 5 teams...</p>
                <p className="text-sm mt-2">Teams will appear here once data is loaded</p>
              </div>
            ) : g5Teams.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No Group of 5 teams available</p>
              </div>
            ) : (
              g5Teams.map((team) => (
                <TeamSchedule
                  key={team.teamId}
                  teamId={team.teamId}
                  teamName={team.team}
                  conference={team.conference}
                  wins={team.wins}
                  losses={team.losses}
                  season={currentSeason}
                  week={currentWeek}
                />
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

