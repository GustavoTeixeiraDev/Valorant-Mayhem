// ============================================================================
// domain/types.ts
// Contratos puros do domínio. Nenhuma dependência de React ou do engine.
// Toda a lógica de jogo é construída sobre estes tipos.
// ============================================================================

export type Role = "Duelist" | "Initiator" | "Controller" | "Sentinel" | "Flex";

export const ROLES: Role[] = [
  "Duelist",
  "Initiator",
  "Controller",
  "Sentinel",
  "Flex",
];

export type Region = "Americas" | "EMEA" | "Pacific" | "China";

export type MapName =
  | "Bind"
  | "Split"
  | "Lotus"
  | "Ascent"
  | "Haven"
  | "Sunset"
  | "Pearl"
  | "Fracture";

export const MAP_NAMES: MapName[] = [
  "Bind",
  "Split",
  "Lotus",
  "Ascent",
  "Haven",
  "Sunset",
  "Pearl",
  "Fracture",
];

// Anos de Valorant Champions representados no dataset.
export type ChampionsYear = 2021 | 2022 | 2023 | 2024;

// IDs de traits. String literal union para segurança de tipo em todo o engine.
export type TraitId =
  | "ice_veins"
  | "lan_monster"
  | "mastermind"
  | "timeout_genius"
  | "leader"
  | "flex_god"
  | "anchor"
  | "entry_king"
  | "clutch_minister"
  | "aim_god"
  | "veteran"
  | "rookie_phenom";

// ---------------------------------------------------------------------------
// Estatísticas do jogador (0–100). Base curada; modificáveis em runtime.
// ---------------------------------------------------------------------------
export interface PlayerStats {
  mechanics: number;
  aim: number;
  entry: number;
  clutch: number;
  utility: number;
  communication: number;
  leadership: number;
  experience: number;
  consistency: number;
}

export type StatKey = keyof PlayerStats;

export const STAT_KEYS: StatKey[] = [
  "mechanics",
  "aim",
  "entry",
  "clutch",
  "utility",
  "communication",
  "leadership",
  "experience",
  "consistency",
];

// Nota do jogador por mapa (0–100). Mapas ausentes usam um default neutro.
export type MapRatings = Partial<Record<MapName, number>>;

// ---------------------------------------------------------------------------
// Dados brutos (seed). São hidratados em instâncias de Player.
// ---------------------------------------------------------------------------
export interface PlayerData {
  id: string;
  name: string;
  team: string;
  year: ChampionsYear;
  role: Role;
  secondaryRoles?: Role[]; // roles que o jogador consegue flexar
  region: Region;
  overall: number; // rating curado base (0–100)
  stats: PlayerStats;
  mapRatings: MapRatings;
  traits: TraitId[];
  championWinner: boolean; // venceu um Valorant Champions
  mvp: boolean; // foi MVP de um Champions
}

// Modificador de estatística aplicado durante a run (recompensas, eventos).
export interface StatModifier {
  id: string;
  source: string; // ex.: "Bootcamp", "Reward: Aim Training"
  stat: StatKey | "overall";
  amount: number; // pode ser negativo (lesão, meta shift)
}
