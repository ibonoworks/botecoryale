
'use client';

import { useSearchParams } from 'next/navigation';
import { GameRoom } from '@/components/game/GameRoom';
import { Suspense } from 'react';

function PlayContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session');

  if (!sessionId) {
    return (
      <div className="flex items-center justify-center min-h-screen boteco-gradient">
        <div className="text-gold font-headline text-2xl">Mesa não encontrada...</div>
      </div>
    );
  }

  return (
    <div className="bg-ember min-h-screen">
      <GameRoom sessionId={sessionId} />
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<div className="boteco-gradient min-h-screen" />}>
      <PlayContent />
    </Suspense>
  );
}
