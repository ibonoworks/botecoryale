
"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface VitalityMeterProps {
  level: number; // 0, 1, or 2
  playerName: string;
  isCurrentPlayer?: boolean;
}

export const VitalityMeter = ({ level, playerName, isCurrentPlayer }: VitalityMeterProps) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex gap-1">
        {[1, 2].map((i) => (
          <div key={i} className="beer-glass">
            <div 
              className={cn(
                "beer-liquid",
                level >= i ? "h-full" : "h-0"
              )} 
            />
            {level >= i && <div className="beer-foam" />}
          </div>
        ))}
      </div>
      <span className={cn(
        "text-xs font-cinzel tracking-wider uppercase",
        level === 0 ? "text-muted-foreground line-through" : 
        level === 1 ? "text-terra font-bold" : "text-gold"
      )}>
        {playerName}
      </span>
      {level === 1 && (
        <span className="text-[10px] text-terra animate-pulse font-bold">ALERTA</span>
      )}
      {level === 0 && (
        <span className="text-[10px] text-muted-foreground font-bold">COMPROU GELO</span>
      )}
    </div>
  );
};
