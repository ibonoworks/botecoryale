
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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Copy, Share2 } from 'lucide-react';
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

  const { data: session } = useDoc(sessionRef);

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

  // Lógica de entrada na mesa
  useEffect(() => {
    if (db && sessionRef && user) {
      if (!session) {
        // Criar nova sessão se não existir
        setDoc(sessionRef, {
          status: 'ACTIVE',
          phase: 'DRAW',
          players: [
            { uid: user.uid, name: 'Dono da Mesa', vitality: 2, handCount: 2 }
          ],
          deckCount: 60,
          lastAction: null,
          turnPlayerId: user.uid
        }).catch((e) => {
          console.error(e);
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: sessionRef.path,
            operation: 'create',
            requestResourceData: { status: 'ACTIVE' }
          }));
        });
      } else {
        // Verificar se eu já estou na mesa, senão entrar
        const isAlreadyIn = session.players?.some((p: any) => p.uid === user.uid);
        if (!isAlreadyIn && session.players?.length < 10) {
          updateDoc(sessionRef, {
            players: arrayUnion({ 
              uid: user.uid, 
              name: `Cliente #${session.players.length + 1}`, 
              vitality: 2, 
              handCount: 2 
            })
          });
        }
      }
    }
  }, [db, sessionRef, session, user]);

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
      title: "Link Copiado!",
      description: "Mande para um amigo e peça para ele abrir em uma ABA ANÔNIMA.",
    });
  };

  const playCard = async () => {
    if (!sessionRef || !selectedCard || !declaredCard || !user) return;
    
    setIsCausoLoading(true);
    const isBluffing = declaredCard.id !== selectedCard.id;
    
    const result = await generateCauso({
      animalName: declaredCard.name,
      isBluffing
    });
    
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

    toast({
      title: isBluffing ? "⚠️ Blefe Ativado!" : "✅ Jogada Honesta",
      description: result.causo,
    });
  };

  const resolveChallenge = (isTrapaca: boolean) => {
    if (!sessionRef || !session?.lastAction) return;

    const isActuallyBluffing = session.lastAction.declaredAnimalId !== session.lastAction.actualAnimalId;
    
    if (isTrapaca) {
      if (isActuallyBluffing) {
        toast({ variant: "destructive", title: "TRAPAÇA CONFIRMADA! Oponente perde vida." });
      } else {
        toast({ title: "ACUSAÇÃO ERRADA! Você perde vida." });
      }
    } else {
      toast({ title: "SAÚDE! A habilidade é executada." });
    }
    
    // Simples lógica de troca de turno
    const nextPlayer = session.players.find((p: any) => p.uid !== session.lastAction.playerId)?.uid || user?.uid;

    updateDoc(sessionRef, { 
      phase: 'DRAW', 
      lastAction: null,
      turnPlayerId: nextPlayer
    });
  };

  const currentPhase = session?.phase || 'LOBBY';
  const isMyTurn = session?.turnPlayerId === user?.uid;
  const myPlayerInfo = session?.players?.find((p: any) => p.uid === user?.uid);
  const opponents = session?.players?.filter((p: any) => p.uid !== user?.uid) || [];

  return (
    <div className="min-h-screen boteco-gradient p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-ember/80 border-b border-gold/20 p-3 rounded-lg backdrop-blur-sm">
        <div className="flex flex-col">
          <h1 className="text-gold font-headline text-xl">TRAPAÇA & SABOR</h1>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-terra tracking-widest font-cinzel">MESA: {sessionId}</span>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-4 w-4 text-gold/50 hover:text-gold" 
              onClick={copyRoomLink}
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <div className="flex gap-4">
          <Badge variant="outline" className="border-gold/30 text-gold hidden sm:flex">DECK: {session?.deckCount || 0}</Badge>
          <Badge className="bg-terra text-white font-headline">{currentPhase}</Badge>
        </div>
      </div>

      {/* Play Area */}
      <div className="flex-1 relative flex items-center justify-center">
        {/* Oponentes no topo */}
        <div className="absolute top-0 w-full flex justify-center gap-8">
          {opponents.map((opp: any) => (
            <VitalityMeter key={opp.uid} level={opp.vitality} playerName={opp.name} />
          ))}
          {opponents.length === 0 && (
            <div className="flex flex-col items-center gap-4">
              <div className="text-gold/40 font-cinzel text-xs animate-pulse">Aguardando parceiros de copo...</div>
              <Button 
                variant="outline" 
                size="sm" 
                className="border-gold/30 text-gold text-[10px]"
                onClick={copyRoomLink}
              >
                <Share2 className="h-3 w-3 mr-2" /> COPIAR LINK PARA AMIGO
              </Button>
            </div>
          )}
        </div>

        <div className="relative">
          <div className="w-56 h-72 border-2 border-dashed border-gold/20 rounded-xl flex items-center justify-center bg-ember/30">
            {currentPhase === 'CHALLENGE' ? (
              <div className="text-center p-4 animate-card-slam">
                <GameCard card={ANIMALS.find(a => a.id === session.lastAction?.declaredAnimalId)!} isFaceDown />
                <div className="mt-4 p-2 bg-black/40 rounded-lg border border-gold/10">
                  <p className="text-gold italic text-xs">"{session.lastAction?.causo}"</p>
                  <p className="text-[8px] text-white/50 mt-1 uppercase">Dito por {session.players?.find((p:any) => p.uid === session.lastAction?.playerId)?.name}</p>
                </div>
              </div>
            ) : (
              <span className="text-gold/5 font-headline text-center uppercase tracking-tighter text-4xl opacity-20">Boteco<br/>Royale</span>
            )}
          </div>
          
          {currentPhase === 'CHALLENGE' && session.lastAction?.playerId !== user?.uid && (
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex gap-4 w-full justify-center">
              <Button onClick={() => resolveChallenge(true)} className="bg-destructive hover:bg-destructive/90 text-white font-headline px-6 py-4 rounded-full shadow-2xl">TRAPAÇA!</Button>
              <Button onClick={() => resolveChallenge(false)} className="bg-green-700 hover:bg-green-600 text-white font-headline px-6 py-4 rounded-full shadow-2xl">SAÚDE!</Button>
            </div>
          )}
        </div>
      </div>

      {/* Player Hand & Controls */}
      <Card className={cn(
        "bg-ember/90 border-t-4 rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)] transition-colors",
        isMyTurn ? "border-gold/50" : "border-muted/20 opacity-90"
      )}>
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <VitalityMeter level={myPlayerInfo?.vitality ?? 2} playerName="VOCÊ" isCurrentPlayer />
            <div className="flex flex-col items-center gap-1">
              {isMyTurn && <span className="text-[10px] text-gold animate-bounce font-headline uppercase">Sua Vez!</span>}
              <Button 
                disabled={!isMyTurn || currentPhase !== 'DRAW' || myHand.length >= 3} 
                onClick={handleDraw} 
                className="bg-terra hover:bg-terra/90 text-white font-headline px-8 py-6 text-lg"
              >
                COMPRAR
              </Button>
            </div>
          </div>

          <div className="flex justify-center gap-4 h-64 overflow-x-auto pb-2 scrollbar-hide">
            {myHand.map((card, idx) => (
              <GameCard 
                key={`${card.id}-${idx}`} 
                card={card} 
                onClick={() => isMyTurn && currentPhase === 'PLAY' && startPlay(card)}
                className={cn((!isMyTurn || currentPhase !== 'PLAY') && "opacity-50 grayscale-[0.5] hover:scale-100 cursor-not-allowed")}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Causo Dialog */}
      <Dialog open={showCausoDialog} onOpenChange={setShowCausoDialog}>
        <DialogContent className="bg-ember border-gold text-foreground">
          <DialogHeader>
            <DialogTitle className="text-gold font-headline text-center text-2xl">A HORA DO CAUSO</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 my-4">
            <div className="space-y-2">
              <label className="text-xs text-gold/60 uppercase font-cinzel">Animal que você vai declarar:</label>
              <select 
                value={declaredCard?.id || ''} 
                onChange={(e) => setDeclaredCard(ANIMALS.find(a => a.id === e.target.value) || null)}
                className="w-full bg-ember/50 border border-gold/30 text-gold rounded-md p-3 font-cinzel outline-none focus:ring-1 focus:ring-gold"
              >
                {ANIMALS.map(a => <option key={a.id} value={a.id}>{a.glyph} {a.name}</option>)}
              </select>
            </div>

            <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg border border-gold/5">
              <span className="text-sm font-cinzel">Sua carta real: <span className="text-gold">{selectedCard?.name}</span></span>
              <Badge variant="outline" className={cn(
                "h-8 px-4",
                declaredCard?.id === selectedCard?.id ? "border-green-500 text-green-500" : "border-red-500 text-red-500"
              )}>
                {declaredCard?.id === selectedCard?.id ? "HONESTO" : "BLEFE"}
              </Badge>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setShowCausoDialog(false)} className="text-gold/60">DESISTIR</Button>
            <Button 
              className="bg-terra hover:bg-terra/90 text-white font-headline flex-1" 
              onClick={playCard} 
              disabled={isCausoLoading}
            >
              {isCausoLoading ? "CRIANDO CAUSO..." : "CONTAR CAUSO"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
