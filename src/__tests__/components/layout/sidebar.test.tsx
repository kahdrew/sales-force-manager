import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import Sidebar, {
  navItems,
  isActive,
} from "@/components/layout/Sidebar";

// Mock next/navigation
const mockPathname = vi.fn().mockReturnValue("/");
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

describe("Sidebar", () => {
  it("renders the sidebar element", () => {
    render(<Sidebar />);
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toBeInTheDocument();
  });

  it("renders all 11 navigation links", () => {
    render(<Sidebar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = nav.querySelectorAll("a");
    expect(links).toHaveLength(11);
  });

  it("renders correct labels for all nav items", () => {
    render(<Sidebar />);
    const expectedLabels = [
      "Dashboard",
      "Accounts",
      "Contacts",
      "Opportunities",
      "Meetings",
      "Pipeline",
      "Forecasting",
      "Deal Inspections",
      "Value Cards",
      "Coaching",
      "Win/Loss",
    ];
    for (const label of expectedLabels) {
      expect(screen.getByRole("navigation", { name: "Main navigation" })).toHaveTextContent(label);
    }
  });

  it("renders correct hrefs for all nav items", () => {
    render(<Sidebar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const expectedHrefs = [
      "/",
      "/pipeline",
      "/forecasting",
      "/accounts",
      "/contacts",
      "/opportunities",
      "/meetings",
      "/inspections",
      "/value-cards",
      "/coaching",
      "/win-loss",
    ];
    const links = nav.querySelectorAll("a");
    const hrefs = Array.from(links).map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(expectedHrefs);
  });

  it("highlights the active link for root path", () => {
    mockPathname.mockReturnValue("/");
    render(<Sidebar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = nav.querySelectorAll("a");
    // Dashboard link (first) should have active styling
    expect(links[0].className).toContain("bg-indigo-600");
    expect(links[0].getAttribute("aria-current")).toBe("page");
    // Other links should NOT have active styling
    expect(links[1].className).not.toContain("bg-indigo-600");
    expect(links[1].getAttribute("aria-current")).toBeNull();
  });

  it("highlights the correct link for /accounts path", () => {
    mockPathname.mockReturnValue("/accounts");
    render(<Sidebar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = nav.querySelectorAll("a");
    // Dashboard should NOT be active
    expect(links[0].className).not.toContain("bg-indigo-600");
    // Accounts (index 3) should be active (after Dashboard, Pipeline, Forecasting)
    expect(links[3].className).toContain("bg-indigo-600");
    expect(links[3].getAttribute("aria-current")).toBe("page");
  });

  it("highlights links for nested paths", () => {
    mockPathname.mockReturnValue("/accounts/123");
    render(<Sidebar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = nav.querySelectorAll("a");
    // Accounts should still be active for nested routes (index 3)
    expect(links[3].className).toContain("bg-indigo-600");
  });

  it("renders the SalesForce brand name", () => {
    render(<Sidebar />);
    expect(screen.getByText("SalesForce")).toBeInTheDocument();
  });

  it("has a collapse/expand toggle button", () => {
    render(<Sidebar />);
    const toggleBtn = screen.getByLabelText("Collapse sidebar");
    expect(toggleBtn).toBeInTheDocument();
  });

  it("collapses sidebar when toggle is clicked", async () => {
    const user = userEvent.setup();
    render(<Sidebar />);
    const sidebar = screen.getByTestId("sidebar");
    
    // Initially expanded (w-64)
    expect(sidebar.className).toContain("w-64");
    
    // Click collapse
    await user.click(screen.getByLabelText("Collapse sidebar"));
    
    // Should be collapsed (w-16)
    expect(sidebar.className).toContain("w-16");
    
    // Expand button should now show
    const expandBtn = screen.getByLabelText("Expand sidebar");
    expect(expandBtn).toBeInTheDocument();
  });

  it("renders mobile navigation bar", () => {
    render(<Sidebar />);
    const mobileNav = screen.getByTestId("mobile-nav");
    expect(mobileNav).toBeInTheDocument();
  });

  it("has proper aria labels for accessibility", () => {
    render(<Sidebar />);
    expect(
      screen.getByRole("navigation", { name: "Main navigation" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" })
    ).toBeInTheDocument();
  });
});

describe("isActive", () => {
  it("returns true for exact root match", () => {
    expect(isActive("/", "/")).toBe(true);
  });

  it("returns false for root when on another page", () => {
    expect(isActive("/accounts", "/")).toBe(false);
  });

  it("returns true for exact path match", () => {
    expect(isActive("/accounts", "/accounts")).toBe(true);
  });

  it("returns true for nested path match", () => {
    expect(isActive("/accounts/123", "/accounts")).toBe(true);
  });

  it("returns false for non-matching paths", () => {
    expect(isActive("/contacts", "/accounts")).toBe(false);
  });

  it("does not match partial path segments", () => {
    // /accounts-new should NOT match /accounts
    expect(isActive("/accounts-new", "/accounts")).toBe(false);
  });
});

describe("navItems", () => {
  it("has 11 navigation items", () => {
    expect(navItems).toHaveLength(11);
  });

  it("each item has label, href, and icon", () => {
    for (const item of navItems) {
      expect(item.label).toBeTruthy();
      expect(item.href).toBeTruthy();
      expect(item.icon).toBeDefined();
    }
  });
});
