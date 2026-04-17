import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "@/components/ui/input";

describe("Input", () => {
  it("renders an input element", () => {
    render(<Input placeholder="Enter text" />);
    const input = screen.getByPlaceholderText("Enter text");
    expect(input).toBeDefined();
    expect(input.tagName).toBe("INPUT");
  });

  it("renders with label", () => {
    render(<Input label="Email" placeholder="Enter email" />);
    const label = screen.getByText("Email");
    expect(label).toBeDefined();
    expect(label.tagName).toBe("LABEL");
  });

  it("renders with error message", () => {
    render(<Input error="This field is required" />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("This field is required");
  });

  it("applies error styling when error is present", () => {
    render(<Input error="Required" placeholder="test" />);
    const input = screen.getByPlaceholderText("test");
    expect(input.className).toContain("border-red-500");
  });

  it("sets aria-invalid when error is present", () => {
    render(<Input error="Required" placeholder="test" />);
    const input = screen.getByPlaceholderText("test");
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("does not set aria-invalid without error", () => {
    render(<Input placeholder="test" />);
    const input = screen.getByPlaceholderText("test");
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("accepts text input", async () => {
    const user = userEvent.setup();
    render(<Input placeholder="Type here" />);
    const input = screen.getByPlaceholderText("Type here") as HTMLInputElement;
    await user.type(input, "hello");
    expect(input.value).toBe("hello");
  });

  it("forwards type prop", () => {
    render(<Input type="password" placeholder="pwd" />);
    const input = screen.getByPlaceholderText("pwd") as HTMLInputElement;
    expect(input.type).toBe("password");
  });

  it("is disabled when disabled prop is set", () => {
    render(<Input disabled placeholder="disabled" />);
    const input = screen.getByPlaceholderText("disabled") as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });

  it("merges custom className", () => {
    render(<Input className="custom-input" placeholder="styled" />);
    const input = screen.getByPlaceholderText("styled");
    expect(input.className).toContain("custom-input");
  });
});
