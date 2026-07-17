// ============================================================================
// ui/playerImage.ts
// Sistema de imagem dos jogadores. Sem fotos reais no repo (direitos autorais),
// então geramos avatares estilizados por role. Para usar fotos reais, coloque
// os arquivos em public/players/ e registre o id em PLAYERS_WITH_IMAGE.
//
//   public/players/<id>.jpg        -> retrato (miniatura do card)
//   public/players/<id>-pose.jpg   -> pose (imagem grande do lightbox)
// ============================================================================

import { ROLE_HEX } from "./theme";
import { Role } from "@/domain";

// IDs de jogadores que possuem foto real em public/players/. Vazio por padrão.
// Adicione aqui (ex.: "aspas-loud-2022") ao colocar os arquivos.
export const PLAYERS_WITH_IMAGE = new Set<string>([]);

export function hasRealImage(id: string): boolean {
  return PLAYERS_WITH_IMAGE.has(id);
}

export function portraitSrc(id: string): string {
  return `/players/${id}.jpg`;
}

export function poseSrc(id: string): string {
  return `/players/${id}-pose.jpg`;
}

// Iniciais para o avatar (2 caracteres a partir do nome).
export function initials(name: string): string {
  const clean = name.replace(/[^A-Za-z0-9]/g, "");
  return (clean.slice(0, 2) || "??").toUpperCase();
}

/**
 * Avatar SVG determinístico como data URI. Gradiente na cor da role + iniciais.
 * `size="hero"` gera uma versão maior/estilizada para o lightbox.
 */
export function avatarDataUri(
  name: string,
  role: Role,
  size: "thumb" | "hero" = "thumb"
): string {
  const color = ROLE_HEX[role];
  const dim = size === "hero" ? 420 : 200;
  const fontSize = size === "hero" ? 180 : 88;
  const gid = `g${role}`;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}"/>
      <stop offset="0.55" stop-color="#141e2b"/>
      <stop offset="1" stop-color="#0a0e14"/>
    </linearGradient>
  </defs>
  <rect width="${dim}" height="${dim}" fill="url(#${gid})"/>
  <circle cx="${dim / 2}" cy="${dim * 0.86}" r="${dim * 0.34}" fill="${color}" fill-opacity="0.18"/>
  <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle"
    font-family="Rajdhani, Oswald, sans-serif" font-weight="700"
    font-size="${fontSize}" fill="#ffffff" fill-opacity="0.94"
    letter-spacing="2">${initials(name)}</text>
</svg>`.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
