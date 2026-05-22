
export type AnimalLevel = 1 | 2 | 3 | 4 | 5;

export interface AnimalCard {
  id: string;
  name: string;
  nick: string;
  level: AnimalLevel;
  glyph: string;
  type: 'util' | 'atk' | 'def' | 'solar' | 'ludica' | 'selvagem';
  ability: string;
  sideEffect: string;
  defaultCauso: string;
  points: number;
}

export const ANIMALS: AnimalCard[] = [
  {
    id: 'prea',
    name: 'Preá',
    nick: 'O Fofoqueiro',
    level: 1,
    glyph: '🐀',
    type: 'util',
    ability: 'Peça para ver a mão de um jogador. Ele mostra. Você guarda a informação.',
    sideEffect: 'Se ele declarar suspeita antes da próxima rodada, você perde a vez.',
    defaultCauso: 'Eu vi ele pegando a última... mas juro que não conto!',
    points: 1
  },
  {
    id: 'tamandua',
    name: 'Tamanduá',
    nick: 'O Língua Comprida',
    level: 1,
    glyph: '🐜',
    type: 'util',
    ability: 'Puxe qualquer carta do descarte (não do turno atual).',
    sideEffect: 'Se for nível 3 ou maior, todo mundo ri — você perde a vez.',
    defaultCauso: 'Lá ele... de novo no lixo dos outros?',
    points: 1
  },
  {
    id: 'quati',
    name: 'Quati',
    nick: 'O Mão Leve',
    level: 2,
    glyph: '🦝',
    type: 'atk',
    ability: 'Roube 1 carta aleatória de um jogador à sua escolha.',
    sideEffect: 'Se for pego, devolve a carta + perde a vez.',
    defaultCauso: 'Essa cerveja? É minha uai... comprei agora.',
    points: 2
  },
  {
    id: 'bugio',
    name: 'Bugio',
    nick: 'O Berrador',
    level: 2,
    glyph: '🐒',
    type: 'ludica',
    ability: 'Imite um som de animal. Quem rir perde 1 carta de vitalidade.',
    sideEffect: 'Se ninguém rir em 5 segundos, você perde a vez.',
    defaultCauso: 'UUUUUH... QUEM NÃO BEBE, TÁ FORA!',
    points: 2
  },
  {
    id: 'capivara',
    name: 'Capivara',
    nick: 'O Resistentão',
    level: 3,
    glyph: '🦛',
    type: 'def',
    ability: 'Fique imune a ataques e roubos até o seu próximo turno.',
    sideEffect: 'Enquanto imune, não pode atacar nem roubar.',
    defaultCauso: 'Tô de boa, tô na minha... respeita a capivara.',
    points: 3
  },
  {
    id: 'jacare',
    name: 'Jacaré',
    nick: 'O Mordedor',
    level: 3,
    glyph: '🐊',
    type: 'atk',
    ability: 'O alvo perde 1 carta de vitalidade.',
    sideEffect: 'Não pode atacar jogador em Alerta enquanto houver 4+ jogadores.',
    defaultCauso: 'É nóis... vai com Deus, parceiro.',
    points: 3
  },
  {
    id: 'sapo',
    name: 'Sapo',
    nick: 'O Cururu',
    level: 4,
    glyph: '🐸',
    type: 'atk',
    ability: 'Pule o turno de qualquer jogador OU redirecione um ataque.',
    sideEffect: 'Se usado contra você: vira "Príncipe" — ganha 1 Curinga.',
    defaultCauso: 'Sapo não pula por acaso... pula porque sabe onde cai.',
    points: 4
  },
  {
    id: 'lobo-guara',
    name: 'Lobo-Guará',
    nick: 'O Leal',
    level: 4,
    glyph: '🐺',
    type: 'util',
    ability: 'Declare um parceiro. Troquem 1 carta por rodada.',
    sideEffect: 'Se um for eliminado, o outro perde 1 carta imediatamente.',
    defaultCauso: 'Fecha comigo que a grade é nossa.',
    points: 4
  },
  {
    id: 'sussuarana',
    name: 'Sussuarana',
    nick: 'A Olho Grande',
    level: 5,
    glyph: '🐆',
    type: 'atk',
    ability: 'Revele a mão de um jogador. Pegue a carta de menor nível.',
    sideEffect: 'Se a vítima tiver a Capivara imune, você perde a vez.',
    defaultCauso: 'Sussuarana bebe, mas não paga... e ainda leva a sua.',
    points: 5
  },
  {
    id: 'terroir',
    name: 'Mestre do Terroir',
    nick: 'O Selvagem',
    level: 5,
    glyph: '🌿',
    type: 'util',
    ability: 'Na contagem final, esta carta vale 10 pontos.',
    sideEffect: 'Qualquer jogador pode gritar "DESAFIO AO TERROIR!".',
    defaultCauso: 'Essa é selvagem, meu filho... não se faz em qualquer lugar.',
    points: 10
  }
];

export const EVENTS = [
  { id: 'ze', name: 'Chegou um Zé', effect: 'Gira o Casco — inverte a ordem da mesa.', icon: '🔄' },
  { id: 'azedou', name: 'Cerveja Azedou', effect: 'Quem tiver carta de Nível 5 perde 1 vitalidade.', icon: '🍺' },
  { id: 'saci', name: 'Rodada do Saci', effect: 'Todos passam 1 carta da mão para a direita.', icon: '🔀' },
  { id: 'bicheiro', name: 'Bicheiro na Área', effect: 'Todos apostam 1 carta virada. Role o dado.', icon: '💰' }
];
