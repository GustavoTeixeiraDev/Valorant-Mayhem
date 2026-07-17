# Fotos dos jogadores

Por padrão o jogo usa **avatares gerados** (gradiente na cor da role + iniciais).
Para usar fotos reais, coloque os arquivos aqui seguindo o padrão de nome pelo
`id` do jogador (o `id` está em `src/data/players.ts`):

```
public/players/<id>.jpg        # retrato — miniatura do card (quadrado, ~256px)
public/players/<id>-pose.jpg   # pose — imagem grande do lightbox (retrato/vertical)
```

Exemplos de `id`: `aspas-loud-2022`, `demon1-eg-2023`, `derke-fnatic-2023`.

Depois de adicionar os arquivos, registre os ids em
`src/ui/playerImage.ts` no set `PLAYERS_WITH_IMAGE`:

```ts
export const PLAYERS_WITH_IMAGE = new Set<string>([
  "aspas-loud-2022",
  "demon1-eg-2023",
]);
```

O card usa `<id>.jpg`; se faltar `-pose.jpg`, o lightbox cai para o retrato; se a
imagem falhar ao carregar, cai automaticamente para o avatar gerado.

> Observação: não incluímos fotos no repositório por serem protegidas por
> direitos autorais. Use imagens que você tenha permissão de usar.
