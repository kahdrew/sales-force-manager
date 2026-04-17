import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Textarea } from "@/components/ui/textarea";

describe("Textarea", () => {
  it("renders a textarea element", () => {
    render(<Textarea placeholder="Enter text" />);
    const textarea = screen.getByPlaceholderText("Enter text");
    expect(textarea).toBeDefined();
    expect(textarea.tagName).toBe("TEXTAREA");
  });

  it("renders with label", () => {
    render(<Textarea label="Description" placeholder="Enter description" />);
    const label = screen.getByText("Description");
    expect(label).toBeDefined();
    expect(label.tagName).toBe("LABEL");
  });

  it("renders with error message", () => {
    render(<Textarea error="This field is required" />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("This field is required");
  });

  it("applies error styling when error is present", () => {
    render(<Textarea error="Required" placeholder="test" />);
    const textarea = screen.getByPlaceholderText("test");
    expect(textarea.className).toContain("border-red-500");
  });

  it("sets aria-invalid when error is present", () => {
    render(<Textarea error="Required" placeholder="test" />);
    const textarea = screen.getByPlaceholderText("test");
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
  });

  it("accepts text input", async () => {
    const user = userEvent.setup();
    render(<Textarea placeholder="Type here" />);
    const textarea = screen.getByPlaceholderText(
      "Type here"
    ) as HTMLTextAreaElement;
    await user.type(textarea, "hello world");
    expect(textarea.value).toBe("hello world");
  });

  it("is disabled when disabled prop is set", () => {
    render(<Textarea disabled placeholder="disabled" />);
    const textarea = screen.getByPlaceholderText(
      "disabled"
    ) as HTMLTextAreaElement;
    expect(textarea.disabled).toBe(true);
  });

  it("merges custom className", () => {
    render(<Textarea className="custom-textarea" placeholder="styled" />);
    const textarea = screen.getByPlaceholderText("styled");
    expect(textarea.className).toContain("custom-textarea");
  });
});
