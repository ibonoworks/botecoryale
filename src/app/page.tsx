
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BookOpen } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');
  const bgImage = PlaceHolderImages.find(img => img.id === 'boteco-bg')?.imageUrl;

  const createRoom = () => {
    const newCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    router.push(`/play?session=${newCode}`);
  };

  const joinRoom = () => {
    if (roomCode.trim()) {
      router.push(`/play?session=${roomCode.toUpperCase()}`);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Hero Background */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-[20s] hover:scale-110"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-ember via-ember/80 to-transparent" />

      {/* Content */}
      <div className="relative z-20 flex flex-col items-center justify-center min-h-screen px-4 py-20 text-center max-w-4xl mx-auto">
        <p className="text-gold font-cinzel tracking-[0.3em] uppercase text-xs mb-4 opacity-80">
          Cervejaria Brasiliano & Ludus Arcanum apresentam
        </p>
        
        <h1 className="text-6xl md:text-9xl text-white font-headline leading-none mb-2 drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)]">
          TRAPAÇA<br/><span className="text-terra">&</span> SABOR
        </h1>
        
        <p className="text-xl md:text-2xl text-gold/90 font-cinzel italic mb-12 max-w-2xl drop-shadow-lg">
          "No boteco da Brasiliano, todo animal tem um Causo pra contar e uma carta pra esconder."
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-lg mb-8">
          <Card className="bg-ember/40 border-gold/30 backdrop-blur-md hover:bg-ember/60 transition-colors">
            <CardContent className="p-8 flex flex-col gap-4">
              <h2 className="text-gold font-headline text-xl">NOVA MESA</h2>
              <p className="text-xs text-foreground/70 font-body">Crie um boteco privado para seus parceiros de copo.</p>
              <Button 
                onClick={createRoom}
                className="w-full bg-terra hover:bg-terra/90 text-white font-headline text-lg py-6"
              >
                ABRIR CONTA
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-ember/40 border-gold/30 backdrop-blur-md hover:bg-ember/60 transition-colors">
            <CardContent className="p-8 flex flex-col gap-4">
              <h2 className="text-gold font-headline text-xl">ENTRAR NA RODA</h2>
              <p className="text-xs text-foreground/70 font-body">Digite o código da mesa para se juntar aos amigos.</p>
              <Input 
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="CÓDIGO Ex: AB123" 
                className="bg-transparent border-gold/20 text-gold font-cinzel text-center uppercase" 
              />
              <Button 
                variant="outline" 
                onClick={joinRoom}
                disabled={!roomCode}
                className="w-full border-gold text-gold hover:bg-gold hover:text-ember font-headline text-lg py-6"
              >
                SENTAR À MESA
              </Button>
            </CardContent>
          </Card>
        </div>

        <Link href="/regras">
          <Button variant="ghost" className="text-gold hover:text-white flex gap-2 font-cinzel uppercase tracking-widest text-xs">
            <BookOpen className="w-4 h-4" />
            Como Jogar (2-10 Jogadores)
          </Button>
        </Link>

        <div className="mt-16 flex gap-8 text-gold/40 font-cinzel text-[10px] tracking-widest uppercase">
          <span>2–10 JOGADORES</span>
          <span>15–45 MINUTOS</span>
          <span>10 ANIMAIS</span>
        </div>
      </div>

      {/* Footer Accents */}
      <div className="absolute bottom-0 w-full h-1 bg-gradient-to-r from-terra via-gold to-terra opacity-50" />
    </main>
  );
}
