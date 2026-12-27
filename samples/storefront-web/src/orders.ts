import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Cart, type Voucher } from "./cart.ts";
import { PRODUCTS } from "./products.ts";

export interface Order {
  id: number;
  items: { sku: string; quantity: number }[];
  country: string;
  totalCents: number;
  status: "placed" | "cancelled";
}

export const VOUCHERS: Voucher[] = [{ code: "SPRING10", percentOff: 10, minimumCents: 3000 }];

export function findVoucher(code: string): Voucher {
  const voucher = VOUCHERS.find((candidate) => candidate.code === code);
  if (!voucher) throw new Error(`Unknown voucher ${code}`);
  return voucher;
}

/** Orders in a JSON file. */
export class OrderBook {
  private file: string;

  constructor(file: string) {
    this.file = file;
  }

  all(): Order[] {
    return existsSync(this.file) ? JSON.parse(readFileSync(this.file, "utf8")) : [];
  }

  place(items: Order["items"], country: string, voucherCode?: string): Order {
    if (items.length === 0) throw new Error("An order needs at least one item");
    const cart = new Cart();
    for (const { sku, quantity } of items) {
      const product = PRODUCTS.find((candidate) => candidate.sku === sku);
      if (!product) throw new Error(`Unknown product ${sku}`);
      cart.add(sku, product.cents, quantity);
    }
    if (voucherCode) cart.apply(findVoucher(voucherCode));
    const orders = this.all();
    const order: Order = { id: orders.length + 1, items, country, totalCents: cart.total(country), status: "placed" };
    this.write([...orders, order]);
    return order;
  }

  cancel(id: number): void {
    const orders = this.all();
    const order = orders.find((candidate) => candidate.id === id);
    if (order?.status !== "placed") throw new Error(`Order ${id} cannot be cancelled`);
    order.status = "cancelled";
    this.write(orders);
  }

  private write(orders: Order[]): void {
    writeFileSync(this.file, JSON.stringify(orders, null, 2));
  }
}
