
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { ANIMALS, AnimalCard } from '@/lib/game-data';
import { GameCard } from './GameCard';
import { VitalityMeter } from './VitalityMeter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { generateCauso } from '@/ai/flows/causo-ai-assistant-flow';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Copy, Share2, Beer, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface GameRoomProps {
  sessionId: string;
}

export const GameRoom = ({ sessionId }: GameRoomProps) => {
  const { user } = useUser();
  const db = useFirestore();
  
  const sessionRef = useMemo(() => {
    if (!db) return null;
    return doc(db, 'sessions', sessionId);
  }, [db, sessionId]);

  const { data: session, loading: sessionLoading } = useDoc(sessionRef);

  const [myHand, setMyHand] = useState<AnimalCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<AnimalCard | null>(null);
  const [declaredCard, setDeclaredCard] = useState<AnimalCard | null>(null);
  const [isCausoLoading, setIsCausoLoading] = useState(false);
  const [showCausoDialog, setShowCausoDialog] = useState(false);

  // Inicializar mão local se estiver vazia
  useEffect(() => {
    if (myHand.length === 0) {
      const initialHand = [
        ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
        ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
      ];
      setMyHand(initialHand);
    }
  }, [myHand.length]);

  // Lógica de entrada/criação da mesa
  useEffect(() => {
    if (db && sessionRef && user && !sessionLoading) {
      if (!session) {
        setDoc(sessionRef, {
          status: 'ACTIVE',
          phase: 'DRAW',
          players: [
            { uid: user.uid, name: 'Anfitrião', vitality: 2, handCount: 2 }
          ],
          deckCount: 60,
          lastAction: null,
          turnPlayerId: user.uid
        });
      } else {
        const isAlreadyIn = session.players?.some((p: any) => p.uid === user.uid);
        if (!isAlreadyIn && session.players?.length < 10) {
          updateDoc(sessionRef, {
            players: arrayUnion({ 
              uid: user.uid, 
              name: `Jogador ${session.players.length + 1}`, 
              vitality: 2, 
              handCount: 2 
            })
          });
        }
      }
    }
  }, [db, sessionRef, session, user, sessionLoading]);

  const handleDraw = () => {
    if (!sessionRef || myHand.length >= 3) return;
    const newCard = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    setMyHand(prev => [...prev, newCard]);
    updateDoc(sessionRef, {
      deckCount: (session?.deckCount || 60) - 1,
      phase: 'PLAY'
    });
  };

  const startPlay = (card: AnimalCard) => {
    setSelectedCard(card);
    setDeclaredCard(card);
    setShowCausoDialog(true);
  };

  const copyRoomLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link da Mesa Copiado!",
      description: "Mande para seu amigo entrar no jogo.",
    });
  };

  const playCard = async () => {
    if (!sessionRef || !selectedCard || !declaredCard || !user) return;
    setIsCausoLoading(true);
    const isBluffing = declaredCard.id !== selectedCard.id;
    const result = await generateCauso({ animalName: declaredCard.name, isBluffing });
    
    setMyHand(prev => prev.filter(c => c.id !== selectedCard.id));
    setShowCausoDialog(false);
    setIsCausoLoading(false);

    updateDoc(sessionRef, {
      phase: 'CHALLENGE',
      lastAction: {
        playerId: user.uid,
        causo: result.causo,
        declaredAnimalId: declaredCard.id,
        actualAnimalId: selectedCard.id
      }
    });
  };

  const resolveChallenge = async (isTrapaca: boolean) => {
    if (!sessionRef || !session?.lastAction || !user) return;
    
    const action = session.lastAction;
    const isActuallyBluffing = action.declaredAnimalId !== action.actualAnimalId;
    
    let loserId = '';
    if (isTrapaca) {
      // Se eu desafiei e ele mentiu, ele perde. Se eu desafiei e ele falou a verdade, eu perco.
      loserId = isActuallyBluffing ? action.playerId : user.uid;
    }

    const updatedPlayers = session.players.map((p: any) => {
      if (p.uid === loserId) {
        return { ...p, vitality: Math.max(0, p.vitality - 1) };
      }
      return p;
    });

    const nextPlayer = session.players.find((p: any) => p.uid !== action.playerId)?.uid || user.uid;

    await updateDoc(sessionRef, { 
      players: updatedPlayers,
      phase: 'DRAW', 
      lastAction: null,
      turnPlayerId: nextPlayer
    });

    toast({
      title: isTrapaca ? (isActuallyBluffing ? "BLEFE PEGO!" : "TIRO NO PÉ!") : "SAÚDE!",
      description: isTrapaca ? (isActuallyBluffing ? "O mentiroso perdeu vitalidade." : "Você desafiou a verdade e perdeu vitalidade.") : "A história foi aceita.",
      variant: isTrapaca && !isActuallyBluffing ? "destructive" : "default"
    });
  };

  const currentPhase = session?.phase || 'LOBBY';
  const isMyTurn = session?.turnPlayerId === user?.uid;
  const myPlayerInfo = session?.players?.find((p: any) => p.uid === user?.uid);
  const opponents = session?.players?.filter((p: any) => p.uid !== user?.uid) || [];

  if (sessionLoading) return <div className="min-h-screen flex items-center justify-center text-gold font-headline">CARREGANDO MESA...</div>;

  return (
    <div className="min-h-screen boteco-gradient p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-ember/80 border-b border-gold/20 p-3 rounded-lg backdrop-blur-sm">
        <div className="flex flex-col">
          <h1 className="text-gold font-headline text-xl">TRAPAÇA & SABOR</h1>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-terra tracking-widest font-cinzel">MESA: {sessionId}</span>
            <Button variant="ghost" size="icon" className="h-4 w-4 text-gold/50" onClick={copyRoomLink}>
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <Badge variant="outline" className="border-gold/30 text-gold hidden sm:flex">BARALHO: {session?.deckCount || 0}</Badge>
          <Badge className="bg-terra text-white font-headline">{currentPhase}</Badge>
        </div>
      </div>

      {/* Play Area */}
      <div className="flex-1 relative flex items-center justify-center">
        <div className="absolute top-0 w-full flex justify-center gap-8">
          {opponents.map((opp: any) => (
            <VitalityMeter key={opp.uid} level={opp.vitality} playerName={opp.name} />
          ))}
          {opponents.length === 0 && (
            <Card className="bg-black/40 border-gold/20 p-6 text-center max-w-xs">
              <Beer className="mx-auto text-gold mb-2 h-8 w-8 animate-bounce" />
              <p className="text-gold font-cinzel text-sm mb-4">Esperando parceiros de copo...</p>
              <Button onClick={copyRoomLink} variant="outline" className="border-gold text-gold text-xs w-full">
                <Share2 className="h-3 w-3 mr-2" /> CONVIDAR
              </Button>
            </Card>
          )}
        </div>

        <div className="relative mt-20">
          <div className="w-56 h-72 border-2 border-dashed border-gold/20 rounded-xl flex items-center justify-center bg-ember/30">
            {currentPhase === 'CHALLENGE' ? (
              <div className="text-center p-4 animate-card-slam">
                <GameCard card={ANIMALS.find(a => a.id === session.lastAction?.declaredAnimalId)!} isFaceDown />
                <div className="mt-4 p-3 bg-black/80 rounded-lg border border-gold/20 shadow-xl">
                  <p className="text-gold italic text-xs leading-tight">"{session.lastAction?.causo}"</p>
                </div>
              </div>
            ) : (
              <span className="text-gold/5 font-headline text-center uppercase text-4xl opacity-10">Boteco<br/>Royale</span>
            )}
          </div>
          
          {currentPhase === 'CHALLENGE' && !isMyTurn && (
            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 flex gap-4 w-full justify-center">
              <Button onClick={() => resolveChallenge(true)} className="bg-destructive hover:bg-destructive/90 text-white font-headline px-8 py-6 rounded-full shadow-2xl transition-transform hover:scale-110">TRAPAÇA!</Button>
              <Button onClick={() => resolveChallenge(false)} className="bg-green-700 hover:bg-green-600 text-white font-headline px-8 py-6 rounded-full shadow-2xl transition-transform hover:scale-110">SAÚDE!</Button>
            </div>
          )}
        </div>
      </div>

      {/* Player Area */}
      <Card className={cn(
        "bg-ember/95 border-t-4 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)] transition-colors duration-500",
        isMyTurn ? "border-gold/60" : "border-muted/20"
      )}>
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <VitalityMeter level={myPlayerInfo?.vitality ?? 2} playerName="VOCÊ" isCurrentPlayer />
            <div className="flex flex-col items-center gap-1">
              {isMyTurn && <span className="text-[10px] text-gold animate-pulse font-headline uppercase">Sua Vez</span>}
              <Button 
                disabled={!isMyTurn || currentPhase !== 'DRAW' || myHand.length >= 3} 
                onClick={handleDraw} 
                className="bg-terra hover:bg-terra/90 text-white font-headline px-10 py-6 text-lg shadow-lg"
              >
                COMPRAR
              </Button>
            </div>
          </div>

          <div className="flex justify-center gap-4 h-64 overflow-x-auto pb-4 scrollbar-hide">
            {myHand.map((card, idx) => (
              <GameCard 
                key={`${card.id}-${idx}`} 
                card={card} 
                onClick={() => isMyTurn && currentPhase === 'PLAY' && startPlay(card)}
                className={cn((!isMyTurn || currentPhase !== 'PLAY') && "opacity-40 grayscale hover:scale-100 cursor-not-allowed")}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dialog Causo */}
      <Dialog open={showCausoDialog} onOpenChange={setShowCausoDialog}>
        <DialogContent className="bg-ember border-gold border-2">
          <DialogHeader>
            <DialogTitle className="text-gold font-headline text-center text-2xl">O QUE VOCÊ VAI DIZER?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-xs text-center font-cinzel text-foreground/60">Escolha qual animal você vai declarar para a mesa.</p>
            <select 
              value={declaredCard?.id || ''} 
              onChange={(e) => setDeclaredCard(ANIMALS.find(a => a.id === e.target.value) || null)}
              className="w-full bg-black/40 border border-gold/30 text-gold rounded-md p-4 font-cinzel focus:ring-2 focus:ring-gold/50 outline-none"
            >
              {ANIMALS.map(a => <option key={a.id} value={a.id}>{a.glyph} {a.name} (Nível {a.level})</option>)}
            </select>
            <div className="p-4 bg-black/20 rounded-lg border border-gold/10 flex justify-between items-center">
              <span className="text-xs font-cinzel">Sua carta real: <span className="text-gold font-bold uppercase">{selectedCard?.name}</span></span>
              <Badge variant="outline" className={cn(
                "h-6 px-3",
                declaredCard?.id === selectedCard?.id ? "text-green-500 border-green-500" : "text-red-500 border-red-500"
              )}>
                {declaredCard?.id === selectedCard?.id ? "HONESTO" : "BLEFE"}
              </Badge>
            </div>
          </div>
          <DialogFooter>
            <Button 
              className="bg-terra hover:bg-terra/90 text-white font-headline w-full py-6 text-xl" 
              onClick={playCard} 
              disabled={isCausoLoading}
            >
              {isCausoLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  INSPIRANDO O CAUSO...
                </>
              ) : "CONTAR CAUSO"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
