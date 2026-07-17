// ============================================================================
// engine/difficulty.ts
// Config de dificuldade. Afeta força inimiga, rerolls, recompensas, escala de
// boss e frequência de eventos aleatórios.
// ============================================================================

export type Difficulty = "Rookie" | "Veteran" | "Champion" | "Nightmare";

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  blurb: string;
  enemyPowerMult: number; // multiplicador de força inimiga por fase
  bossPowerMult: number; // multiplicador extra na fase de boss
  draftRerolls: number; // rerolls disponíveis no draft
  startingCredits: number;
  rewardMult: number; // escala das recompensas
  eventChance: number; // 0–1: chance de evento entre batalhas
  stages: number; // batalhas até a grande final (inclui boss)
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  Rookie: {
    id: "Rookie",
    label: "Rookie",
    blurb: "Para aprender o jogo. Inimigos fracos, recursos generosos.",
    enemyPowerMult: 0.9,
    bossPowerMult: 1.1,
    draftRerolls: 4,
    startingCredits: 500,
    rewardMult: 1.25,
    eventChance: 0.4,
    stages: 6,
  },
  Veteran: {
    id: "Veteran",
    label: "Veteran",
    blurb: "O desafio equilibrado. A experiência padrão.",
    enemyPowerMult: 1.0,
    bossPowerMult: 1.2,
    draftRerolls: 3,
    startingCredits: 350,
    rewardMult: 1.0,
    eventChance: 0.5,
    stages: 7,
  },
  Champion: {
    id: "Champion",
    label: "Champion",
    blurb: "Inimigos fortes, poucos recursos. Cada escolha importa.",
    enemyPowerMult: 1.12,
    bossPowerMult: 1.3,
    draftRerolls: 2,
    startingCredits: 250,
    rewardMult: 0.85,
    eventChance: 0.6,
    stages: 8,
  },
  Nightmare: {
    id: "Nightmare",
    label: "Nightmare",
    blurb: "Dream teams desde cedo. Só os melhores rosters sobrevivem.",
    enemyPowerMult: 1.25,
    bossPowerMult: 1.45,
    draftRerolls: 1,
    startingCredits: 150,
    rewardMult: 0.7,
    eventChance: 0.7,
    stages: 9,
  },
};

export const DIFFICULTY_LIST: DifficultyConfig[] = [
  DIFFICULTIES.Rookie,
  DIFFICULTIES.Veteran,
  DIFFICULTIES.Champion,
  DIFFICULTIES.Nightmare,
];
