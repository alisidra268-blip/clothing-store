import { DEFAULT_SETTINGS } from "../config/site";
import { createSeedOrders, createSeedProducts } from "../data/seedData";
import { writeLocal } from "./localDb";

/** Restore the sample products, orders and settings (demo mode only). */
export function resetDemoData() {
  writeLocal("products", createSeedProducts());
  writeLocal("orders", createSeedOrders());
  writeLocal("settings", DEFAULT_SETTINGS);
}
