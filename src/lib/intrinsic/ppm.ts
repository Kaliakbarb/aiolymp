export class PPMModel {
  maxOrder: number;
  counts: Map<string, Map<string, number>>;
  totals: Map<string, number>;

  constructor(maxOrder: number) {
    this.maxOrder = maxOrder;
    this.counts = new Map();
    this.totals = new Map();
  }

  train(text: string): void {
    for (let i = 0; i < text.length; i++) {
      const sym = text[i];
      for (let order = 0; order <= Math.min(i, this.maxOrder); order++) {
        const ctx = text.substring(i - order, i);
        if (!this.counts.has(ctx)) this.counts.set(ctx, new Map());
        const ctxCounts = this.counts.get(ctx)!;
        ctxCounts.set(sym, (ctxCounts.get(sym) ?? 0) + 1);
        this.totals.set(ctx, (this.totals.get(ctx) ?? 0) + 1);
      }
    }
  }

  private prob(context: string, symbol: string): number {
    let escapeAcc = 1.0;
    const maxStartOrder = Math.min(context.length, this.maxOrder);
    for (let order = maxStartOrder; order >= 0; order--) {
      const ctx = order > 0 ? context.substring(context.length - order) : "";
      if (this.counts.has(ctx)) {
        const seen = this.counts.get(ctx)!;
        const total = this.totals.get(ctx)!;
        const unique = seen.size;
        if (seen.has(symbol)) {
          const pSym = seen.get(symbol)! / (total + unique);
          return escapeAcc * pSym;
        }
        escapeAcc *= unique / (total + unique);
      }
    }
    return escapeAcc / 256;
  }

  codeLengthBits(text: string): number {
    let bits = 0;
    for (let i = 0; i < text.length; i++) {
      const ctx = text.substring(Math.max(0, i - this.maxOrder), i);
      const p = this.prob(ctx, text[i]);
      bits += -Math.log2(Math.max(p, 1e-30));
    }
    return bits;
  }
}
