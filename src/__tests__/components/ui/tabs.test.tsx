import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

describe("Tabs", () => {
  const renderTabs = () =>
    render(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
          <TabsTrigger value="tab3">Tab 3</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2">Content 2</TabsContent>
        <TabsContent value="tab3">Content 3</TabsContent>
      </Tabs>
    );

  it("renders tabs with triggers", () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: /tab 1/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /tab 2/i })).toBeDefined();
    expect(screen.getByRole("tab", { name: /tab 3/i })).toBeDefined();
  });

  it("shows default tab content", () => {
    renderTabs();
    expect(screen.getByText("Content 1")).toBeDefined();
    expect(screen.queryByText("Content 2")).toBeNull();
    expect(screen.queryByText("Content 3")).toBeNull();
  });

  it("switches tab content on click", async () => {
    const user = userEvent.setup();
    renderTabs();

    await user.click(screen.getByRole("tab", { name: /tab 2/i }));
    expect(screen.queryByText("Content 1")).toBeNull();
    expect(screen.getByText("Content 2")).toBeDefined();
  });

  it("marks active tab with aria-selected", async () => {
    const user = userEvent.setup();
    renderTabs();

    const tab1 = screen.getByRole("tab", { name: /tab 1/i });
    expect(tab1.getAttribute("aria-selected")).toBe("true");

    await user.click(screen.getByRole("tab", { name: /tab 2/i }));
    expect(tab1.getAttribute("aria-selected")).toBe("false");
    expect(
      screen.getByRole("tab", { name: /tab 2/i }).getAttribute("aria-selected")
    ).toBe("true");
  });

  it("renders tablist role", () => {
    renderTabs();
    const tablist = screen.getByRole("tablist");
    expect(tablist).toBeDefined();
  });

  it("renders tabpanel role for active content", () => {
    renderTabs();
    const tabpanel = screen.getByRole("tabpanel");
    expect(tabpanel).toBeDefined();
    expect(tabpanel.textContent).toBe("Content 1");
  });
});
