import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CotmTab from "@/components/opportunities/CotmTab";
import type { ICotm } from "@/types";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

function makeEmptyCotm(): ICotm {
  return {
    capabilities: [],
    pbos: [],
    ncs: [],
    metrics: [],
    beforeScenario: "",
    afterScenario: "",
    discoveryQuestions: [],
  };
}

function makeCotmWithData(): ICotm {
  return {
    capabilities: [
      { capability: "Real-time analytics", differentiationLevel: "Unique" },
      { capability: "Basic reporting", differentiationLevel: "Parity" },
    ],
    pbos: [
      {
        outcome: "Increase revenue",
        metric: "Revenue growth",
        targetValue: "20%",
        timeframe: "12 months",
      },
    ],
    ncs: [
      {
        consequence: "Revenue loss",
        impactArea: "Sales",
        estimatedCost: "$500K",
      },
    ],
    metrics: [
      {
        metric: "Response time",
        beforeValue: "48",
        afterValue: "4",
      },
    ],
    beforeScenario: "Manual processes causing delays",
    afterScenario: "Fully automated workflow",
    discoveryQuestions: [
      "What is your biggest challenge?",
      "How do you measure success?",
    ],
  };
}

describe("CotmTab", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });
  });

  it("renders the CoTM header card", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeEmptyCotm()}
        onUpdate={vi.fn()}
      />
    );

    expect(screen.getByText("Command of the Message")).toBeDefined();
  });

  it("renders all 7 section headers", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeEmptyCotm()}
        onUpdate={vi.fn()}
      />
    );

    expect(screen.getByText("Required Capabilities")).toBeDefined();
    expect(screen.getByText("Positive Business Outcomes")).toBeDefined();
    expect(screen.getByText("Negative Consequences")).toBeDefined();
    expect(screen.getByText("Metrics / Measures")).toBeDefined();
    expect(screen.getByText("Before Scenario")).toBeDefined();
    expect(screen.getByText("After Scenario")).toBeDefined();
    expect(screen.getByText("Discovery Questions")).toBeDefined();
  });

  it("displays item counts on sections with data", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    // capabilities: 2, discovery questions: 2 → two "2 items" badges
    const twoItemBadges = screen.getAllByText("2 items");
    expect(twoItemBadges.length).toBe(2);

    // pbos: 1, ncs: 1, metrics: 1 → three "1 item" badges
    const oneItemBadges = screen.getAllByText("1 item");
    expect(oneItemBadges.length).toBe(3);
  });

  it("expands capabilities section on click and shows data", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Required Capabilities"));

    expect(screen.getByText("Real-time analytics")).toBeDefined();
    expect(screen.getByText("Unique")).toBeDefined();
    expect(screen.getByText("Basic reporting")).toBeDefined();
    expect(screen.getByText("Parity")).toBeDefined();
  });

  it("shows empty state when capabilities section is expanded with no data", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeEmptyCotm()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Required Capabilities"));

    expect(
      screen.getByText("No required capabilities added yet.")
    ).toBeDefined();
  });

  it("expands PBOs section on click and shows data", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Positive Business Outcomes"));

    expect(screen.getByText("Increase revenue")).toBeDefined();
  });

  it("expands NCs section on click and shows data", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Negative Consequences"));

    expect(screen.getByText("Revenue loss")).toBeDefined();
  });

  it("expands metrics section and shows before/after/delta", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Metrics / Measures"));

    expect(screen.getByText("Response time")).toBeDefined();
    expect(screen.getByText("Δ -44")).toBeDefined(); // 4 - 48 = -44
  });

  it("expands before scenario and shows text content", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Before Scenario"));

    const textarea = screen.getByDisplayValue(
      "Manual processes causing delays"
    );
    expect(textarea).toBeDefined();
  });

  it("expands after scenario and shows text content", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("After Scenario"));

    const textarea = screen.getByDisplayValue("Fully automated workflow");
    expect(textarea).toBeDefined();
  });

  it("expands discovery questions and shows reorder buttons", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeCotmWithData()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Discovery Questions"));

    expect(
      screen.getByText("What is your biggest challenge?")
    ).toBeDefined();
    expect(
      screen.getByText("How do you measure success?")
    ).toBeDefined();

    // Should have move up/down buttons
    const moveUpButtons = screen.getAllByTitle("Move up");
    const moveDownButtons = screen.getAllByTitle("Move down");
    expect(moveUpButtons.length).toBe(2);
    expect(moveDownButtons.length).toBe(2);
  });

  it("shows Add Capability button and form on click", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeEmptyCotm()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Required Capabilities"));
    fireEvent.click(screen.getByText("Add Capability"));

    expect(screen.getByText("Capability Name")).toBeDefined();
    expect(screen.getByText("Differentiation Level")).toBeDefined();
  });

  it("shows Add Outcome button in PBOs section", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeEmptyCotm()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Positive Business Outcomes"));

    expect(screen.getByText("Add Outcome")).toBeDefined();
  });

  it("shows Add Question button in discovery questions section", () => {
    render(
      <CotmTab
        opportunityId="123"
        cotm={makeEmptyCotm()}
        onUpdate={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText("Discovery Questions"));

    expect(screen.getByText("Add Question")).toBeDefined();
  });
});
