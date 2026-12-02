import { PRODUCT_TONES } from "../config/site.js";

const DAY = 24 * 60 * 60 * 1000;

const PRODUCTS = [
  ["Embroidered Lawn 3-Piece", "Unstitched", 6500, 5200, [], 14, true],
  ["Printed Cotton 2-Piece", "Unstitched", 3800, null, [], 22, false],
  ["Chiffon Formal Suit", "Unstitched", 8900, null, [], 4, true],
  ["Khaddar Winter 3-Piece", "Unstitched", 5400, 4600, [], 18, false],
  ["Embroidered Kurta", "Stitched", 4200, null, ["S", "M", "L", "XL"], 12, true],
  ["Printed Lawn Kurti", "Stitched", 2800, 2300, ["XS", "S", "M", "L"], 25, false],
  ["Cotton Shalwar Kameez", "Stitched", 4800, null, ["S", "M", "L", "XL"], 3, true],
  ["Straight Trousers", "Stitched", 1800, 1400, ["S", "M", "L", "XL"], 30, false],
  ["Embroidered Cushion Covers (Set of 5)", "Home Accessories", 3200, 2600, [], 16, true],
  ["Cotton Bedsheet Set", "Home Accessories", 5500, null, [], 9, false],
  ["Table Runner", "Home Accessories", 1600, null, [], 0, false],
  ["Printed Quilt Cover", "Home Accessories", 4500, 3900, [], 7, false],
];

export function createSeedProducts() {
  const now = Date.now();
  return PRODUCTS.map(([name, category, price, salePrice, sizes, stock, featured], i) => ({
    id: `seed-${i + 1}`,
    name,
    category,
    price,
    salePrice,
    sizes,
    stock,
    featured,
    images: [`/products/seed-${i + 1}.svg`],
    tone: PRODUCT_TONES[i % PRODUCT_TONES.length],
    description: `${name} cut from comfortable, durable fabric. Easy to wear, easy to care for and designed to keep its shape wash after wash.`,
    createdAt: now - i * DAY * 2,
  }));
}

const CUSTOMERS = [
  ["Ayesha Khan", "03001234567", "Lahore"],
  ["Bilal Ahmed", "03111234567", "Karachi"],
  ["Sana Malik", "03211234567", "Islamabad"],
  ["Usman Tariq", "03331234567", "Faisalabad"],
  ["Hira Javed", "03451234567", "Multan"],
  ["Omar Farooq", "03011234567", "Rawalpindi"],
];
const STATUSES = ["delivered", "delivered", "shipped", "confirmed", "new", "delivered", "cancelled", "new"];

export function createSeedOrders() {
  const products = createSeedProducts();
  const now = Date.now();
  return Array.from({ length: 18 }, (_, i) => {
    const [name, phone, city] = CUSTOMERS[i % CUSTOMERS.length];
    const picks = [products[(i * 5) % products.length], products[(i * 3 + 1) % products.length]].slice(0, (i % 2) + 1);
    const items = picks.map((p, j) => ({
      productId: p.id,
      name: p.name,
      size: p.sizes.length ? p.sizes[j % p.sizes.length] : "",
      qty: (i + j) % 3 === 0 ? 2 : 1,
      price: p.salePrice || p.price,
    }));
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const shipping = subtotal >= 5000 ? 0 : 250;
    return {
      id: `seed-order-${i + 1}`,
      customer: { name, phone, city, address: `House ${12 + i}, Street ${3 + (i % 7)}` },
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
      note: "",
      status: STATUSES[i % STATUSES.length],
      createdAt: now - Math.floor(i * 0.75 * DAY) - i * 3600 * 1000,
    };
  });
}
