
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
import { Copy, Share2, Beer } from 'lucide-react';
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
    // Pega a URL atual que já contém o ?session=...
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link da Mesa Copiado!",
      description: "Abra este link em outro perfil ou aba para testar o multiplayer.",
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

  const resolveChallenge = (isTrapaca: boolean) => {
    if (!sessionRef || !session?.lastAction) return;
    const isActuallyBluffing = session.lastAction.declaredAnimalId !== session.lastAction.actualAnimalId;
    
    // Simples alternância de turno para 2 jogadores
    const nextPlayer = session.players.find((p: any) => p.uid !== session.lastAction.playerId)?.uid || user?.uid;

    updateDoc(sessionRef, { 
      phase: 'DRAW', 
      lastAction: null,
      turnPlayerId: nextPlayer
    });

    toast({
      title: isTrapaca ? "DESAFIO LANÇADO!" : "SAÚDE!",
      description: isActuallyBluffing && isTrapaca ? "O blefe foi pego!" : "A vida segue no boteco.",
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
          <Badge variant="outline" className="border-gold/30 text-gold hidden sm:flex">DECK: {session?.deckCount || 0}</Badge>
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
              <p className="text-gold font-cinzel text-sm mb-4">Esperando alguém sentar à mesa...</p>
              <Button onClick={copyRoomLink} variant="outline" className="border-gold text-gold text-xs w-full">
                <Share2 className="h-3 w-3 mr-2" /> CONVIDAR AMIGO
              </Button>
            </Card>
          )}
        </div>

        <div className="relative mt-20">
          <div className="w-56 h-72 border-2 border-dashed border-gold/20 rounded-xl flex items-center justify-center bg-ember/30">
            {currentPhase === 'CHALLENGE' ? (
              <div className="text-center p-4 animate-card-slam">
                <GameCard card={ANIMALS.find(a => a.id === session.lastAction?.declaredAnimalId)!} isFaceDown />
                <div className="mt-4 p-2 bg-black/60 rounded-lg border border-gold/10">
                  <p className="text-gold italic text-xs leading-tight">"{session.lastAction?.causo}"</p>
                </div>
              </div>
            ) : (
              <span className="text-gold/5 font-headline text-center uppercase text-4xl opacity-10">Boteco<br/>Royale</span>
            )}
          </div>
          
          {currentPhase === 'CHALLENGE' && !isMyTurn && (
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex gap-4 w-full justify-center">
              <Button onClick={() => resolveChallenge(true)} className="bg-destructive text-white font-headline px-6 py-4 rounded-full shadow-2xl">TRAPAÇA!</Button>
              <Button onClick={() => resolveChallenge(false)} className="bg-green-700 text-white font-headline px-6 py-4 rounded-full shadow-2xl">SAÚDE!</Button>
            </div>
          )}
        </div>
      </div>

      {/* Player Area */}
      <Card className={cn(
        "bg-ember/95 border-t-4 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)]",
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
                className="bg-terra hover:bg-terra/90 text-white font-headline px-10 py-6"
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
                className={cn((!isMyTurn || currentPhase !== 'PLAY') && "opacity-40 grayscale hover:scale-100")}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dialog Causo */}
      <Dialog open={showCausoDialog} onOpenChange={setShowCausoDialog}>
        <DialogContent className="bg-ember border-gold">
          <DialogHeader>
            <DialogTitle className="text-gold font-headline text-center text-xl">O QUE VOCÊ VAI DIZER?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <select 
              value={declaredCard?.id || ''} 
              onChange={(e) => setDeclaredCard(ANIMALS.find(a => a.id === e.target.value) || null)}
              className="w-full bg-black/40 border border-gold/30 text-gold rounded-md p-3 font-cinzel"
            >
              {ANIMALS.map(a => <option key={a.id} value={a.id}>{a.glyph} {a.name}</option>)}
            </select>
            <div className="p-4 bg-black/20 rounded-lg border border-gold/5 flex justify-between items-center">
              <span className="text-xs font-cinzel">Sua carta: <span className="text-gold uppercase">{selectedCard?.name}</span></span>
              <Badge variant="outline" className={cn(declaredCard?.id === selectedCard?.id ? "text-green-500 border-green-500" : "text-red-500 border-red-500")}>
                {declaredCard?.id === selectedCard?.id ? "HONESTO" : "BLEFE"}
              </Badge>
            </div>
          </div>
          <DialogFooter>
            <Button className="bg-terra text-white font-headline w-full" onClick={playCard} disabled={isCausoLoading}>
              {isCausoLoading ? "INSPIRANDO..." : "CONTAR CAUSO"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
