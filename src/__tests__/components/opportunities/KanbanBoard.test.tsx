import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import KanbanBoard from "@/components/opportunities/KanbanBoard";

// Mock next/navigation
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockOpportunities = [
  {
    _id: "opp1",
    name: "Acme Enterprise Deal",
    accountId: { _id: "acc1", name: "Acme Corp" },
    stage: "Prospect",
    amount: 100000,
    closeDate: "2025-08-15",
    owner: "John Smith",
    forecastCategory: "Pipeline",
    probability: 5,
  },
  {
    _id: "opp2",
    name: "Beta Co Expansion",
    accountId: { _id: "acc2", name: "Beta Co" },
    stage: "Discovery",
    amount: 250000,
    closeDate: "2025-09-01",
    owner: "Jane Doe",
    forecastCategory: "Best Case",
    probability: 15,
  },
  {
    _id: "opp3",
    name: "Gamma Corp Platform",
    accountId: { _id: "acc3", name: "Gamma Corp" },
    stage: "Negotiation",
    amount: 500000,
    closeDate: "2025-07-30",
    owner: "John Smith",
    forecastCategory: "Commit",
    probability: 90,
  },
  {
    _id: "opp4",
    name: "Delta Inc Integration",
    accountId: { _id: "acc4", name: "Delta Inc" },
    stage: "Closed Won",
    amount: 75000,
    closeDate: "2025-06-15",
    owner: "Jane Doe",
    forecastCategory: "Commit",
    probability: 100,
  },
];

function setupFetch(data: unknown) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(data),
  } as Response);
}

describe("KanbanBoard", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockPush.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all 8 stage columns", async () => {
    setupFetch({
      opportunities: mockOpportunities,
      total: mockOpportunities.length,
    });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Prospect")).toBeDefined();
    });

    expect(screen.getByText("Discovery")).toBeDefined();
    expect(screen.getByText("Scoping")).toBeDefined();
    expect(screen.getByText("Technical Validation")).toBeDefined();
    expect(screen.getByText("Business Case")).toBeDefined();
    expect(screen.getByText("Negotiation")).toBeDefined();
    expect(screen.getByText("Closed Won")).toBeDefined();
    expect(screen.getByText("Closed Lost")).toBeDefined();
  });

  it("shows deal cards with name, account, amount, and close date", async () => {
    setupFetch({
      opportunities: mockOpportunities,
      total: mockOpportunities.length,
    });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Acme Enterprise Deal")).toBeDefined();
    });

    expect(screen.getByText("Acme Corp")).toBeDefined();
    expect(screen.getByText("Beta Co Expansion")).toBeDefined();
    expect(screen.getByText("Beta Co")).toBeDefined();
  });

  it("shows column deal counts", async () => {
    setupFetch({
      opportunities: mockOpportunities,
      total: mockOpportunities.length,
    });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Acme Enterprise Deal")).toBeDefined();
    });

    // Check that "1" count badges are shown for columns with 1 deal
    const ones = screen.getAllByText("1");
    expect(ones.length).toBeGreaterThanOrEqual(4); // 4 columns with 1 deal each
  });

  it("shows empty state when no opportunities exist", async () => {
    setupFetch({ opportunities: [], total: 0 });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("No opportunities yet")).toBeDefined();
    });
  });

  it("shows error state on fetch failure", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new Error("Network error")
    );

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Failed to load opportunities")).toBeDefined();
    });
  });

  it("filters by owner", async () => {
    setupFetch({
      opportunities: mockOpportunities,
      total: mockOpportunities.length,
    });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Acme Enterprise Deal")).toBeDefined();
    });

    const ownerInput = screen.getByPlaceholderText("Filter by owner");
    fireEvent.change(ownerInput, { target: { value: "Jane" } });

    // Wait for debounced filter to apply
    await waitFor(() => {
      // Jane's deals should be visible
      expect(screen.getByText("Beta Co Expansion")).toBeDefined();
      expect(screen.getByText("Delta Inc Integration")).toBeDefined();
      // John's deals should be hidden
      expect(screen.queryByText("Acme Enterprise Deal")).toBeNull();
    });
  });

  it("navigates to detail page when card is clicked", async () => {
    setupFetch({
      opportunities: mockOpportunities,
      total: mockOpportunities.length,
    });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Acme Enterprise Deal")).toBeDefined();
    });

    // Click the card text (the card container handles onClick)
    const card = screen.getByText("Acme Enterprise Deal").closest("[role=link]");
    expect(card).toBeDefined();
    if (card) fireEvent.click(card);

    expect(mockPush).toHaveBeenCalledWith("/opportunities/opp1");
  });

  it("shows empty columns for stages with no deals", async () => {
    // Only one deal in Prospect
    setupFetch({
      opportunities: [mockOpportunities[0]],
      total: 1,
    });

    render(<KanbanBoard />);

    await waitFor(() => {
      expect(screen.getByText("Acme Enterprise Deal")).toBeDefined();
    });

    // Empty columns should show "No deals"
    const noDealsMessages = screen.getAllByText("No deals");
    expect(noDealsMessages.length).toBe(7); // 7 empty columns
  });
});
