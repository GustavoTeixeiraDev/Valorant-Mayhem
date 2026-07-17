// ============================================================================
// engine/events.ts
// Eventos aleatórios entre batalhas. Cada opção aplica RunEffects PERMANENTES.
// Bootcamp, Coach Meeting, Meta Shift, Player Injury, Analyst Review, etc.
// ============================================================================

import { RunEffect } from "./effects";
import { RNG } from "./rng";

export interface EventOption {
  label: string;
  description: string;
  effects: RunEffect[];
}

export interface GameEvent {
  id: string;
  title: string;
  icon: string;
  description: string;
  options: EventOption[];
}

export const EVENT_POOL: GameEvent[] = [
  {
    id: "bootcamp",
    title: "Bootcamp",
    icon: "🏋️",
    description:
      "A org marca uma semana intensiva. Onde o time deve focar o treino?",
    options: [
      {
        label: "Treino de mira",
        description: "Todos ganham aim, mas o cansaço reduz a consistência.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "aim", amount: 4, source: "Bootcamp" },
          { type: "stat", target: { kind: "all" }, stat: "consistency", amount: -1, source: "Bootcamp" },
        ],
      },
      {
        label: "Treino tático",
        description: "Foco em utilidade e comunicação do time.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "utility", amount: 3, source: "Bootcamp" },
          { type: "stat", target: { kind: "all" }, stat: "communication", amount: 3, source: "Bootcamp" },
        ],
      },
    ],
  },
  {
    id: "coach_meeting",
    title: "Reunião com o Coach",
    icon: "🧑‍🏫",
    description: "O coach quer definir a identidade do time para o próximo palco.",
    options: [
      {
        label: "Jogo agressivo",
        description: "Prioriza entradas: entry e mechanics sobem.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "entry", amount: 3, source: "Coach" },
          { type: "stat", target: { kind: "all" }, stat: "mechanics", amount: 2, source: "Coach" },
        ],
      },
      {
        label: "Jogo de controle",
        description: "Foco em rounds no relógio: liderança e experiência sobem.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "leadership", amount: 3, source: "Coach" },
          { type: "stat", target: { kind: "all" }, stat: "experience", amount: 2, source: "Coach" },
        ],
      },
    ],
  },
  {
    id: "meta_shift",
    title: "Meta Shift",
    icon: "🔄",
    description:
      "Um patch muda o meta. O time se adapta — mas nem todos gostam da mudança.",
    options: [
      {
        label: "Abraçar o novo meta",
        description: "+overall geral, custa alguns créditos de re-treino.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "overall", amount: 2, source: "Meta Shift" },
          { type: "credits", amount: -60 },
        ],
      },
      {
        label: "Manter o estilo",
        description: "Economiza créditos, mas o time fica levemente defasado.",
        effects: [
          { type: "credits", amount: 40 },
          { type: "stat", target: { kind: "all" }, stat: "overall", amount: -1, source: "Meta Shift" },
        ],
      },
    ],
  },
  {
    id: "player_injury",
    title: "Lesão de Jogador",
    icon: "🤕",
    description:
      "Um jogador sente dores por overtraining. Como a comissão reage?",
    options: [
      {
        label: "Descanso forçado",
        description: "Um jogador perde consistência agora, mas o time recupera moral.",
        effects: [
          { type: "stat", target: { kind: "random" }, stat: "consistency", amount: -3, source: "Lesão" },
          { type: "heal", amount: 25 },
        ],
      },
      {
        label: "Jogar na dor",
        description: "Ganha experiência de palco, mas perde moral.",
        effects: [
          { type: "stat", target: { kind: "random" }, stat: "experience", amount: 4, source: "Lesão" },
          { type: "heal", amount: -15 },
        ],
      },
    ],
  },
  {
    id: "analyst_review",
    title: "Analyst Review",
    icon: "📊",
    description:
      "O analista revisou os VODs adversários. Onde aplicar os insights?",
    options: [
      {
        label: "Explorar fraquezas",
        description: "Ganha rerolls para o próximo draft/loja.",
        effects: [{ type: "rerolls", amount: 2 }],
      },
      {
        label: "Corrigir os próprios erros",
        description: "Time todo ganha consistência.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "consistency", amount: 3, source: "Analyst" },
        ],
      },
    ],
  },
  {
    id: "mental_boost",
    title: "Mental Boost",
    icon: "🧘",
    description: "Sessão com o psicólogo esportivo antes da fase decisiva.",
    options: [
      {
        label: "Trabalhar o clutch",
        description: "Time todo ganha clutch.",
        effects: [
          { type: "stat", target: { kind: "all" }, stat: "clutch", amount: 3, source: "Mental" },
        ],
      },
      {
        label: "Recuperar a confiança",
        description: "Restaura moral e aumenta o teto de moral.",
        effects: [
          { type: "heal", amount: 20 },
          { type: "maxHeal", amount: 10 },
        ],
      },
    ],
  },
];

/** Sorteia um evento do pool. */
export function rollEvent(rng: RNG): GameEvent {
  return rng.pick(EVENT_POOL);
}

/** Decide se um evento acontece nesta transição, dado o eventChance. */
export function shouldTriggerEvent(chance: number, rng: RNG): boolean {
  return rng.next() < chance;
}
