"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  CONTACT_ROLES,
  ENGAGEMENT_LEVELS,
  RELATIONSHIP_STRENGTHS,
} from "@/types";
import type { IContact } from "@/types";
import { Search } from "lucide-react";

interface ContactFormData {
  name: string;
  title: string;
  email: string;
  phone: string;
  role: string;
  persona: string;
  accountId: string;
  relationshipStrength: string;
  engagementLevel: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  role?: string;
  accountId?: string;
}

type ContactLike = Omit<IContact, "_id" | "accountId"> & {
  _id?: string | import("mongoose").Types.ObjectId;
  accountId:
    | string
    | import("mongoose").Types.ObjectId
    | { _id: string; name: string };
};

interface AccountOption {
  _id: string;
  name: string;
}

interface ContactFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact?: ContactLike | null;
  onSuccess: () => void;
  preselectedAccountId?: string;
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function getAccountIdFromContact(contact?: ContactLike | null): string {
  if (!contact) return "";
  const aid = contact.accountId;
  if (typeof aid === "string") return aid;
  if (aid && typeof aid === "object" && "_id" in aid) return String(aid._id);
  return String(aid);
}

function getInitialFormData(
  contact?: ContactLike | null,
  preselectedAccountId?: string
): ContactFormData {
  if (contact) {
    return {
      name: contact.name || "",
      title: contact.title || "",
      email: contact.email || "",
      phone: contact.phone || "",
      role: contact.role || "",
      persona: contact.persona || "",
      accountId: getAccountIdFromContact(contact),
      relationshipStrength: contact.relationshipStrength || "Weak",
      engagementLevel: contact.engagementLevel || "Neutral",
    };
  }
  return {
    name: "",
    title: "",
    email: "",
    phone: "",
    role: "",
    persona: "",
    accountId: preselectedAccountId || "",
    relationshipStrength: "Weak",
    engagementLevel: "Neutral",
  };
}

function ContactFormContent({
  contact,
  onOpenChange,
  onSuccess,
  preselectedAccountId,
}: Omit<ContactFormDialogProps, "open">) {
  const isEditing = !!contact;
  const [formData, setFormData] = useState<ContactFormData>(
    getInitialFormData(contact, preselectedAccountId)
  );
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Account search state
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [accountSearch, setAccountSearch] = useState("");
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [selectedAccountName, setSelectedAccountName] = useState(() => {
    if (contact && contact.accountId) {
      const aid = contact.accountId;
      if (typeof aid === "object" && "_id" in aid && "name" in aid) {
        return aid.name;
      }
    }
    return "";
  });
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Search accounts
  const fetchAccounts = useCallback(
    (searchTerm: string) => {
      setAccountsLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.set("search", searchTerm);
      params.set("limit", "20");

      fetch(`/api/accounts?${params.toString()}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setAccounts(
              data.accounts.map((a: { _id: string; name: string }) => ({
                _id: a._id,
                name: a.name,
              }))
            );
          }
          setAccountsLoading(false);
        })
        .catch(() => setAccountsLoading(false));
    },
    []
  );

  useEffect(() => {
    if (showAccountDropdown) {
      const timer = setTimeout(() => fetchAccounts(accountSearch), 200);
      return () => clearTimeout(timer);
    }
  }, [accountSearch, showAccountDropdown, fetchAccounts]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowAccountDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function validate(): boolean {
    const newErrors: ContactFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = "Please provide a valid email address";
    }
    if (!formData.role) {
      newErrors.role = "Role is required";
    }
    if (!formData.accountId) {
      newErrors.accountId = "Account is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError("");

    const body = {
      name: formData.name.trim(),
      title: formData.title.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      role: formData.role,
      persona: formData.persona.trim(),
      accountId: formData.accountId,
      relationshipStrength: formData.relationshipStrength,
      engagementLevel: formData.engagementLevel,
    };

    try {
      const url = isEditing
        ? `/api/contacts/${String(contact?._id)}`
        : "/api/contacts";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setServerError(data.error || "Failed to save contact");
        return;
      }

      onSuccess();
      onOpenChange(false);
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function selectAccount(account: AccountOption) {
    setFormData((prev) => ({ ...prev, accountId: account._id }));
    setSelectedAccountName(account.name);
    setAccountSearch("");
    setShowAccountDropdown(false);
  }

  return (
    <DialogContent
      onClose={() => onOpenChange(false)}
      className="max-h-[90vh] overflow-y-auto"
    >
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Edit Contact" : "New Contact"}
        </DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit} noValidate>
        <DialogBody className="space-y-4">
          {serverError && (
            <div
              className="rounded-md bg-red-50 p-3 text-sm text-red-600"
              role="alert"
            >
              {serverError}
            </div>
          )}

          <Input
            label="Name *"
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            error={errors.name}
            placeholder="Enter contact name"
          />

          <Input
            label="Title"
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Enter job title"
          />

          <Input
            label="Email *"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            error={errors.email}
            placeholder="Enter email address"
          />

          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            placeholder="Enter phone number"
          />

          <Select
            label="Role *"
            value={formData.role}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, role: e.target.value }))
            }
            options={CONTACT_ROLES.map((r) => ({ value: r, label: r }))}
            placeholder="Select role"
            error={errors.role}
          />

          <Input
            label="Persona"
            value={formData.persona}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, persona: e.target.value }))
            }
            placeholder="Enter persona type"
          />

          {/* Searchable Account Select */}
          <div className="flex flex-col gap-1.5" ref={dropdownRef}>
            <label className="text-sm font-medium text-zinc-700">
              Account *
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={
                  showAccountDropdown
                    ? accountSearch
                    : selectedAccountName
                }
                onChange={(e) => {
                  setAccountSearch(e.target.value);
                  if (!showAccountDropdown) setShowAccountDropdown(true);
                }}
                onFocus={() => {
                  setShowAccountDropdown(true);
                  setAccountSearch("");
                }}
                placeholder="Search for an account..."
                className={`flex h-10 w-full rounded-md border bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 ${
                  errors.accountId
                    ? "border-red-500 focus-visible:ring-red-500"
                    : "border-zinc-300"
                }`}
                aria-label="Search accounts"
              />
              {showAccountDropdown && (
                <div className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-zinc-200 bg-white shadow-lg">
                  {accountsLoading && (
                    <div className="px-3 py-2 text-sm text-zinc-400">
                      Loading...
                    </div>
                  )}
                  {!accountsLoading && accounts.length === 0 && (
                    <div className="px-3 py-2 text-sm text-zinc-400">
                      No accounts found
                    </div>
                  )}
                  {!accountsLoading &&
                    accounts.map((account) => (
                      <button
                        key={account._id}
                        type="button"
                        className="w-full px-3 py-2 text-left text-sm text-zinc-900 hover:bg-zinc-100"
                        onClick={() => selectAccount(account)}
                      >
                        {account.name}
                      </button>
                    ))}
                </div>
              )}
            </div>
            {errors.accountId && (
              <p className="text-sm text-red-600" role="alert">
                {errors.accountId}
              </p>
            )}
          </div>

          <Select
            label="Relationship Strength"
            value={formData.relationshipStrength}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                relationshipStrength: e.target.value,
              }))
            }
            options={RELATIONSHIP_STRENGTHS.map((s) => ({
              value: s,
              label: s,
            }))}
            placeholder="Select strength"
          />

          <Select
            label="Engagement Level"
            value={formData.engagementLevel}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                engagementLevel: e.target.value,
              }))
            }
            options={ENGAGEMENT_LEVELS.map((l) => ({
              value: l,
              label: l,
            }))}
            placeholder="Select engagement level"
          />
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Contact"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export default function ContactFormDialog({
  open,
  onOpenChange,
  contact,
  onSuccess,
  preselectedAccountId,
}: ContactFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <ContactFormContent
          contact={contact}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
          preselectedAccountId={preselectedAccountId}
        />
      )}
    </Dialog>
  );
}
