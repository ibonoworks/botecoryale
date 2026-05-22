
"use client";

import React, { useState, useEffect } from 'react';
import { ANIMALS, EVENTS, AnimalCard } from '@/lib/game-data';
import { GameCard } from './GameCard';
import { VitalityMeter } from './VitalityMeter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateCauso } from '@/ai/flows/causo-ai-assistant-flow';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

type GamePhase = 'LOBBY' | 'DRAW' | 'PLAY' | 'CHALLENGE' | 'REVEAL' | 'END';

export const GameRoom = () => {
  const [phase, setPhase] = useState<GamePhase>('PLAY');
  const [myHand, setMyHand] = useState<AnimalCard[]>([]);
  const [deckCount, setDeckCount] = useState(60);
  const [turn, setTurn] = useState(0);
  const [players, setPlayers] = useState([
    { id: 'me', name: 'Você (Mestre)', vitality: 2, cards: 2 },
    { id: 'p2', name: 'Zé do Copo', vitality: 2, cards: 2 },
  ]);
  const [selectedCard, setSelectedCard] = useState<AnimalCard | null>(null);
  const [declaredCard, setDeclaredCard] = useState<AnimalCard | null>(null);
  const [currentCauso, setCurrentCauso] = useState("");
  const [isCausoLoading, setIsCausoLoading] = useState(false);
  const [showCausoDialog, setShowCausoDialog] = useState(false);
  const [showGrimoire, setShowGrimoire] = useState(false);

  // Initialize hand
  useEffect(() => {
    const initialHand = [
      ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
      ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
    ];
    setMyHand(initialHand);
  }, []);

  const handleDraw = () => {
    if (myHand.length >= 3) return;
    const newCard = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    setMyHand([...myHand, newCard]);
    setDeckCount(prev => prev - 1);
    setPhase('PLAY');
  };

  const startPlay = (card: AnimalCard) => {
    setSelectedCard(card);
    setDeclaredCard(card); // Default to honest play
    setShowCausoDialog(true);
  };

  const playCard = async (isBluffing: boolean) => {
    setIsCausoLoading(true);
    try {
      const result = await generateCauso({
        animalName: declaredCard?.name || selectedCard!.name,
        isBluffing
      });
      setCurrentCauso(result.causo);
      
      // Update local state for play
      setMyHand(prev => prev.filter(c => c !== selectedCard));
      setPhase('CHALLENGE');
      setShowCausoDialog(false);
      
      toast({
        title: isBluffing ? "⚠️ Blefe Ativado!" : "✅ Jogada Honesta",
        description: result.causo,
      });
    } finally {
      setIsCausoLoading(false);
    }
  };

  const handleTrapaca = () => {
    const isActuallyBluffing = declaredCard?.id !== selectedCard?.id;
    if (isActuallyBluffing) {
      toast({
        variant: "destructive",
        title: "TRAPAÇA CONFIRMADA!",
        description: "Você foi pego blefando. Perde 1 vitalidade.",
      });
      setPlayers(prev => prev.map(p => p.id === 'me' ? { ...p, vitality: p.vitality - 1 } : p));
    } else {
      toast({
        title: "ACUSAÇÃO ERRADA",
        description: "Você estava falando a verdade! O acusador perde 1 vitalidade.",
      });
      setPlayers(prev => prev.map(p => p.id === 'p2' ? { ...p, vitality: p.vitality - 1 } : p));
    }
    setPhase('DRAW');
  };

  return (
    <div className="min-h-screen boteco-gradient p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-ember/80 border-b border-gold/20 p-3 rounded-lg backdrop-blur-sm">
        <div className="flex flex-col">
          <h1 className="text-gold font-headline text-xl">TRAPAÇA & SABOR</h1>
          <span className="text-[10px] text-terra tracking-widest font-cinzel">DUELO DE BOTECO</span>
        </div>
        <div className="flex gap-4">
          <Badge variant="outline" className="border-gold/30 text-gold">DECK: {deckCount}</Badge>
          <Button variant="outline" size="sm" onClick={() => setShowGrimoire(true)} className="border-gold/30 text-gold hover:bg-gold/10">
            GRIMÓRIO
          </Button>
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 relative flex items-center justify-center">
        {/* Opponent */}
        <div className="absolute top-0 w-full flex justify-center">
          {players.filter(p => p.id !== 'me').map(p => (
            <div key={p.id} className="scale-90">
              <VitalityMeter level={p.vitality} playerName={p.name} />
            </div>
          ))}
        </div>

        {/* Center Pile */}
        <div className="relative">
          <div className="w-48 h-64 border-2 border-dashed border-gold/20 rounded-xl flex items-center justify-center">
            {phase === 'CHALLENGE' ? (
              <div className="animate-card-slam">
                <GameCard card={declaredCard!} isFaceDown />
              </div>
            ) : (
              <span className="text-gold/10 font-headline text-center">PILHA DE<br/>DESCARTE</span>
            )}
          </div>
          
          {phase === 'CHALLENGE' && (
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex gap-4">
              <Button 
                onClick={handleTrapaca}
                className="bg-destructive hover:bg-destructive/90 text-white font-headline px-8 py-6 rounded-full shadow-[0_0_20px_rgba(255,0,0,0.5)]"
              >
                TRAPAÇA!
              </Button>
              <Button 
                onClick={() => setPhase('DRAW')}
                className="bg-green-700 hover:bg-green-600 text-white font-headline px-8 py-6 rounded-full"
              >
                SAÚDE!
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Player Area */}
      <Card className="bg-ember/90 border-t-4 border-gold/50 rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        <CardContent className="p-6">
          <div className="flex justify-between items-end mb-6">
            <VitalityMeter level={players[0].vitality} playerName="VOCÊ" isCurrentPlayer />
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] text-gold/60 font-cinzel uppercase">Fase Atual</span>
              <Badge className="bg-gold text-ember font-bold px-4 py-1">{phase}</Badge>
            </div>
            <Button 
              disabled={phase !== 'DRAW'} 
              onClick={handleDraw}
              className="bg-terra hover:bg-terra/90 text-white font-headline"
            >
              COMPRAR
            </Button>
          </div>

          <div className="flex justify-center gap-4 h-64">
            {myHand.map((card, idx) => (
              <GameCard 
                key={`${card.id}-${idx}`} 
                card={card} 
                onClick={() => phase === 'PLAY' && startPlay(card)}
                className={cn(
                  phase !== 'PLAY' && "opacity-50 cursor-not-allowed",
                  "transition-all"
                )}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Causo / Action Dialog */}
      <Dialog open={showCausoDialog} onOpenChange={setShowCausoDialog}>
        <DialogContent className="bg-ember border-gold text-foreground">
          <DialogHeader>
            <DialogTitle className="text-gold font-headline">O QUE VOCÊ VAI DECLARAR?</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Você pode falar a verdade ou tentar uma Trapaça. O boteco é seu palco.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 my-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-gold uppercase font-cinzel">Animal Escolhido</label>
              <select 
                value={declaredCard?.id} 
                onChange={(e) => setDeclaredCard(ANIMALS.find(a => a.id === e.target.value) || null)}
                className="bg-ember border border-gold/30 text-gold rounded p-2 text-sm focus:ring-gold"
              >
                {ANIMALS.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col justify-end">
              <Badge variant="outline" className={cn(
                "h-10 flex items-center justify-center",
                declaredCard?.id === selectedCard?.id ? "border-green-500 text-green-500" : "border-red-500 text-red-500"
              )}>
                {declaredCard?.id === selectedCard?.id ? "HONESTO" : "BLEFE"}
              </Badge>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowCausoDialog(false)}>CANCELAR</Button>
            <Button 
              className="bg-terra text-white" 
              onClick={() => playCard(declaredCard?.id !== selectedCard?.id)}
              disabled={isCausoLoading}
            >
              {isCausoLoading ? "CRIANDO CAUSO..." : "JOGAR CARTA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Grimoire Dialog */}
      <Dialog open={showGrimoire} onOpenChange={setShowGrimoire}>
        <DialogContent className="bg-ember border-gold text-foreground max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-gold font-headline">GRIMÓRIO DOS BICHOS</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[60vh] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-2">
              {ANIMALS.map(animal => (
                <div key={animal.id} className="border border-gold/20 p-4 rounded-lg bg-ember/50">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{animal.glyph}</span>
                    <div>
                      <h4 className="text-terra font-headline text-sm uppercase">{animal.name}</h4>
                      <p className="text-[10px] text-gold italic">{animal.nick}</p>
                    </div>
                    <Badge className="ml-auto bg-gold/10 text-gold text-[8px]">{animal.level}★</Badge>
                  </div>
                  <p className="text-[10px] leading-relaxed mb-2"><span className="text-gold font-bold">HABILIDADE:</span> {animal.ability}</p>
                  <p className="text-[10px] leading-relaxed italic text-muted-foreground"><span className="text-gold/60 font-bold">CAUSO:</span> "{animal.defaultCauso}"</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};
