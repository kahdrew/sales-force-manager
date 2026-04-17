import { describe, it, expect } from "vitest";
import {
  getStageBadgeClass,
  getForecastBadgeClass,
  getStageDotColor,
  getNextStage,
  getPreviousStage,
  PIPELINE_STAGES,
} from "@/components/opportunities/stage-utils";

describe("getStageBadgeClass", () => {
  it("returns correct class for Prospect", () => {
    expect(getStageBadgeClass("Prospect")).toContain("bg-zinc-100");
  });

  it("returns correct class for Discovery", () => {
    expect(getStageBadgeClass("Discovery")).toContain("bg-sky-100");
  });

  it("returns correct class for Scoping", () => {
    expect(getStageBadgeClass("Scoping")).toContain("bg-indigo-100");
  });

  it("returns correct class for Technical Validation", () => {
    expect(getStageBadgeClass("Technical Validation")).toContain("bg-violet-100");
  });

  it("returns correct class for Business Case", () => {
    expect(getStageBadgeClass("Business Case")).toContain("bg-amber-100");
  });

  it("returns correct class for Negotiation", () => {
    expect(getStageBadgeClass("Negotiation")).toContain("bg-orange-100");
  });

  it("returns correct class for Closed Won", () => {
    expect(getStageBadgeClass("Closed Won")).toContain("bg-emerald-100");
  });

  it("returns correct class for Closed Lost", () => {
    expect(getStageBadgeClass("Closed Lost")).toContain("bg-red-100");
  });

  it("returns empty string for unknown stage", () => {
    expect(getStageBadgeClass("Unknown")).toBe("");
  });
});

describe("getForecastBadgeClass", () => {
  it("returns correct class for Commit", () => {
    expect(getForecastBadgeClass("Commit")).toContain("bg-emerald-100");
  });

  it("returns correct class for Best Case", () => {
    expect(getForecastBadgeClass("Best Case")).toContain("bg-blue-100");
  });

  it("returns correct class for Pipeline", () => {
    expect(getForecastBadgeClass("Pipeline")).toContain("bg-zinc-100");
  });

  it("returns correct class for Upside", () => {
    expect(getForecastBadgeClass("Upside")).toContain("bg-purple-100");
  });

  it("returns correct class for Omitted", () => {
    expect(getForecastBadgeClass("Omitted")).toContain("bg-zinc-100");
  });
});

describe("getStageDotColor", () => {
  it("returns correct dot color for each stage", () => {
    expect(getStageDotColor("Prospect")).toContain("bg-zinc");
    expect(getStageDotColor("Discovery")).toContain("bg-sky");
    expect(getStageDotColor("Closed Won")).toContain("bg-emerald");
    expect(getStageDotColor("Closed Lost")).toContain("bg-red");
  });

  it("returns default for unknown stage", () => {
    expect(getStageDotColor("Unknown")).toBe("bg-zinc-400");
  });
});

describe("PIPELINE_STAGES", () => {
  it("has 6 active stages in correct order", () => {
    expect(PIPELINE_STAGES).toEqual([
      "Prospect",
      "Discovery",
      "Scoping",
      "Technical Validation",
      "Business Case",
      "Negotiation",
    ]);
  });

  it("does not include Closed Won or Closed Lost", () => {
    expect(PIPELINE_STAGES).not.toContain("Closed Won");
    expect(PIPELINE_STAGES).not.toContain("Closed Lost");
  });
});

describe("getNextStage", () => {
  it("returns Discovery for Prospect", () => {
    expect(getNextStage("Prospect")).toBe("Discovery");
  });

  it("returns Scoping for Discovery", () => {
    expect(getNextStage("Discovery")).toBe("Scoping");
  });

  it("returns Technical Validation for Scoping", () => {
    expect(getNextStage("Scoping")).toBe("Technical Validation");
  });

  it("returns Business Case for Technical Validation", () => {
    expect(getNextStage("Technical Validation")).toBe("Business Case");
  });

  it("returns Negotiation for Business Case", () => {
    expect(getNextStage("Business Case")).toBe("Negotiation");
  });

  it("returns Closed Won for Negotiation", () => {
    expect(getNextStage("Negotiation")).toBe("Closed Won");
  });

  it("returns null for Closed Won", () => {
    expect(getNextStage("Closed Won")).toBeNull();
  });

  it("returns null for Closed Lost", () => {
    expect(getNextStage("Closed Lost")).toBeNull();
  });
});

describe("getPreviousStage", () => {
  it("returns null for Prospect (first stage)", () => {
    expect(getPreviousStage("Prospect")).toBeNull();
  });

  it("returns Prospect for Discovery", () => {
    expect(getPreviousStage("Discovery")).toBe("Prospect");
  });

  it("returns Discovery for Scoping", () => {
    expect(getPreviousStage("Scoping")).toBe("Discovery");
  });

  it("returns Business Case for Negotiation", () => {
    expect(getPreviousStage("Negotiation")).toBe("Business Case");
  });

  it("returns null for Closed Won", () => {
    expect(getPreviousStage("Closed Won")).toBeNull();
  });

  it("returns null for Closed Lost", () => {
    expect(getPreviousStage("Closed Lost")).toBeNull();
  });
});
