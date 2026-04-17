import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
  usePathname: () => "/opportunities",
}));

import OpportunityFormDialog from "@/components/opportunities/OpportunityFormDialog";

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = vi.fn();
});

describe("OpportunityFormDialog Validation", () => {
  it("shows 'Name is required' when submitting with empty name", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Name is required");
    expect(errorEl).toHaveAttribute("role", "alert");
    expect(errorEl.tagName).toBe("P");
  });

  it("shows 'Account is required' when submitting without account", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Account is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Account is required");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows 'Amount is required' when submitting without amount", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Amount is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Amount is required");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows 'Amount must be a positive number' for negative amount", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const amountInput = screen.getByLabelText(/amount/i);
    await user.type(amountInput, "-500");

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Amount must be a positive number")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Amount must be a positive number");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows 'Amount must be a positive number' for non-numeric amount", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const amountInput = screen.getByLabelText(/amount/i);
    await user.type(amountInput, "abc");

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Amount must be a positive number")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Amount must be a positive number");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows 'Close date is required' when submitting without close date", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Close date is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Close date is required");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows 'Owner is required' when submitting without owner", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Owner is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Owner is required");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows all required field errors simultaneously when form is empty", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
      expect(screen.getByText("Account is required")).toBeInTheDocument();
      expect(screen.getByText("Amount is required")).toBeInTheDocument();
      expect(screen.getByText("Close date is required")).toBeInTheDocument();
      expect(screen.getByText("Owner is required")).toBeInTheDocument();
    });
  });

  it("does NOT submit (call fetch) when required fields are empty", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    // Fetch should NOT have been called for form submission
    // (only for account search debounce which is separate)
    const fetchCalls = (global.fetch as ReturnType<typeof vi.fn>).mock.calls;
    const submissionCalls = fetchCalls.filter(
      (call: unknown[]) => {
        const url = String(call[0]);
        return url.includes("/api/opportunities") && !url.includes("/api/accounts");
      }
    );
    expect(submissionCalls).toHaveLength(0);
  });

  it("does NOT submit when amount is negative", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    // Fill some fields but use negative amount
    const nameInput = screen.getByLabelText(/name/i);
    await user.type(nameInput, "Test Deal");

    const amountInput = screen.getByLabelText(/amount/i);
    await user.type(amountInput, "-100");

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Amount must be a positive number")).toBeInTheDocument();
    });

    // Should not have submitted
    const fetchCalls = (global.fetch as ReturnType<typeof vi.fn>).mock.calls;
    const submissionCalls = fetchCalls.filter(
      (call: unknown[]) => {
        const url = String(call[0]);
        return url === "/api/opportunities";
      }
    );
    expect(submissionCalls).toHaveLength(0);
  });

  it("error messages are rendered with role='alert' for accessibility", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      const alerts = screen.getAllByRole("alert");
      // Should have at least 5 required field errors (name, account, amount, close date, owner)
      expect(alerts.length).toBeGreaterThanOrEqual(5);
    });
  });

  it("error messages are displayed as visible red text", async () => {
    const user = userEvent.setup();
    render(
      <OpportunityFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create opportunity/i });
    await user.click(submitBtn);

    await waitFor(() => {
      const nameError = screen.getByText("Name is required");
      expect(nameError).toBeVisible();
      expect(nameError.className).toContain("text-red-600");
    });
  });
});
