import { describe, expect, it } from "vitest";
import { contentBox } from "./photo";

const canvas = (width: number, height: number, rects: [number, number, number, number][], alpha = 255) => {
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  if (!alpha) data.fill(0);
  for (const [x, y, w, h] of rects)
    for (let row = y; row < y + h; row++) for (let col = x; col < x + w; col++) data.set([40, 60, 50, 255], (row * width + col) * 4);
  return data;
};

describe("contentBox", () => {
  it("trims white and transparent margins around an appliance", () => {
    expect(contentBox(canvas(50, 50, [[10, 5, 20, 30]]), 50, 50)).toEqual({ x: 10, y: 5, width: 20, height: 30 });
    expect(contentBox(canvas(50, 50, [[10, 5, 20, 30]], 0), 50, 50)).toEqual({ x: 10, y: 5, width: 20, height: 30 });
  });
  it("keeps the widest unit when one photo shows several", () => {
    expect(contentBox(canvas(100, 100, [[10, 10, 80, 25], [15, 60, 45, 30]]), 100, 100)).toEqual({ x: 10, y: 10, width: 80, height: 25 });
  });
  it("reports an empty photo", () => expect(contentBox(canvas(20, 20, []), 20, 20)).toBeNull());
});
