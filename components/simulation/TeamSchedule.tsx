"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { GameSelector } from "./GameSelector";

interface TeamScheduleProps {
  teamId: number;
  teamName: string;
  rank?: number;
  conference?: string;
  wins: number;
  losses: number;
  season: number;
  week: number;
}

export function TeamSchedule({
  teamId,
  teamName,
  rank,
  conference,
  wins,
  losses,
  season,
  week,
}: TeamScheduleProps) {
  // Fetch games for this team
  const games = useQuery(api.games.getByTeam, {
    teamId,
    season,
  });

  // Filter to remaining games (not completed, starting from current week)
  const remainingGames = games?.filter(
    (game) => !game.completed && game.week >= week
  ) || [];

  // Check if team might play in conference championship
  const hasConferenceChampionship = remainingGames.some(
    (game) => game.seasonType === "postseason" && game.week === 15
  );

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {rank && (
              <Badge variant="default" className="text-lg px-3 py-1">
                #{rank}
              </Badge>
            )}
            <div>
              <h3 className="text-xl font-bold">{teamName}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {conference && <span>{conference}</span>}
                <span>•</span>
                <span>
                  {wins}-{losses}
                </span>
              </div>
            </div>
          </div>
          {/* Team logo placeholder - will be replaced with actual logo */}
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
            <span className="text-xs font-bold">
              {teamName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)}
            </span>
          </div>
        </div>

        {/* Remaining Games */}
        <div className="space-y-2 mb-4">
          <h4 className="text-sm font-semibold text-muted-foreground mb-2">
            Remaining Games
          </h4>
          {remainingGames.length === 0 ? (
            <p className="text-sm text-muted-foreground">No remaining games</p>
          ) : (
            remainingGames.map((game) => (
              <GameSelector
                key={game._id}
                game={{
                  gameId: game.apiId,
                  homeTeam: game.homeTeam,
                  awayTeam: game.awayTeam,
                  homeTeamId: game.homeTeamId,
                  awayTeamId: game.awayTeamId,
                  week: game.week,
                  startDate: game.startDate,
                  completed: game.completed,
                }}
              />
            ))
          )}
        </div>

        {/* Conference Championship Column */}
        {hasConferenceChampionship && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="text-sm font-semibold text-muted-foreground mb-2">
              Conference Championship
            </h4>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-sm">
                {teamName} may play in the {conference} Championship Game
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

