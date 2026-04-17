import { describe, it, expect } from "vitest";
import { formatCurrency, formatNumber } from "@/lib/utils";

describe("formatCurrency", () => {
  it("formats zero correctly", () => {
    expect(formatCurrency(0)).toBe("$0");
  });

  it("formats small amounts", () => {
    expect(formatCurrency(42000)).toBe("$42,000");
  });

  it("formats medium amounts", () => {
    expect(formatCurrency(950000)).toBe("$950,000");
  });

  it("formats large amounts", () => {
    expect(formatCurrency(1800000)).toBe("$1,800,000");
  });

  it("formats very large amounts", () => {
    expect(formatCurrency(999999999)).toBe("$999,999,999");
  });
});

describe("formatNumber", () => {
  it("formats zero", () => {
    expect(formatNumber(0)).toBe("0");
  });

  it("formats small numbers without commas", () => {
    expect(formatNumber(250)).toBe("250");
  });

  it("formats thousands with commas", () => {
    expect(formatNumber(12000)).toBe("12,000");
  });

  it("formats large numbers", () => {
    expect(formatNumber(8500000)).toBe("8,500,000");
  });
});
