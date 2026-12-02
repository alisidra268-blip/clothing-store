/** Defaults used until the admin saves their own settings. */
export const DEFAULT_SETTINGS = {
  storeName: "Moon Collection",
  tagline: "Everyday clothing, made to last.",
  whatsapp: "",
  currency: "Rs",
  announcement: "Free delivery on orders over Rs 5,000 · Cash on delivery across the country",
  shippingFee: 250,
  freeShippingThreshold: 5000,
  categories: ["Unstitched", "Stitched", "Home Accessories"],
};

export const HERO_SLIDES = [
  {
    eyebrow: "Unstitched",
    title: "Fabrics to tailor your way.",
    text: "Lawn, cotton and embroidered suits — choose your fabric, stitch your style.",
    cta: { label: "Shop unstitched", to: "/collection/Unstitched" },
    category: "Unstitched",
    bg: "bg-[#e9dfd3]",
  },
  {
    eyebrow: "Stitched",
    title: "Ready to wear, ready to shine.",
    text: "Beautifully finished pieces in every size — just pick and wear.",
    cta: { label: "Shop stitched", to: "/collection/Stitched" },
    category: "Stitched",
    bg: "bg-[#dfe3dc]",
  },
  {
    eyebrow: "Home Accessories",
    title: "Soft touches for every room.",
    text: "Cushion covers, bedsheets and table linen to match your style.",
    cta: { label: "Shop home", to: "/collection/Home%20Accessories" },
    category: "Home Accessories",
    bg: "bg-[#f1dfd6]",
  },
];

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free"];

export const ORDER_STATUSES = [
  { value: "new", label: "New", tone: "blue" },
  { value: "confirmed", label: "Confirmed", tone: "violet" },
  { value: "shipped", label: "Shipped", tone: "amber" },
  { value: "delivered", label: "Delivered", tone: "green" },
  { value: "cancelled", label: "Cancelled", tone: "red" },
];

export const LOW_STOCK_LIMIT = 5;

/** Soft placeholder colours for products without a photo. */
export const PRODUCT_TONES = ["#d9cbbd", "#c9d3cc", "#d6c4c4", "#cfd3dd", "#e2d6bf", "#cbc3d6"];
