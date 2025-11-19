"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePredictionStore } from "@/store/predictions";

interface GameSelectorProps {
  game: {
    gameId: number;
    homeTeam: string;
    awayTeam: string;
    homeTeamId: number;
    awayTeamId: number;
    week: number;
    startDate: string;
    completed: boolean;
  };
}

export function GameSelector({ game }: GameSelectorProps) {
  const { setPrediction, getPrediction, removePrediction } = usePredictionStore();
  const existingPrediction = getPrediction(game.gameId);
  const [selectedWinner, setSelectedWinner] = useState<'home' | 'away' | null>(
    existingPrediction?.predictedWinner || null
  );

  const handlePrediction = (winner: 'home' | 'away') => {
    if (selectedWinner === winner) {
      removePrediction(game.gameId);
      setSelectedWinner(null);
    } else {
      setPrediction(game.gameId, winner);
      setSelectedWinner(winner);
    }
  };


  return (
    <div className="flex items-center gap-2 p-2 rounded-lg border bg-card">
      <div className="flex-1 grid grid-cols-3 gap-2 items-center">
        <Button
          variant={selectedWinner === 'away' ? "default" : "outline"}
          size="sm"
          onClick={() => !game.completed && handlePrediction('away')}
          disabled={game.completed}
          className="text-left justify-start"
        >
          <div>
            <div className="font-medium text-sm">{game.awayTeam}</div>
            <div className="text-xs text-muted-foreground">Away</div>
          </div>
        </Button>
        
        <div className="text-center text-xs text-muted-foreground">
          @
        </div>
        
        <Button
          variant={selectedWinner === 'home' ? "default" : "outline"}
          size="sm"
          onClick={() => !game.completed && handlePrediction('home')}
          disabled={game.completed}
          className="text-left justify-start"
        >
          <div>
            <div className="font-medium text-sm">{game.homeTeam}</div>
            <div className="text-xs text-muted-foreground">Home</div>
          </div>
        </Button>
      </div>

      <div className="flex flex-col items-end gap-1">
        <Badge variant={game.completed ? "secondary" : selectedWinner ? "default" : "outline"}>
          {game.completed ? "Final" : selectedWinner ? "Selected" : "Simulated"}
        </Badge>
        <span className="text-xs text-muted-foreground">
          Week {game.week}
        </span>
      </div>
    </div>
  );
}

