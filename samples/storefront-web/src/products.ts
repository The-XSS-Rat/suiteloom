export interface Product {
  sku: string;
  slug: string;
  name: string;
  cents: number;
}

export const PRODUCTS: Product[] = [
  { sku: "MUG-BLUE", slug: "blue-mug", name: "Blue mug", cents: 1250 },
  { sku: "MUG-RED", slug: "red-mug", name: "Red mug", cents: 1250 },
  { sku: "MUG-TRAVEL", slug: "travel-mug", name: "Travel mug", cents: 1995 },
  { sku: "LAMP", slug: "desk-lamp", name: "Desk lamp", cents: 4000 },
];

export function searchProducts(query: string): Product[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return PRODUCTS.filter((product) => words.every((word) => product.name.toLowerCase().includes(word)));
}
