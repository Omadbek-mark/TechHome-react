import { ProductCategory } from "../enums/product.enum";
import { Product } from "../types/product";
import { hasDiscount } from "./specs";

/** Positions are percentages of /img/house-*.webp: [left, top, right, bottom]. */
type Frame = [number, number, number, number];
export interface Room { category: ProductCategory; frame: Frame; spot: Frame; wall?: boolean }

export const rooms: Room[] = [
  { category: ProductCategory.KITCHEN, frame: [8.4, 64.42, 47.51, 93.81], spot: [11.6, 66.6, 24.4, 90.4] },
  { category: ProductCategory.LAUNDRY, frame: [48.75, 64.42, 69.5, 93.81], spot: [50.2, 75.4, 62, 91] },
  { category: ProductCategory.CLIMATE, frame: [8.28, 33.23, 44.17, 61.7], spot: [29.4, 37.6, 42.6, 46.4], wall: true },
  { category: ProductCategory.CLEANING, frame: [70.8, 64.42, 91.49, 93.81], spot: [71.8, 73.6, 81.6, 91.4] },
  { category: ProductCategory.ENTERTAINMENT, frame: [45.41, 33.23, 91.61, 61.7], spot: [51.2, 39.9, 66.6, 55.2] },
];

/** One appliance per room: in stock and photographed, deals first, then the given (most viewed) order. */
export function roomProducts(products: Product[]): Partial<Record<ProductCategory, Product>> {
  const result: Partial<Record<ProductCategory, Product>> = {};
  for (const { category } of rooms) {
    const available = products.filter(item => item.productCategory === category && item.productLeftCount > 0 && item.productImages?.length > 0);
    result[category] = available.find(hasDiscount) ?? available[0];
  }
  return result;
}
