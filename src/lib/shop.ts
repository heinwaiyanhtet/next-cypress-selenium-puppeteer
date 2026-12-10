export type Category = "All" | "Audio" | "Workspace" | "Accessories";
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Exclude<Category, "All">;
  art: "headphones" | "earbuds" | "speaker" | "keyboard" | "hub" | "lamp";
  color: string;
  badge?: string;
};
export type CartItem = { productId: string; quantity: number };

export const categories: Category[] = [
  "All",
  "Audio",
  "Workspace",
  "Accessories",
];
export const products: Product[] = [
  {
    id: "studio-headphones",
    name: "Studio headphones",
    description: "A little less noise. A lot more focus.",
    price: 12900,
    category: "Audio",
    art: "headphones",
    color: "lilac",
    badge: "Bestseller",
  },
  {
    id: "wireless-earbuds",
    name: "Pocket earbuds",
    description: "Your soundtrack, wherever you land.",
    price: 7900,
    category: "Audio",
    art: "earbuds",
    color: "mint",
  },
  {
    id: "desk-speaker",
    name: "Desk speaker",
    description: "Big sound for your small corner.",
    price: 9900,
    category: "Audio",
    art: "speaker",
    color: "blue",
  },
  {
    id: "mechanical-keyboard",
    name: "Mechanical keyboard",
    description: "Make every little keystroke count.",
    price: 14900,
    category: "Workspace",
    art: "keyboard",
    color: "peach",
  },
  {
    id: "usb-c-hub",
    name: "Everyday USB-C hub",
    description: "One small hub. Everything connected.",
    price: 4900,
    category: "Accessories",
    art: "hub",
    color: "blue",
  },
  {
    id: "desk-lamp",
    name: "Arc desk lamp",
    description: "A brighter idea for late afternoons.",
    price: 5900,
    category: "Workspace",
    art: "lamp",
    color: "mint",
    badge: "New arrival",
  },
];

export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
export const productById = (id: string) =>
  products.find((product) => product.id === id);

export function filterProducts(query: string, category: string): Product[] {
  const needle = query.trim().toLowerCase();
  return products.filter(
    (product) =>
      (category === "All" || product.category === category) &&
      `${product.name} ${product.description}`.toLowerCase().includes(needle),
  );
}

export function addItem(cart: CartItem[], productId: string): CartItem[] {
  if (!productById(productId)) return cart;
  const existing = cart.find((item) => item.productId === productId);
  if (existing)
    return updateQuantity(cart, productId, Math.min(10, existing.quantity + 1));
  return [...cart, { productId, quantity: 1 }];
}

export function updateQuantity(
  cart: CartItem[],
  productId: string,
  quantity: number,
): CartItem[] {
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 10) return cart;
  if (quantity === 0)
    return cart.filter((item) => item.productId !== productId);
  return cart.map((item) =>
    item.productId === productId ? { ...item, quantity } : item,
  );
}

export function cartTotals(cart: CartItem[]) {
  return cart.reduce(
    (total, item) => {
      const product = productById(item.productId);
      if (!product) return total;
      return {
        count: total.count + item.quantity,
        subtotal: total.subtotal + product.price * item.quantity,
      };
    },
    { count: 0, subtotal: 0 },
  );
}
