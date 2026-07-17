// ============================================================================
// engine/rng.ts
// RNG seedável (mulberry32). A "small randomness" do jogo é controlada e
// reproduzível: mesma seed => mesma run. Nada de Math.random espalhado.
// ============================================================================

export class RNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Próximo float em [0, 1). */
  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Inteiro em [min, max]. */
  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /** Float em [min, max). */
  float(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  /** Escolhe um elemento. */
  pick<T>(arr: T[]): T {
    return arr[this.int(0, arr.length - 1)];
  }

  /** Retorna nova array embaralhada (Fisher–Yates), sem mutar a original. */
  shuffle<T>(arr: T[]): T[] {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /** Amostra n elementos distintos. */
  sample<T>(arr: T[], n: number): T[] {
    return this.shuffle(arr).slice(0, Math.min(n, arr.length));
  }
}

// Deriva uma sub-seed determinística (para não reusar a mesma sequência).
export function deriveSeed(base: number, salt: number): number {
  return (Math.imul(base ^ salt, 0x9e3779b1) ^ (salt << 16)) >>> 0;
}
