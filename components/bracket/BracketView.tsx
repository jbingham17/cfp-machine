"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface BracketViewProps {
  bracketId: string;
}

export function BracketView({ bracketId }: BracketViewProps) {
  const bracket = useQuery(api.brackets.getBracket, { bracketId });
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}/bracket/${bracketId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  if (!bracket) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Bracket Not Found</h1>
        <p className="text-muted-foreground">
          The bracket you're looking for doesn't exist or has been removed.
        </p>
      </div>
    );
  }

  const top4 = (bracket.cfpRankings?.top4Byes || []) as Array<{
    teamId: number;
    team: string;
    rank: number;
    record: { wins: number; losses: number; conference?: string };
    conferenceChampion: boolean;
  }>;
  const playoffTeams = (bracket.cfpRankings?.playoffTeams || []) as typeof top4;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">CFP Bracket Prediction</h1>
          <p className="text-muted-foreground">
            Created {new Date(bracket.createdAt).toLocaleDateString()}
          </p>
        </div>
        <Button onClick={handleShare} variant="outline">
          {copied ? "Copied!" : "Share Bracket"}
        </Button>
      </div>

      {/* Top 4 Byes */}
      <Card>
        <CardHeader>
          <CardTitle>Top 4 Seeds (First Round Byes)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {top4.map((team, index) => (
              <div
                key={team.teamId}
                className="p-4 rounded-lg border bg-card text-center"
              >
                <Badge className="mb-2">#{index + 1}</Badge>
                <h3 className="font-bold text-lg">{team.team}</h3>
                <p className="text-sm text-muted-foreground">
                  {team.record.wins}-{team.record.losses}
                </p>
                {team.conferenceChampion && (
                  <Badge variant="secondary" className="mt-2">
                    {team.record.conference} Champion
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Playoff Bracket */}
      <Card>
        <CardHeader>
          <CardTitle>12-Team Playoff Bracket</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Seeds 5-8 (Host First Round)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(bracket.cfpRankings?.hosts || []).map((team: typeof top4[0]) => (
                  <div
                    key={team.teamId}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <Badge className="mb-2">#{team.rank}</Badge>
                    <h4 className="font-medium">{team.team}</h4>
                    <p className="text-sm text-muted-foreground">
                      {team.record.wins}-{team.record.losses}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Seeds 9-12 (First Round Visitors)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(bracket.cfpRankings?.visitors || []).map((team: typeof top4[0]) => (
                  <div
                    key={team.teamId}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <Badge className="mb-2">#{team.rank}</Badge>
                    <h4 className="font-medium">{team.team}</h4>
                    <p className="text-sm text-muted-foreground">
                      {team.record.wins}-{team.record.losses}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conference Champions */}
      {bracket.conferenceChampions && bracket.conferenceChampions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Predicted Conference Champions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(bracket.conferenceChampions || []).map((champ: {
                conference: string;
                team: string;
                teamId: number;
                record: { wins: number; losses: number };
              }) => (
                <div
                  key={champ.conference}
                  className="p-3 rounded-lg border bg-card"
                >
                  <h4 className="font-semibold text-sm text-muted-foreground mb-1">
                    {champ.conference}
                  </h4>
                  <h3 className="font-bold">{champ.team}</h3>
                  <p className="text-sm text-muted-foreground">
                    {champ.record.wins}-{champ.record.losses}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span>{bracket.viewCount} views</span>
        <span>•</span>
        <span>
          {bracket.selectedGames.length} user selections,{" "}
          {bracket.simulatedGames.length} simulated games
        </span>
      </div>
    </div>
  );
}

