import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Skeleton } from "@/components/ui/skeleton";

describe("Skeleton", () => {
  it("renders a div element", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton).toBeDefined();
    expect(skeleton.tagName).toBe("DIV");
  });

  it("applies animate-pulse", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.className).toContain("animate-pulse");
  });

  it("applies rounded-md", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.className).toContain("rounded-lg");
  });

  it("applies background color", () => {
    render(<Skeleton data-testid="skeleton" />);
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.className).toContain("bg-gradient-to-r");
  });

  it("merges custom className", () => {
    render(
      <Skeleton data-testid="skeleton" className="h-10 w-full" />
    );
    const skeleton = screen.getByTestId("skeleton");
    expect(skeleton.className).toContain("h-10");
    expect(skeleton.className).toContain("w-full");
  });

  it("can be used for different shapes", () => {
    render(
      <div>
        <Skeleton data-testid="line" className="h-4 w-64" />
        <Skeleton data-testid="circle" className="h-12 w-12 rounded-full" />
        <Skeleton data-testid="block" className="h-32 w-full" />
      </div>
    );
    expect(screen.getByTestId("line")).toBeDefined();
    expect(screen.getByTestId("circle")).toBeDefined();
    expect(screen.getByTestId("block")).toBeDefined();
  });
});
