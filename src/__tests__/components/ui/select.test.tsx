import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Select } from "@/components/ui/select";

const options = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
  { value: "c", label: "Option C" },
];

describe("Select", () => {
  it("renders a select element with options", () => {
    render(<Select options={options} aria-label="Test select" />);
    const select = screen.getByRole("combobox", { name: /test select/i });
    expect(select).toBeDefined();
    expect(select.tagName).toBe("SELECT");
  });

  it("renders all options", () => {
    render(<Select options={options} aria-label="Test select" />);
    const optionElements = screen.getAllByRole("option");
    expect(optionElements.length).toBe(3);
  });

  it("renders with placeholder", () => {
    render(
      <Select
        options={options}
        placeholder="Select an option"
        defaultValue=""
        aria-label="Test select"
      />
    );
    const placeholder = screen.getByText("Select an option");
    expect(placeholder).toBeDefined();
  });

  it("renders with label", () => {
    render(<Select options={options} label="Category" />);
    const label = screen.getByText("Category");
    expect(label).toBeDefined();
    expect(label.tagName).toBe("LABEL");
  });

  it("renders with error message", () => {
    render(
      <Select options={options} error="Selection required" aria-label="Test" />
    );
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Selection required");
  });

  it("applies error styling when error is present", () => {
    render(
      <Select options={options} error="Required" aria-label="Test select" />
    );
    const select = screen.getByRole("combobox", { name: /test select/i });
    expect(select.className).toContain("border-red-500");
  });

  it("handles selection changes", async () => {
    const user = userEvent.setup();
    render(<Select options={options} aria-label="Test select" />);
    const select = screen.getByRole("combobox", {
      name: /test select/i,
    }) as HTMLSelectElement;
    await user.selectOptions(select, "b");
    expect(select.value).toBe("b");
  });

  it("is disabled when disabled prop is set", () => {
    render(
      <Select options={options} disabled aria-label="Test select" />
    );
    const select = screen.getByRole("combobox", {
      name: /test select/i,
    }) as HTMLSelectElement;
    expect(select.disabled).toBe(true);
  });
});
