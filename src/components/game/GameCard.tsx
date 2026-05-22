
"use client";

import React from 'react';
import { AnimalCard } from '@/lib/game-data';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface GameCardProps {
  card: AnimalCard;
  isFaceDown?: boolean;
  onClick?: () => void;
  className?: string;
}

export const GameCard = ({ card, isFaceDown = false, onClick, className }: GameCardProps) => {
  if (isFaceDown) {
    return (
      <div 
        onClick={onClick}
        className={cn(
          "relative w-32 h-48 rounded-lg border-4 border-gold bg-ember cursor-pointer overflow-hidden shadow-2xl transition-transform hover:-translate-y-2",
          "after:content-[''] after:absolute after:inset-2 after:border-2 after:border-gold/20 after:rounded-md",
          className
        )}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-gold/20 text-4xl font-headline rotate-45 select-none">
            TRAPAÇA
          </div>
        </div>
      </div>
    );
  }

  const typeColor = {
    util: 'bg-blue-900/40 text-blue-300 border-blue-800',
    atk: 'bg-red-900/40 text-red-300 border-red-800',
    def: 'bg-green-900/40 text-green-300 border-green-800',
    solar: 'bg-yellow-900/40 text-yellow-300 border-yellow-800',
    ludica: 'bg-pink-900/40 text-pink-300 border-pink-800',
    selvagem: 'bg-emerald-900/40 text-emerald-300 border-emerald-800',
  }[card.type];

  return (
    <div 
      onClick={onClick}
      className={cn(
        "relative w-40 h-64 rounded-xl border-2 border-gold/30 bg-ember p-3 shadow-2xl transition-all hover:scale-105",
        "flex flex-col gap-2 group",
        className
      )}
    >
      <div className="flex justify-between items-start">
        <span className="text-2xl">{card.glyph}</span>
        <div className="flex flex-col items-end">
          <span className="text-gold font-headline text-lg leading-none">{card.level}</span>
          <span className="text-[8px] text-gold/60">NÍVEL</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-1 border-y border-gold/10 py-2">
        <h3 className="font-headline text-terra text-sm uppercase leading-tight">{card.name}</h3>
        <p className="text-[10px] text-gold/80 italic font-cinzel">{card.nick}</p>
        <div className="w-16 h-16 rounded-full bg-gold/5 flex items-center justify-center my-1">
          <span className="text-3xl opacity-50 group-hover:opacity-100 transition-opacity">
            {card.glyph}
          </span>
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-[9px] text-foreground/90 leading-tight">
          <span className="font-bold text-gold uppercase text-[8px] block mb-0.5">Habilidade</span>
          {card.ability}
        </p>
        <Badge variant="outline" className={cn("text-[8px] px-1 h-4", typeColor)}>
          {card.type.toUpperCase()}
        </Badge>
      </div>
    </div>
  );
};
