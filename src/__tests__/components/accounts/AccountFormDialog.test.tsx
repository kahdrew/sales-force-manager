import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
  usePathname: () => "/accounts",
}));

import AccountFormDialog from "@/components/accounts/AccountFormDialog";

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = vi.fn();
});

describe("AccountFormDialog Validation", () => {
  it("shows 'Name is required' when submitting with empty name", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    // Verify it's rendered as an alert with red styling
    const errorEl = screen.getByText("Name is required");
    expect(errorEl).toHaveAttribute("role", "alert");
    expect(errorEl.tagName).toBe("P");
  });

  it("shows 'Industry is required' when submitting without industry", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Industry is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Industry is required");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows 'Segment is required' when submitting without segment", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Segment is required")).toBeInTheDocument();
    });

    const errorEl = screen.getByText("Segment is required");
    expect(errorEl).toHaveAttribute("role", "alert");
  });

  it("shows all required field errors simultaneously when form is empty", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
      expect(screen.getByText("Industry is required")).toBeInTheDocument();
      expect(screen.getByText("Segment is required")).toBeInTheDocument();
    });
  });

  it("shows validation error for negative employee count", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const empInput = screen.getByLabelText(/employee count/i);
    await user.clear(empInput);
    await user.type(empInput, "-5");

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Employee count must be a non-negative number")
      ).toBeInTheDocument();
    });
  });

  it("shows validation error for negative ARR", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const arrInput = screen.getByLabelText(/arr/i);
    await user.clear(arrInput);
    await user.type(arrInput, "-100");

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("ARR must be a non-negative number")
      ).toBeInTheDocument();
    });
  });

  it("does NOT submit (call fetch) when required fields are empty", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    // Fetch should NOT have been called
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("does NOT submit when numeric values are negative", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    // Fill required fields
    const nameInput = screen.getByLabelText(/name/i);
    await user.type(nameInput, "Test Corp");

    // Select industry
    const industrySelect = screen.getByLabelText(/industry/i);
    await user.selectOptions(industrySelect, "Technology");

    // Select segment
    const segmentSelect = screen.getByLabelText(/segment/i);
    await user.selectOptions(segmentSelect, "Enterprise");

    // Select ICP tier
    const icpSelect = screen.getByLabelText(/icp tier/i);
    await user.selectOptions(icpSelect, "Tier 1");

    // Enter negative employee count
    const empInput = screen.getByLabelText(/employee count/i);
    await user.clear(empInput);
    await user.type(empInput, "-10");

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Employee count must be a non-negative number")
      ).toBeInTheDocument();
    });

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("clears errors on successful revalidation", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ _id: "new-id", name: "Test" }),
    });

    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={onSuccess}
      />
    );

    // First submit without filling -> should show errors
    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });

    // Now fill in required fields
    const nameInput = screen.getByLabelText(/name/i);
    await user.type(nameInput, "Test Corp");

    const industrySelect = screen.getByLabelText(/industry/i);
    await user.selectOptions(industrySelect, "Technology");

    const segmentSelect = screen.getByLabelText(/segment/i);
    await user.selectOptions(segmentSelect, "Enterprise");

    const icpSelect = screen.getByLabelText(/icp tier/i);
    await user.selectOptions(icpSelect, "Tier 1");

    // Submit again
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.queryByText("Name is required")).not.toBeInTheDocument();
    });
  });

  it("error messages are rendered with role='alert' for accessibility", async () => {
    const user = userEvent.setup();
    render(
      <AccountFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const submitBtn = screen.getByRole("button", { name: /create account/i });
    await user.click(submitBtn);

    await waitFor(() => {
      const alerts = screen.getAllByRole("alert");
      // Should have at least the 3 required field errors (name, industry, segment)
      // plus icpTier
      expect(alerts.length).toBeGreaterThanOrEqual(3);
    });
  });
});
