export interface Line {
  sku: string;
  unitCents: number;
  quantity: number;
}

export interface Voucher {
  code: string;
  percentOff: number;
  minimumCents: number;
}

const MAX_PER_LINE = 20;
const FREE_SHIPPING_FROM = 5000;
const SHIPPING: Record<string, number> = { BE: 495, NL: 595, FR: 895 };

export class Cart {
  private lines = new Map<string, Line>();
  private voucher: Voucher | null = null;

  add(sku: string, unitCents: number, quantity = 1): void {
    if (!Number.isInteger(quantity) || quantity < 1) throw new RangeError("Quantity must be a whole number above zero");
    const total = (this.lines.get(sku)?.quantity ?? 0) + quantity;
    if (total > MAX_PER_LINE) throw new RangeError(`No more than ${MAX_PER_LINE} of one item`);
    this.lines.set(sku, { sku, unitCents, quantity: total });
  }

  remove(sku: string): void {
    this.lines.delete(sku);
  }

  apply(voucher: Voucher): void {
    if (this.subtotal() < voucher.minimumCents) throw new Error(`${voucher.code} needs a larger order`);
    this.voucher = voucher;
  }

  subtotal(): number {
    return [...this.lines.values()].reduce((sum, line) => sum + line.unitCents * line.quantity, 0);
  }

  discount(): number {
    const applies = this.voucher && this.subtotal() >= this.voucher.minimumCents;
    return applies ? Math.round((this.subtotal() * this.voucher!.percentOff) / 100) : 0;
  }

  shipping(country: string): number {
    const rate = SHIPPING[country];
    if (rate === undefined) throw new Error(`We do not ship to ${country}`);
    return this.lines.size === 0 || this.subtotal() - this.discount() >= FREE_SHIPPING_FROM ? 0 : rate;
  }

  total(country: string): number {
    return this.subtotal() - this.discount() + this.shipping(country);
  }
}
