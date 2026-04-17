import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import MeddpiccTab from "@/components/opportunities/MeddpiccTab";
import type { IMeddpicc } from "@/types";

function createEmptyMeddpicc(): IMeddpicc {
  return {
    metrics: { whatMeasured: "", currentValue: "", targetValue: "", score: 0 },
    economicBuyer: { name: "", title: "", accessLevel: "", score: 0 },
    decisionCriteria: { criteria: [], score: 0 },
    decisionProcess: { steps: [], score: 0 },
    paperProcess: { legal: false, procurement: false, security: false, score: 0 },
    implicatePain: { pain: "", source: "", quantified: false, score: 0 },
    champion: { name: "", title: "", strength: "", score: 0 },
    competition: { competitors: [], score: 0 },
  };
}

function createFullMeddpicc(): IMeddpicc {
  return {
    metrics: { whatMeasured: "Revenue", currentValue: "$2M", targetValue: "$3M", score: 3 },
    economicBuyer: { name: "Jane", title: "CFO", accessLevel: "Direct", score: 3 },
    decisionCriteria: {
      criteria: [{ description: "API", weight: "High", ourRating: "9", competitorRating: "6" }],
      score: 3,
    },
    decisionProcess: {
      steps: [{ description: "Security review", owner: "VP Eng", targetDate: "2025-06-01" }],
      score: 3,
    },
    paperProcess: { legal: true, procurement: true, security: true, score: 3 },
    implicatePain: { pain: "Losing revenue", source: "CTO", quantified: true, score: 3 },
    champion: { name: "Sarah", title: "VP Sales", strength: "Strong", score: 3 },
    competition: {
      competitors: [{ name: "CompA", position: "Ahead" }],
      score: 3,
    },
  };
}

describe("MeddpiccTab", () => {
  let onUpdate: ReturnType<typeof vi.fn> & (() => void);

  beforeEach(() => {
    onUpdate = vi.fn() as ReturnType<typeof vi.fn> & (() => void);
    vi.restoreAllMocks();
  });

  it("renders 0% when all scores are zero", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    expect(screen.getByText("0%")).toBeDefined();
    expect(screen.getByText("MEDDPICC Completion")).toBeDefined();
  });

  it("renders 100% when all scores are 3", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createFullMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    expect(screen.getByText("100%")).toBeDefined();
  });

  it("renders correct partial completion", () => {
    const meddpicc = createEmptyMeddpicc();
    // Only metrics scored at 3 => 3/24 = 12.5 => 13%
    meddpicc.metrics.score = 3;
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={meddpicc}
        onUpdate={onUpdate}
      />
    );

    expect(screen.getByText("13%")).toBeDefined();
  });

  it("renders all 8 component sections", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    expect(screen.getByText("Metrics")).toBeDefined();
    expect(screen.getByText("Economic Buyer")).toBeDefined();
    expect(screen.getByText("Decision Criteria")).toBeDefined();
    expect(screen.getByText("Decision Process")).toBeDefined();
    expect(screen.getByText("Paper Process")).toBeDefined();
    expect(screen.getByText("Implicate Pain")).toBeDefined();
    expect(screen.getByText("Champion")).toBeDefined();
    expect(screen.getByText("Competition")).toBeDefined();
  });

  it("expands section on click and shows fields", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    // Click Metrics to expand
    fireEvent.click(screen.getByText("Metrics"));
    expect(screen.getByText("Save Metrics")).toBeDefined();
  });

  it("collapses an expanded section on second click", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    // Expand
    fireEvent.click(screen.getByText("Metrics"));
    expect(screen.getByText("Save Metrics")).toBeDefined();

    // Collapse
    fireEvent.click(screen.getByText("Metrics"));
    expect(screen.queryByText("Save Metrics")).toBeNull();
  });

  it("displays score badges for each component", () => {
    const meddpicc = createEmptyMeddpicc();
    meddpicc.metrics.score = 2;
    meddpicc.champion.score = 1;

    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={meddpicc}
        onUpdate={onUpdate}
      />
    );

    // Score badges in overview area: "M: 2/3" and "C: 1/3"
    expect(screen.getByText("M: 2/3")).toBeDefined();
    // Champion uses "C" letter - there are two C badges (Champion and Competition)
    expect(screen.getByText("C: 1/3")).toBeDefined();
  });

  it("shows pre-populated data in expanded sections", () => {
    const meddpicc = createFullMeddpicc();

    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={meddpicc}
        onUpdate={onUpdate}
      />
    );

    // Expand Economic Buyer
    fireEvent.click(screen.getByText("Economic Buyer"));
    const nameInput = screen.getByDisplayValue("Jane");
    expect(nameInput).toBeDefined();
    const titleInput = screen.getByDisplayValue("CFO");
    expect(titleInput).toBeDefined();
  });

  it("calls save API when save button is clicked", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ meddpicc: createEmptyMeddpicc() }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(
      <MeddpiccTab
        opportunityId="opp123"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    // Expand Paper Process
    fireEvent.click(screen.getByText("Paper Process"));

    // Toggle legal checkbox
    const legalCheckbox = screen.getByRole("checkbox", {
      name: /legal review/i,
    });
    fireEvent.click(legalCheckbox);

    // Click save
    fireEvent.click(screen.getByText("Save Paper Process"));

    // Wait for fetch to be called
    await vi.waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        "/api/opportunities/opp123/meddpicc",
        expect.objectContaining({
          method: "PUT",
          body: expect.any(String),
        })
      );
    });

    // Verify the body has correct data
    const callArgs = fetchSpy.mock.calls[0];
    const body = JSON.parse(callArgs[1]!.body as string);
    expect(body.paperProcess.legal).toBe(true);
    expect(body.paperProcess.procurement).toBe(false);
    expect(body.paperProcess.security).toBe(false);
  });

  it("shows dynamic list add/remove for Decision Criteria", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    // Expand Decision Criteria
    fireEvent.click(screen.getByText("Decision Criteria"));
    expect(screen.getByText("No decision criteria added yet.")).toBeDefined();

    // Add criterion
    fireEvent.click(screen.getByText("Add Criterion"));
    expect(screen.getByText("Criterion #1")).toBeDefined();

    // Add another
    fireEvent.click(screen.getByText("Add Criterion"));
    expect(screen.getByText("Criterion #2")).toBeDefined();
  });

  it("shows dynamic list add/remove for Competition", () => {
    render(
      <MeddpiccTab
        opportunityId="opp1"
        meddpicc={createEmptyMeddpicc()}
        onUpdate={onUpdate}
      />
    );

    // Expand Competition
    fireEvent.click(screen.getByText("Competition"));
    expect(screen.getByText("No competitors added yet.")).toBeDefined();

    // Add competitor
    fireEvent.click(screen.getByText("Add Competitor"));
    expect(screen.getByText("Competitor #1")).toBeDefined();
  });
});
