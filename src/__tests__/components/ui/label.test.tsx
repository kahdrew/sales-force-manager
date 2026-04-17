import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Label } from "@/components/ui/label";

describe("Label", () => {
  it("renders a label element", () => {
    render(<Label>Username</Label>);
    const label = screen.getByText("Username");
    expect(label).toBeDefined();
    expect(label.tagName).toBe("LABEL");
  });

  it("applies htmlFor attribute", () => {
    render(<Label htmlFor="email-input">Email</Label>);
    const label = screen.getByText("Email");
    expect(label.getAttribute("for")).toBe("email-input");
  });

  it("applies text-sm styling", () => {
    render(<Label>Test</Label>);
    const label = screen.getByText("Test");
    expect(label.className).toContain("text-sm");
  });

  it("applies font-medium styling", () => {
    render(<Label>Test</Label>);
    const label = screen.getByText("Test");
    expect(label.className).toContain("font-medium");
  });

  it("merges custom className", () => {
    render(<Label className="custom-label">Styled</Label>);
    const label = screen.getByText("Styled");
    expect(label.className).toContain("custom-label");
  });
});
