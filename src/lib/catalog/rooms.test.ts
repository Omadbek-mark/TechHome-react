import { expect, it } from "vitest";
import { productsData } from "../data/products";
import { ProductCategory } from "../enums/product.enum";
import { roomProducts } from "./rooms";

const item = (id: string, patch = {}) => ({ ...productsData[0], _id: id, productOldPrice: undefined, productImages: ["a.png"], ...patch });

it("prefers a deal, then the most viewed product, for each room", () => {
  expect(roomProducts([item("viewed"), item("deal", { productOldPrice: 9999 })])[ProductCategory.KITCHEN]?._id).toBe("deal");
  expect(roomProducts([item("viewed"), item("other")])[ProductCategory.KITCHEN]?._id).toBe("viewed");
});
it("skips sold-out products and products without a photo, and leaves an empty room empty", () => {
  const result = roomProducts([item("sold", { productLeftCount: 0 }), item("no-photo", { productImages: [] }), item("ok")]);
  expect(result[ProductCategory.KITCHEN]?._id).toBe("ok");
  expect(result[ProductCategory.LAUNDRY]).toBeUndefined();
});
