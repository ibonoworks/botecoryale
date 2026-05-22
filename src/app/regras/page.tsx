
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { ArrowLeft, Beer, Swords, UserCheck, ShieldAlert } from 'lucide-react';

export default function RegrasPage() {
  return (
    <main className="min-h-screen boteco-gradient p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-8">
        <Link href="/">
          <Button variant="ghost" className="text-gold hover:text-white mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> VOLTAR AO BALCÃO
          </Button>
        </Link>

        <h1 className="text-5xl md:text-7xl text-white font-headline text-center mb-8">MANUAL DO BOTECO</h1>

        <Card className="bg-ember/60 border-gold/30 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-gold font-headline flex items-center gap-3">
              <Swords className="text-terra" /> DUELO (2 JOGADORES)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-foreground/90 font-body">
            <p>No duelo, a tensão é constante. Não há para onde fugir nem outros jogadores para distrair. É você, seu oponente e a garrafa de cerveja.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gold/5 p-4 rounded-lg border border-gold/10">
                <h3 className="text-gold font-bold mb-2 flex items-center gap-2"><Beer size={16}/> SETUP INICIAL</h3>
                <ul className="text-xs space-y-2 list-disc list-inside">
                  <li>Cada jogador começa com <b>2 Pontos de Vitalidade</b> (2 Copos Cheios).</li>
                  <li>Iniciam com <b>2 cartas</b> na mão.</li>
                  <li>O baralho fica no centro.</li>
                </ul>
              </div>
              <div className="bg-gold/5 p-4 rounded-lg border border-gold/10">
                <h3 className="text-gold font-bold mb-2 flex items-center gap-2"><UserCheck size={16}/> DINÂMICA DO TURNO</h3>
                <ul className="text-xs space-y-2 list-disc list-inside">
                  <li><b>Comprar:</b> Puxe uma carta do baralho (limite de 3 na mão).</li>
                  <li><b>Declarar:</b> Coloque uma carta virada para baixo e diga qual animal ela é (Pode ser mentira!).</li>
                  <li><b>Causo:</b> Conte uma história curta (1 frase) justificando aquele animal.</li>
                </ul>
              </div>
            </div>

            <Separator className="bg-gold/20" />

            <div className="space-y-4">
              <h3 className="text-gold font-headline text-xl flex items-center gap-2">
                <ShieldAlert className="text-destructive" /> O DESAFIO DA TRAPAÇA
              </h3>
              <p className="text-sm">O oponente tem duas escolhas após o seu Causo:</p>
              <ol className="list-decimal list-inside space-y-4 text-sm">
                <li>
                  <span className="font-bold text-gold italic">"Saúde!" (Aceitar):</span> 
                  A carta não é revelada. Você executa a habilidade do animal que <b>declarou</b> (mesmo se for blefe).
                </li>
                <li>
                  <span className="font-bold text-terra italic">"Trapaça!" (Desafiar):</span> 
                  A carta é revelada.
                  <ul className="ml-6 mt-2 list-disc space-y-1 text-xs">
                    <li><b>Se você mentiu:</b> Você perde 1 Vitalidade e a carta é descartada sem efeito.</li>
                    <li><b>Se você falou a verdade:</b> O oponente perde 1 Vitalidade e você executa a habilidade da carta.</li>
                  </ul>
                </li>
              </ol>
            </div>

            <div className="bg-terra/20 border border-terra/30 p-4 rounded-lg">
              <h3 className="text-white font-bold mb-1">COMO VENCER?</h3>
              <p className="text-xs">O jogo termina quando um jogador "Compra o Gelo" (fica com 0 de Vitalidade). O sobrevivente paga a conta e ganha a rodada!</p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center pb-20">
          <Link href="/play">
            <Button className="bg-terra hover:bg-terra/90 text-white font-headline text-xl px-12 py-8">
              ESTOU PRONTO PARA BEBER
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
