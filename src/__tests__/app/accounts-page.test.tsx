import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

// Mock next/navigation
const mockPush = vi.fn();
const mockParams = { id: "test-id-123" };
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useParams: () => mockParams,
  usePathname: () => "/accounts",
}));

import AccountsPage from "@/app/accounts/page";
import AccountFormDialog from "@/components/accounts/AccountFormDialog";
import DeleteAccountDialog from "@/components/accounts/DeleteAccountDialog";

const mockAccounts = [
  {
    _id: "acc1",
    name: "TechVision Solutions",
    industry: "Technology",
    segment: "Enterprise",
    icpTier: "Tier 1",
    arr: 1800000,
    employeeCount: 12000,
    territory: "West",
    productsOwned: ["Platform Suite"],
    expansionPotential: "High",
  },
  {
    _id: "acc2",
    name: "Summit Financial Group",
    industry: "Financial Services",
    segment: "Mid-Market",
    icpTier: "Tier 2",
    arr: 950000,
    employeeCount: 8500,
    territory: "East",
    productsOwned: [],
    expansionPotential: "Medium",
  },
  {
    _id: "acc3",
    name: "O'Reilly & Associates, Inc.",
    industry: "Retail",
    segment: "SMB",
    icpTier: "Tier 3",
    arr: 0,
    employeeCount: 0,
    territory: "",
    productsOwned: [],
    expansionPotential: "Low",
  },
];

function mockFetchSuccess(accounts = mockAccounts) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({
        accounts,
        total: accounts.length,
        page: 1,
        limit: 10,
        totalPages: 1,
      }),
  });
}

function mockFetchEmpty() {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({
        accounts: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockFetchSuccess();
});

describe("AccountsPage", () => {
  it("renders Accounts heading", async () => {
    render(<AccountsPage />);
    expect(
      screen.getByRole("heading", { name: "Accounts" })
    ).toBeInTheDocument();
  });

  it("renders New Account button", async () => {
    render(<AccountsPage />);
    expect(
      screen.getByRole("button", { name: /new account/i })
    ).toBeInTheDocument();
  });

  it("renders search input", async () => {
    render(<AccountsPage />);
    expect(
      screen.getByPlaceholderText("Search accounts...")
    ).toBeInTheDocument();
  });

  it("renders accounts data table after loading", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("TechVision Solutions")).toBeInTheDocument();
    });
    expect(screen.getByText("Summit Financial Group")).toBeInTheDocument();
  });

  it("displays ARR with currency formatting", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("$1,800,000")).toBeInTheDocument();
    });
    expect(screen.getByText("$950,000")).toBeInTheDocument();
  });

  it("displays $0 ARR correctly", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("$0")).toBeInTheDocument();
    });
  });

  it("renders special characters in names correctly", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(
        screen.getByText("O'Reilly & Associates, Inc.")
      ).toBeInTheDocument();
    });
  });

  it("displays segment badges in table rows", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("TechVision Solutions")).toBeInTheDocument();
    });
    // Use getAllByText since filter dropdowns also have these values
    const enterpriseBadges = screen.getAllByText("Enterprise");
    expect(enterpriseBadges.length).toBeGreaterThanOrEqual(1);
    const midMarketBadges = screen.getAllByText("Mid-Market");
    expect(midMarketBadges.length).toBeGreaterThanOrEqual(1);
    const smbBadges = screen.getAllByText("SMB");
    expect(smbBadges.length).toBeGreaterThanOrEqual(1);
  });

  it("displays ICP tier badges in table rows", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("TechVision Solutions")).toBeInTheDocument();
    });
    const tier1Badges = screen.getAllByText("Tier 1");
    expect(tier1Badges.length).toBeGreaterThanOrEqual(1);
    const tier2Badges = screen.getAllByText("Tier 2");
    expect(tier2Badges.length).toBeGreaterThanOrEqual(1);
    const tier3Badges = screen.getAllByText("Tier 3");
    expect(tier3Badges.length).toBeGreaterThanOrEqual(1);
  });

  it("renders empty state when no accounts and no filters", async () => {
    mockFetchEmpty();
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("No accounts yet")).toBeInTheDocument();
    });
    // Empty state has a create button
    expect(
      screen.getByRole("button", { name: /create account/i })
    ).toBeInTheDocument();
  });

  it("renders sort buttons in column headers", async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("TechVision Solutions")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: /sort by name/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sort by arr/i })
    ).toBeInTheDocument();
  });

  it("calls fetch with correct search param", async () => {
    const user = userEvent.setup();
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("TechVision Solutions")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Search accounts...");
    await user.clear(searchInput);
    await user.type(searchInput, "tech");

    // Wait for debounced search
    await waitFor(() => {
      const lastCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls.at(-1);
      expect(lastCall?.[0]).toContain("search=tech");
    });
  });

  it("renders filter dropdowns", async () => {
    render(<AccountsPage />);
    // Check select elements exist
    const selects = screen.getAllByRole("combobox");
    expect(selects.length).toBeGreaterThanOrEqual(3); // segment, icp tier, industry
  });

  it("navigates to account detail on row click", async () => {
    const user = userEvent.setup();
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText("TechVision Solutions")).toBeInTheDocument();
    });

    const row = screen.getByText("TechVision Solutions").closest("tr");
    if (row) await user.click(row);

    expect(mockPush).toHaveBeenCalledWith("/accounts/acc1");
  });
});

describe("AccountFormDialog", () => {
  it("renders create form when open and no account provided", () => {
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.getByRole("heading", { name: "New Account" })
    ).toBeInTheDocument();
  });

  it("renders edit form when account is provided", () => {
    const account = {
      _id: "acc1" as unknown as import("mongoose").Types.ObjectId,
      name: "Test Corp",
      industry: "Technology",
      segment: "Enterprise" as const,
      icpTier: "Tier 1" as const,
      employeeCount: 100,
      arr: 50000,
      territory: "West",
      productsOwned: ["Product A"],
      expansionPotential: "High",
    };
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        account={account}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.getByRole("heading", { name: "Edit Account" })
    ).toBeInTheDocument();
  });

  it("shows all form fields", () => {
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByText("Create Account")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
  });

  it("shows validation errors for empty required fields on submit", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    const submitBtn = screen.getByText("Create Account");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });
  });

  it("does not render when closed", () => {
    render(
      <AccountFormDialog
        open={false}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.queryByRole("heading", { name: "New Account" })
    ).not.toBeInTheDocument();
  });
});

describe("DeleteAccountDialog", () => {
  it("renders confirmation with account name", () => {
    render(
      <DeleteAccountDialog
        open={true}
        onOpenChange={() => {}}
        accountId="acc1"
        accountName="Test Corp"
        contactCount={0}
        opportunityCount={0}
        onSuccess={() => {}}
      />
    );
    // Title and button both say "Delete Account"
    expect(
      screen.getByRole("heading", { name: "Delete Account" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Test Corp/)).toBeInTheDocument();
  });

  it("shows cascade warning when account has contacts", () => {
    render(
      <DeleteAccountDialog
        open={true}
        onOpenChange={() => {}}
        accountId="acc1"
        accountName="Test Corp"
        contactCount={3}
        opportunityCount={0}
        onSuccess={() => {}}
      />
    );
    expect(screen.getByText("Cascade Warning")).toBeInTheDocument();
    expect(screen.getByText(/3/)).toBeInTheDocument();
    expect(screen.getByText(/contacts/)).toBeInTheDocument();
  });

  it("shows cascade warning when account has opportunities", () => {
    render(
      <DeleteAccountDialog
        open={true}
        onOpenChange={() => {}}
        accountId="acc1"
        accountName="Test Corp"
        contactCount={0}
        opportunityCount={2}
        onSuccess={() => {}}
      />
    );
    expect(screen.getByText("Cascade Warning")).toBeInTheDocument();
    expect(screen.getByText(/2/)).toBeInTheDocument();
    expect(screen.getByText(/opportunities/)).toBeInTheDocument();
  });

  it("shows cascade warning with both contacts and opportunities", () => {
    render(
      <DeleteAccountDialog
        open={true}
        onOpenChange={() => {}}
        accountId="acc1"
        accountName="Test Corp"
        contactCount={3}
        opportunityCount={2}
        onSuccess={() => {}}
      />
    );
    expect(screen.getByText("Cascade Warning")).toBeInTheDocument();
    expect(screen.getByText(/3/)).toBeInTheDocument();
    expect(screen.getByText(/contacts/)).toBeInTheDocument();
    expect(screen.getByText(/2/)).toBeInTheDocument();
    expect(screen.getByText(/opportunities/)).toBeInTheDocument();
  });

  it("has cancel and delete buttons", () => {
    render(
      <DeleteAccountDialog
        open={true}
        onOpenChange={() => {}}
        accountId="acc1"
        accountName="Test Corp"
        contactCount={0}
        opportunityCount={0}
        onSuccess={() => {}}
      />
    );
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /delete account/i })
    ).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    render(
      <DeleteAccountDialog
        open={false}
        onOpenChange={() => {}}
        accountId="acc1"
        accountName="Test Corp"
        contactCount={0}
        opportunityCount={0}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.queryByText("Delete Account")
    ).not.toBeInTheDocument();
  });
});
