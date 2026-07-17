// ============================================================================
// data/maps.ts
// Seed dos mapas. Vieses e stats favorecidas usados pelo engine de simulação.
// ============================================================================

import { GameMap, GameMapData } from "@/domain";

const MAP_DATA: GameMapData[] = [
  {
    name: "Bind",
    attackSided: true,
    defenseSided: false,
    favoredStats: ["utility", "entry"],
    vibe: "Teleportes e execuções rápidas de utilidade.",
  },
  {
    name: "Split",
    attackSided: false,
    defenseSided: true,
    favoredStats: ["consistency", "utility"],
    vibe: "Corredores apertados; defesa e controle de mapa dominam.",
  },
  {
    name: "Lotus",
    attackSided: true,
    defenseSided: false,
    favoredStats: ["mechanics", "entry"],
    vibe: "Três sites e portas giratórias; rotações agressivas.",
  },
  {
    name: "Ascent",
    attackSided: false,
    defenseSided: true,
    favoredStats: ["aim", "leadership"],
    vibe: "Mid é rei; duelos de mira e chamadas de meio.",
  },
  {
    name: "Haven",
    attackSided: true,
    defenseSided: false,
    favoredStats: ["communication", "utility"],
    vibe: "Três bomb sites exigem coordenação total.",
  },
  {
    name: "Sunset",
    attackSided: false,
    defenseSided: false,
    favoredStats: ["aim", "clutch"],
    vibe: "Equilibrado e duelístico; brigas de mid decisivas.",
  },
  {
    name: "Pearl",
    attackSided: false,
    defenseSided: true,
    favoredStats: ["utility", "consistency"],
    vibe: "Longas linhas de visão; defesa metódica.",
  },
  {
    name: "Fracture",
    attackSided: true,
    defenseSided: false,
    favoredStats: ["entry", "communication"],
    vibe: "Ataque pelos dois lados; caos coordenado.",
  },
];

export const MAPS: GameMap[] = MAP_DATA.map((d) => new GameMap(d));

export const MAP_BY_NAME = new Map(MAPS.map((m) => [m.name, m]));
