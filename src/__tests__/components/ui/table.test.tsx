import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

describe("Table", () => {
  const renderTable = () =>
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>John Doe</TableCell>
            <TableCell>john@example.com</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Jane Smith</TableCell>
            <TableCell>jane@example.com</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

  it("renders a table element", () => {
    renderTable();
    const table = screen.getByRole("table");
    expect(table).toBeDefined();
  });

  it("renders column headers", () => {
    renderTable();
    expect(screen.getByText("Name")).toBeDefined();
    expect(screen.getByText("Email")).toBeDefined();
  });

  it("renders table data cells", () => {
    renderTable();
    expect(screen.getByText("John Doe")).toBeDefined();
    expect(screen.getByText("john@example.com")).toBeDefined();
    expect(screen.getByText("Jane Smith")).toBeDefined();
    expect(screen.getByText("jane@example.com")).toBeDefined();
  });

  it("renders correct number of rows", () => {
    renderTable();
    const rows = screen.getAllByRole("row");
    // 1 header row + 2 body rows
    expect(rows.length).toBe(3);
  });

  it("applies column header styling", () => {
    renderTable();
    const header = screen.getByText("Name");
    expect(header.tagName).toBe("TH");
    expect(header.className).toContain("font-medium");
  });

  it("applies cell padding", () => {
    renderTable();
    const cell = screen.getByText("John Doe");
    expect(cell.tagName).toBe("TD");
    expect(cell.className).toContain("px-4");
  });

  it("wraps table in overflow container", () => {
    renderTable();
    const table = screen.getByRole("table");
    const wrapper = table.parentElement;
    expect(wrapper?.className).toContain("overflow-auto");
  });

  it("merges custom className on Table", () => {
    render(
      <Table className="custom-table">
        <TableBody>
          <TableRow>
            <TableCell>Test</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    const table = screen.getByRole("table");
    expect(table.className).toContain("custom-table");
  });
});
