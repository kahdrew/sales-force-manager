import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

// Mock next/navigation
const mockPush = vi.fn();
const mockParams = { id: "test-contact-id-123" };
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useParams: () => mockParams,
  usePathname: () => "/contacts",
}));

import ContactsPage from "@/app/contacts/page";
import ContactFormDialog from "@/components/contacts/ContactFormDialog";
import DeleteContactDialog from "@/components/contacts/DeleteContactDialog";

const mockContacts = [
  {
    _id: "con1",
    name: "Sarah Chen",
    title: "VP of Engineering",
    email: "sarah.chen@techvision.com",
    phone: "+1-555-0101",
    role: "Decision Maker",
    persona: "Technical Leader",
    accountId: { _id: "acc1", name: "TechVision Solutions" },
    relationshipStrength: "Strong",
    engagementLevel: "Champion",
  },
  {
    _id: "con2",
    name: "Michael Brooks",
    title: "CFO",
    email: "mbrooks@summit.com",
    phone: "",
    role: "Economic Buyer",
    persona: "Finance Executive",
    accountId: { _id: "acc2", name: "Summit Financial Group" },
    relationshipStrength: "Medium",
    engagementLevel: "Supporter",
  },
  {
    _id: "con3",
    name: "José García-López",
    title: "",
    email: "jose.garcia-lopez+test@very-long-domain-name-example.international",
    phone: "+44 20 7946 0958",
    role: "Influencer",
    persona: "",
    accountId: { _id: "acc3", name: "GlobalTech Inc." },
    relationshipStrength: "Weak",
    engagementLevel: "Neutral",
  },
  {
    _id: "con4",
    name: "Patricia O'Sullivan",
    title: "Procurement Lead",
    email: "patricia@acme.com",
    phone: "",
    role: "Gatekeeper",
    persona: "Procurement",
    accountId: { _id: "acc1", name: "TechVision Solutions" },
    relationshipStrength: "Weak",
    engagementLevel: "Blocker",
  },
];

const mockAccountOptions = [
  { _id: "acc1", name: "TechVision Solutions" },
  { _id: "acc2", name: "Summit Financial Group" },
  { _id: "acc3", name: "GlobalTech Inc." },
];

function mockFetchSuccess(contacts = mockContacts) {
  global.fetch = vi.fn().mockImplementation((url: string) => {
    if (url.includes("/api/accounts")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            accounts: mockAccountOptions,
            total: mockAccountOptions.length,
            page: 1,
            limit: 100,
            totalPages: 1,
          }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          contacts,
          total: contacts.length,
          page: 1,
          limit: 10,
          totalPages: 1,
        }),
    });
  });
}

function mockFetchEmpty() {
  global.fetch = vi.fn().mockImplementation((url: string) => {
    if (url.includes("/api/accounts")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            accounts: [],
            total: 0,
            page: 1,
            limit: 100,
            totalPages: 0,
          }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          contacts: [],
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        }),
    });
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockFetchSuccess();
});

describe("ContactsPage", () => {
  it("renders Contacts heading", async () => {
    render(<ContactsPage />);
    expect(
      screen.getByRole("heading", { name: "Contacts" })
    ).toBeInTheDocument();
  });

  it("renders New Contact button", async () => {
    render(<ContactsPage />);
    expect(
      screen.getByRole("button", { name: /new contact/i })
    ).toBeInTheDocument();
  });

  it("renders search input", async () => {
    render(<ContactsPage />);
    expect(
      screen.getByPlaceholderText("Search by name or email...")
    ).toBeInTheDocument();
  });

  it("renders contacts data table after loading", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });
    expect(screen.getByText("Michael Brooks")).toBeInTheDocument();
  });

  it("displays contact email in table", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(
        screen.getByText("sarah.chen@techvision.com")
      ).toBeInTheDocument();
    });
  });

  it("displays linked account name", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });
    // Account names appear in the table cells
    const techVisionCells = screen.getAllByText("TechVision Solutions");
    expect(techVisionCells.length).toBeGreaterThanOrEqual(1);
  });

  it("displays engagement level color-coded badges", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });
    // Check all 4 engagement levels are present (using getAllByText since filter dropdown also has these)
    const championElements = screen.getAllByText("Champion");
    expect(championElements.length).toBeGreaterThanOrEqual(2); // badge + dropdown option
    const supporterElements = screen.getAllByText("Supporter");
    expect(supporterElements.length).toBeGreaterThanOrEqual(2);
    const neutralElements = screen.getAllByText("Neutral");
    expect(neutralElements.length).toBeGreaterThanOrEqual(2);
    const blockerElements = screen.getAllByText("Blocker");
    expect(blockerElements.length).toBeGreaterThanOrEqual(2);
  });

  it("displays relationship strength indicators", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });
    // Using getAllByText since filter dropdown also has these values
    const strongElements = screen.getAllByText("Strong");
    expect(strongElements.length).toBeGreaterThanOrEqual(2); // indicator + dropdown option
    const mediumElements = screen.getAllByText("Medium");
    expect(mediumElements.length).toBeGreaterThanOrEqual(2);
    const weakElements = screen.getAllByText("Weak");
    expect(weakElements.length).toBeGreaterThanOrEqual(2);
  });

  it("handles Unicode characters in names", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("José García-López")).toBeInTheDocument();
    });
  });

  it("handles special characters in names (apostrophe)", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Patricia O'Sullivan")).toBeInTheDocument();
    });
  });

  it("handles long email addresses", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(
        screen.getByText(
          "jose.garcia-lopez+test@very-long-domain-name-example.international"
        )
      ).toBeInTheDocument();
    });
  });

  it("renders empty state when no contacts and no filters", async () => {
    mockFetchEmpty();
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("No contacts yet")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: /create contact/i })
    ).toBeInTheDocument();
  });

  it("renders sort buttons in column headers", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: /sort by name/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sort by account/i })
    ).toBeInTheDocument();
  });

  it("calls fetch with correct search param", async () => {
    const user = userEvent.setup();
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(
      "Search by name or email..."
    );
    await user.clear(searchInput);
    await user.type(searchInput, "sarah");

    await waitFor(() => {
      const lastCall = (
        global.fetch as ReturnType<typeof vi.fn>
      ).mock.calls.at(-1);
      expect(lastCall?.[0]).toContain("search=sarah");
    });
  });

  it("renders filter dropdowns", async () => {
    render(<ContactsPage />);
    const selects = screen.getAllByRole("combobox");
    expect(selects.length).toBeGreaterThanOrEqual(3); // engagement, strength, account
  });

  it("navigates to contact detail on row click", async () => {
    const user = userEvent.setup();
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("Sarah Chen")).toBeInTheDocument();
    });

    const row = screen.getByText("Sarah Chen").closest("tr");
    if (row) await user.click(row);

    expect(mockPush).toHaveBeenCalledWith("/contacts/con1");
  });

  it("displays title or dash for empty title", async () => {
    render(<ContactsPage />);
    await waitFor(() => {
      expect(screen.getByText("VP of Engineering")).toBeInTheDocument();
    });
    // Empty title should show "—"
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThanOrEqual(1);
  });
});

describe("ContactFormDialog", () => {
  it("renders create form when open and no contact provided", () => {
    render(
      <ContactFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.getByRole("heading", { name: "New Contact" })
    ).toBeInTheDocument();
  });

  it("renders edit form when contact is provided", () => {
    const contact = {
      _id: "con1" as unknown as import("mongoose").Types.ObjectId,
      name: "Test User",
      title: "CTO",
      email: "test@example.com",
      phone: "+1-555-0100",
      role: "Decision Maker" as const,
      persona: "Tech Leader",
      accountId: { _id: "acc1", name: "Test Corp" },
      relationshipStrength: "Strong" as const,
      engagementLevel: "Champion" as const,
    };
    render(
      <ContactFormDialog
        open={true}
        onOpenChange={() => {}}
        contact={contact}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.getByRole("heading", { name: "Edit Contact" })
    ).toBeInTheDocument();
  });

  it("shows all form fields", () => {
    render(
      <ContactFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByText("Create Contact")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
  });

  it("shows validation errors for empty required fields on submit", async () => {
    const user = userEvent.setup();
    render(
      <ContactFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    const submitBtn = screen.getByText("Create Contact");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument();
    });
    expect(screen.getByText("Email is required")).toBeInTheDocument();
  });

  it("shows validation error for invalid email format", async () => {
    const user = userEvent.setup();
    render(
      <ContactFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );

    const nameInput = screen.getByPlaceholderText("Enter contact name");
    await user.type(nameInput, "Test User");

    const emailInput = screen.getByPlaceholderText("Enter email address");
    await user.type(emailInput, "not-an-email");

    const submitBtn = screen.getByText("Create Contact");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Please provide a valid email address")
      ).toBeInTheDocument();
    });
  });

  it("does not render when closed", () => {
    render(
      <ContactFormDialog
        open={false}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.queryByRole("heading", { name: "New Contact" })
    ).not.toBeInTheDocument();
  });

  it("shows searchable account select", () => {
    render(
      <ContactFormDialog
        open={true}
        onOpenChange={() => {}}
        onSuccess={() => {}}
      />
    );
    expect(
      screen.getByPlaceholderText("Search for an account...")
    ).toBeInTheDocument();
  });
});

describe("DeleteContactDialog", () => {
  it("renders confirmation with contact name", () => {
    render(
      <DeleteContactDialog
        open={true}
        onOpenChange={() => {}}
        contactId="con1"
        contactName="Sarah Chen"
        onSuccess={() => {}}
      />
    );
    expect(
      screen.getByRole("heading", { name: "Delete Contact" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Sarah Chen/)).toBeInTheDocument();
  });

  it("has cancel and delete buttons", () => {
    render(
      <DeleteContactDialog
        open={true}
        onOpenChange={() => {}}
        contactId="con1"
        contactName="Sarah Chen"
        onSuccess={() => {}}
      />
    );
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /delete contact/i })
    ).toBeInTheDocument();
  });

  it("calls DELETE endpoint when confirmed", async () => {
    const mockOnSuccess = vi.fn();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });

    const user = userEvent.setup();
    render(
      <DeleteContactDialog
        open={true}
        onOpenChange={() => {}}
        contactId="con1"
        contactName="Sarah Chen"
        onSuccess={mockOnSuccess}
      />
    );

    const deleteBtn = screen.getByRole("button", {
      name: /delete contact/i,
    });
    await user.click(deleteBtn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/contacts/con1", {
        method: "DELETE",
      });
    });
  });

  it("does not render when closed", () => {
    render(
      <DeleteContactDialog
        open={false}
        onOpenChange={() => {}}
        contactId="con1"
        contactName="Sarah Chen"
        onSuccess={() => {}}
      />
    );
    expect(
      screen.queryByText("Delete Contact")
    ).not.toBeInTheDocument();
  });
});
