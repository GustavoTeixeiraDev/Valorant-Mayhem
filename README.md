# Valorant Champions Mayhem

Roguelike **roster builder** inspirado no Loldle Worlds Mayhem — mas com fluxo
próprio. Você monta um time usando **apenas jogadores que disputaram o Valorant
Champions**, batalha por fases, evolui o roster com recompensas e eventos, encara
o boss da Grande Final e desbloqueia o **Endless** contra dream teams.

## Como rodar

Requer Node.js 20+ (instalado: v24).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build de produção (typecheck + bundle)
npm run typecheck  # só checagem de tipos
npx vite-node scripts/smoke.mts   # smoke test headless da lógica de jogo
```

## Arquitetura

O princípio central: **toda regra de jogo é TypeScript puro, desacoplado do
React**. A UI só lê estado e dispara ações — nunca calcula regra de jogo.

```
src/
├─ domain/    Models ricos com métodos (Player, Team, Trait, GameMap). Sem React.
│             Player.getOverall(), Team.calculateSynergy(), Trait.evaluate()...
├─ engine/    Funções puras: simulação de partida, draft, dificuldade, eventos,
│             recompensas, geração de inimigos, RNG seedável. Sem React, sem estado.
├─ data/      Seed curado: jogadores reais de Champions, times, mapas. Hidrata Players.
├─ state/     Máquina de estado da run (Zustand): fases MENU→DRAFT→BATTLE→…→ENDLESS.
└─ ui/        React + Framer Motion. screens/ (uma por fase) + components/ + theme.
```

Fluxo de dados: `data` (bruto) → instâncias `domain` → `engine` calcula →
`state` guarda a run → `ui` renderiza.

### Simulação de partida (nunca aleatoriedade pura)

O score de batalha é **calculado**, com breakdown transparente na UI:
`overall + balanço de roles + domínio de mapa + traits + experiência/comunicação
+ sinergia + aura de campeão + pequena aleatoriedade seedável (~±5%)`. A mesma
seed reproduz a mesma run (RNG mulberry32 em `engine/rng.ts`).

### Sistema de traits (lógica, não só texto)

Cada trait em `domain/Trait.ts` tem um `evaluate(ctx)` que lê o contexto de
batalha e contribui pontos. Ex.: **Ice Veins** performa melhor perdendo/em boss;
**LAN Monster** cresce por fase; **Mastermind** amplifica a utilidade do time;
**Flex God** remove a penalidade de off-role.

## Notas de balanço (v0.1)

- Ratings dos jogadores são uma **curadoria plausível**, não oficiais — ajuste em
  `src/data/players.ts` para rebalancear.
- Constantes de dificuldade (força inimiga, escala de boss, rerolls) em
  `src/engine/difficulty.ts`.
- Boss/Endless usam um modificador global de overall que satura em 100 (clamp);
  se quiser escala visível além disso, troque o modelo de escala em
  `engine/enemyGenerator.ts`.

## Roadmap sugerido

- Loja entre fases (gastar créditos em stats/traits/troca de jogador).
- Persistência da run (localStorage) e placar de recordes.
- Mais times de Champions (todos os participantes) e retratos dos jogadores.
- Sons/feedback e polish de animação nas transições de round.
```
