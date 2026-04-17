import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import AccountsPage from "@/app/accounts/page";
import ContactsPage from "@/app/contacts/page";
import OpportunitiesPage from "@/app/opportunities/page";
import MeetingsPage from "@/app/meetings/page";
import PipelinePage from "@/app/pipeline/page";
import ForecastingPage from "@/app/forecasting/page";
import InspectionsPage from "@/app/inspections/page";
import ValueCardsPage from "@/app/value-cards/page";
import CoachingPage from "@/app/coaching/page";
import WinLossPage from "@/app/win-loss/page";
import DashboardPage from "@/app/page";
import NotFound from "@/app/not-found";
import Loading from "@/app/loading";

describe("Dashboard Page", () => {
  it("renders Dashboard heading", () => {
    render(<DashboardPage />);
    expect(
      screen.getByRole("heading", { name: "Dashboard" })
    ).toBeInTheDocument();
  });

  it("renders welcome message", () => {
    render(<DashboardPage />);
    expect(
      screen.getByText("Welcome to Sales Force Manager")
    ).toBeInTheDocument();
  });
});

describe("Accounts Page", () => {
  it("renders Accounts heading", () => {
    render(<AccountsPage />);
    expect(
      screen.getByRole("heading", { name: "Accounts" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<AccountsPage />);
    expect(screen.getByText("No accounts yet")).toBeInTheDocument();
  });
});

describe("Contacts Page", () => {
  it("renders Contacts heading", () => {
    render(<ContactsPage />);
    expect(
      screen.getByRole("heading", { name: "Contacts" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<ContactsPage />);
    expect(screen.getByText("No contacts yet")).toBeInTheDocument();
  });
});

describe("Opportunities Page", () => {
  it("renders Opportunities heading", () => {
    render(<OpportunitiesPage />);
    expect(
      screen.getByRole("heading", { name: "Opportunities" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<OpportunitiesPage />);
    expect(screen.getByText("No opportunities yet")).toBeInTheDocument();
  });
});

describe("Meetings Page", () => {
  it("renders Meetings heading", () => {
    render(<MeetingsPage />);
    expect(
      screen.getByRole("heading", { name: "Meetings" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<MeetingsPage />);
    expect(screen.getByText("No meetings yet")).toBeInTheDocument();
  });
});

describe("Pipeline Page", () => {
  it("renders Pipeline heading", () => {
    render(<PipelinePage />);
    expect(
      screen.getByRole("heading", { name: "Pipeline" })
    ).toBeInTheDocument();
  });

  it("renders placeholder", () => {
    render(<PipelinePage />);
    expect(
      screen.getByText("Pipeline dashboard coming soon")
    ).toBeInTheDocument();
  });
});

describe("Forecasting Page", () => {
  it("renders Forecasting heading", () => {
    render(<ForecastingPage />);
    expect(
      screen.getByRole("heading", { name: "Forecasting" })
    ).toBeInTheDocument();
  });

  it("renders placeholder", () => {
    render(<ForecastingPage />);
    expect(
      screen.getByText("Forecast view coming soon")
    ).toBeInTheDocument();
  });
});

describe("Deal Inspections Page", () => {
  it("renders Deal Inspections heading", () => {
    render(<InspectionsPage />);
    expect(
      screen.getByRole("heading", { name: "Deal Inspections" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<InspectionsPage />);
    expect(screen.getByText("No deal inspections yet")).toBeInTheDocument();
  });
});

describe("Value Cards Page", () => {
  it("renders Value Cards heading", () => {
    render(<ValueCardsPage />);
    expect(
      screen.getByRole("heading", { name: "Value Cards" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<ValueCardsPage />);
    expect(screen.getByText("No value cards yet")).toBeInTheDocument();
  });
});

describe("Coaching Page", () => {
  it("renders Coaching heading", () => {
    render(<CoachingPage />);
    expect(
      screen.getByRole("heading", { name: "Coaching" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<CoachingPage />);
    expect(screen.getByText("No coaching sessions yet")).toBeInTheDocument();
  });
});

describe("Win/Loss Page", () => {
  it("renders Win/Loss heading", () => {
    render(<WinLossPage />);
    expect(
      screen.getByRole("heading", { name: "Win/Loss" })
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(<WinLossPage />);
    expect(screen.getByText("No win/loss records yet")).toBeInTheDocument();
  });
});

describe("Not Found Page", () => {
  it("renders 404 heading", () => {
    render(<NotFound />);
    expect(
      screen.getByText("404 — Page Not Found")
    ).toBeInTheDocument();
  });

  it("renders back to dashboard link", () => {
    render(<NotFound />);
    const link = screen.getByRole("link", { name: "Back to Dashboard" });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/");
  });
});

describe("Loading Page", () => {
  it("renders skeleton elements", () => {
    render(<Loading />);
    const skeletons = document.querySelectorAll(".animate-pulse");
    expect(skeletons.length).toBeGreaterThan(0);
  });
});
