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

  it("shows default tab content and hides others via CSS", () => {
    renderTabs();
    expect(screen.getByText("Content 1")).toBeDefined();
    // Inactive tabs are still in the DOM but hidden via display:none
    const content2 = screen.getByText("Content 2");
    expect((content2.closest('[role="tabpanel"]') as HTMLElement).style.display).toBe("none");
    const content3 = screen.getByText("Content 3");
    expect((content3.closest('[role="tabpanel"]') as HTMLElement).style.display).toBe("none");
  });

  it("switches tab content on click", async () => {
    const user = userEvent.setup();
    renderTabs();

    await user.click(screen.getByRole("tab", { name: /tab 2/i }));
    // Tab 1 is now hidden, Tab 2 is visible
    const content1Panel = screen.getByText("Content 1").closest('[role="tabpanel"]') as HTMLElement;
    expect(content1Panel.style.display).toBe("none");
    const content2Panel = screen.getByText("Content 2").closest('[role="tabpanel"]') as HTMLElement;
    expect(content2Panel.style.display).toBe("");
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

  it("renders tabpanel role for all content panels", () => {
    renderTabs();
    const tabpanels = screen.getAllByRole("tabpanel", { hidden: true });
    expect(tabpanels).toHaveLength(3);
    // Only the active panel should be visible (no display:none)
    const activePanel = tabpanels.find((p) => p.getAttribute("data-state") === "active")!;
    expect(activePanel.textContent).toBe("Content 1");
  });
});
