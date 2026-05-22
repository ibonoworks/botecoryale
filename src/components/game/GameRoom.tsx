
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { ANIMALS, AnimalCard } from '@/lib/game-data';
import { GameCard } from './GameCard';
import { VitalityMeter } from './VitalityMeter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateCauso } from '@/ai/flows/causo-ai-assistant-flow';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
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
  const { user } = useUser();
  const db = useFirestore();
  
  // Simulação de ID de sessão (em um app real viria da URL)
  const sessionId = "mesa-central-001";
  
  const sessionRef = useMemo(() => {
    if (!db) return null;
    return doc(db, 'sessions', sessionId);
  }, [db, sessionId]);

  const { data: session } = useDoc(sessionRef);

  const [phase, setPhase] = useState<GamePhase>('PLAY');
  const [myHand, setMyHand] = useState<AnimalCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<AnimalCard | null>(null);
  const [declaredCard, setDeclaredCard] = useState<AnimalCard | null>(null);
  const [isCausoLoading, setIsCausoLoading] = useState(false);
  const [showCausoDialog, setShowCausoDialog] = useState(false);
  const [showGrimoire, setShowGrimoire] = useState(false);

  useEffect(() => {
    // Inicialização local
    const initialHand = [
      ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
      ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
    ];
    setMyHand(initialHand);

    // Criar a sessão se não existir (apenas para teste de multiplayer)
    if (db && sessionRef && !session) {
      setDoc(sessionRef, {
        status: 'ACTIVE',
        phase: 'PLAY',
        players: [
          { uid: user?.uid || 'anon', name: user?.displayName || 'Você', vitality: 2, handCount: 2 },
          { uid: 'oponente', name: 'Zé do Copo', vitality: 2, handCount: 2 }
        ],
        deckCount: 60,
        lastAction: null
      }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: sessionRef.path,
          operation: 'create',
          requestResourceData: { status: 'ACTIVE' }
        }));
      });
    }
  }, [db, sessionRef, session, user]);

  const handleDraw = () => {
    if (myHand.length >= 3) return;
    const newCard = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    setMyHand([...myHand, newCard]);
    
    if (sessionRef) {
      updateDoc(sessionRef, {
        deckCount: (session?.deckCount || 60) - 1,
        phase: 'PLAY'
      });
    }
    setPhase('PLAY');
  };

  const startPlay = (card: AnimalCard) => {
    setSelectedCard(card);
    setDeclaredCard(card);
    setShowCausoDialog(true);
  };

  const playCard = async (isBluffing: boolean) => {
    setIsCausoLoading(true);
    const result = await generateCauso({
      animalName: declaredCard?.name || selectedCard!.name,
      isBluffing
    });
    
    setMyHand(prev => prev.filter(c => c.id !== selectedCard?.id));
    setPhase('CHALLENGE');
    setShowCausoDialog(false);
    setIsCausoLoading(false);

    if (sessionRef) {
      updateDoc(sessionRef, {
        phase: 'CHALLENGE',
        lastAction: {
          playerId: user?.uid || 'me',
          causo: result.causo,
          declaredAnimalId: declaredCard?.id,
          actualAnimalId: selectedCard?.id
        }
      });
    }

    toast({
      title: isBluffing ? "⚠️ Blefe Ativado!" : "✅ Jogada Honesta",
      description: result.causo,
    });
  };

  const handleTrapaca = () => {
    const isActuallyBluffing = session?.lastAction?.declaredAnimalId !== session?.lastAction?.actualAnimalId;
    
    if (isActuallyBluffing) {
      toast({ variant: "destructive", title: "TRAPAÇA CONFIRMADA!" });
      // Aqui atualizaria a vitalidade no Firestore
    } else {
      toast({ title: "ACUSAÇÃO ERRADA" });
    }
    
    if (sessionRef) {
      updateDoc(sessionRef, { phase: 'DRAW', lastAction: null });
    }
    setPhase('DRAW');
  };

  return (
    <div className="min-h-screen boteco-gradient p-4 flex flex-col gap-4">
      <div className="flex justify-between items-center bg-ember/80 border-b border-gold/20 p-3 rounded-lg backdrop-blur-sm">
        <div className="flex flex-col">
          <h1 className="text-gold font-headline text-xl">TRAPAÇA & SABOR</h1>
          <span className="text-[10px] text-terra tracking-widest font-cinzel">MESA: {sessionId}</span>
        </div>
        <div className="flex gap-4">
          <Badge variant="outline" className="border-gold/30 text-gold">DECK: {session?.deckCount || 60}</Badge>
          <Button variant="outline" size="sm" onClick={() => setShowGrimoire(true)} className="border-gold/30 text-gold">GRIMÓRIO</Button>
        </div>
      </div>

      <div className="flex-1 relative flex items-center justify-center">
        <div className="absolute top-0 w-full flex justify-center">
          <VitalityMeter level={2} playerName="OPONENTE" />
        </div>

        <div className="relative">
          <div className="w-48 h-64 border-2 border-dashed border-gold/20 rounded-xl flex items-center justify-center">
            {session?.phase === 'CHALLENGE' ? (
              <div className="text-center p-4">
                <GameCard card={ANIMALS.find(a => a.id === session.lastAction?.declaredAnimalId)!} isFaceDown />
                <p className="mt-4 text-gold italic text-sm">"{session.lastAction?.causo}"</p>
              </div>
            ) : (
              <span className="text-gold/10 font-headline text-center">PILHA DE<br/>DESCARTE</span>
            )}
          </div>
          
          {session?.phase === 'CHALLENGE' && (
            <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 flex gap-4">
              <Button onClick={handleTrapaca} className="bg-destructive text-white font-headline px-8 py-6 rounded-full shadow-lg">TRAPAÇA!</Button>
              <Button onClick={() => sessionRef && updateDoc(sessionRef, { phase: 'DRAW' })} className="bg-green-700 text-white font-headline px-8 py-6 rounded-full">SAÚDE!</Button>
            </div>
          )}
        </div>
      </div>

      <Card className="bg-ember/90 border-t-4 border-gold/50 rounded-t-3xl">
        <CardContent className="p-6">
          <div className="flex justify-between items-end mb-6">
            <VitalityMeter level={2} playerName="VOCÊ" isCurrentPlayer />
            <Badge className="bg-gold text-ember font-bold">{session?.phase || phase}</Badge>
            <Button disabled={(session?.phase || phase) !== 'DRAW'} onClick={handleDraw} className="bg-terra text-white font-headline">COMPRAR</Button>
          </div>

          <div className="flex justify-center gap-4 h-64">
            {myHand.map((card, idx) => (
              <GameCard 
                key={`${card.id}-${idx}`} 
                card={card} 
                onClick={() => (session?.phase || phase) === 'PLAY' && startPlay(card)}
                className={cn((session?.phase || phase) !== 'PLAY' && "opacity-50")}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showCausoDialog} onOpenChange={setShowCausoDialog}>
        <DialogContent className="bg-ember border-gold text-foreground">
          <DialogHeader>
            <DialogTitle className="text-gold font-headline">O QUE VOCÊ VAI DECLARAR?</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 my-4">
            <select 
              value={declaredCard?.id} 
              onChange={(e) => setDeclaredCard(ANIMALS.find(a => a.id === e.target.value) || null)}
              className="bg-ember border border-gold/30 text-gold rounded p-2"
            >
              {ANIMALS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <Badge variant="outline" className={cn("flex items-center justify-center", declaredCard?.id === selectedCard?.id ? "border-green-500 text-green-500" : "border-red-500 text-red-500")}>
              {declaredCard?.id === selectedCard?.id ? "HONESTO" : "BLEFE"}
            </Badge>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowCausoDialog(false)}>CANCELAR</Button>
            <Button className="bg-terra text-white" onClick={() => playCard(declaredCard?.id !== selectedCard?.id)} disabled={isCausoLoading}>
              {isCausoLoading ? "CRIANDO CAUSO..." : "JOGAR CARTA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
