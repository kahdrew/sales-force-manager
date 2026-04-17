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
import { Textarea } from "@/components/ui/textarea";
import { Search } from "lucide-react";
import {
  STAGES,
  FORECAST_CATEGORIES,
} from "@/types";
import type { IOpportunity, Stage, ForecastCategory } from "@/types";

interface AccountOption {
  _id: string;
  name: string;
}

interface OpportunityFormData {
  name: string;
  accountId: string;
  accountSearch: string;
  amount: string;
  closeDate: string;
  stage: Stage;
  owner: string;
  forecastCategory: ForecastCategory;
  description: string;
  source: string;
  nextStep: string;
}

interface OpportunityFormErrors {
  name?: string;
  accountId?: string;
  amount?: string;
  closeDate?: string;
  owner?: string;
  stage?: string;
  forecastCategory?: string;
}

type OpportunityLike = Omit<IOpportunity, "_id" | "accountId"> & {
  _id?: string | import("mongoose").Types.ObjectId;
  accountId:
    | import("mongoose").Types.ObjectId
    | { _id: string; name: string }
    | string;
};

interface OpportunityFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  opportunity?: OpportunityLike | null;
  onSuccess: () => void;
  preselectedAccountId?: string;
}

function formatDateForInput(date: Date | string | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

function getAccountIdFromOpportunity(opp: OpportunityLike): string {
  if (typeof opp.accountId === "string") return opp.accountId;
  if (opp.accountId && typeof opp.accountId === "object" && "_id" in opp.accountId) {
    return String(opp.accountId._id);
  }
  return String(opp.accountId);
}

function getAccountNameFromOpportunity(opp: OpportunityLike): string {
  if (opp.accountId && typeof opp.accountId === "object" && "name" in opp.accountId) {
    return (opp.accountId as { name: string }).name;
  }
  return "";
}

function getInitialFormData(opportunity?: OpportunityLike | null): OpportunityFormData {
  if (opportunity) {
    return {
      name: opportunity.name || "",
      accountId: getAccountIdFromOpportunity(opportunity),
      accountSearch: getAccountNameFromOpportunity(opportunity),
      amount: opportunity.amount?.toString() || "0",
      closeDate: formatDateForInput(opportunity.closeDate),
      stage: opportunity.stage || "Prospect",
      owner: opportunity.owner || "",
      forecastCategory: opportunity.forecastCategory || "Pipeline",
      description: opportunity.description || "",
      source: opportunity.source || "",
      nextStep: opportunity.nextStep || "",
    };
  }
  return {
    name: "",
    accountId: "",
    accountSearch: "",
    amount: "",
    closeDate: "",
    stage: "Prospect",
    owner: "",
    forecastCategory: "Pipeline",
    description: "",
    source: "",
    nextStep: "",
  };
}

function OpportunityFormContent({
  opportunity,
  onOpenChange,
  onSuccess,
  preselectedAccountId,
}: Omit<OpportunityFormDialogProps, "open">) {
  const isEditing = !!opportunity;
  const initialData = getInitialFormData(opportunity);
  // Apply preselectedAccountId to initial data (avoid setState in effect)
  if (preselectedAccountId && !isEditing && !initialData.accountId) {
    initialData.accountId = preselectedAccountId;
  }
  const [formData, setFormData] = useState<OpportunityFormData>(initialData);
  const [errors, setErrors] = useState<OpportunityFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Account search
  const [accountOptions, setAccountOptions] = useState<AccountOption[]>([]);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const accountSearchRef = useRef<HTMLDivElement>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  // Fetch preselected account name (only runs once on mount)
  useEffect(() => {
    if (preselectedAccountId && !isEditing) {
      fetch(`/api/accounts/${preselectedAccountId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data?.account?.name) {
            setFormData((prev) => ({
              ...prev,
              accountSearch: data.account.name,
            }));
          }
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        accountSearchRef.current &&
        !accountSearchRef.current.contains(e.target as Node)
      ) {
        setShowAccountDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchAccounts = useCallback((query: string) => {
    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    if (!query.trim()) {
      setAccountOptions([]);
      setAccountLoading(false);
      return;
    }

    setAccountLoading(true);
    fetch(`/api/accounts?search=${encodeURIComponent(query)}&limit=10`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        const accounts = (data.accounts || []).map(
          (a: { _id: string; name: string }) => ({
            _id: a._id,
            name: a.name,
          })
        );
        setAccountOptions(accounts);
        setAccountLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setAccountLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchAccounts(formData.accountSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [formData.accountSearch, searchAccounts]);

  function validate(): boolean {
    const newErrors: OpportunityFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (!formData.accountId) {
      newErrors.accountId = "Account is required";
    }
    if (!formData.amount || formData.amount.trim() === "") {
      newErrors.amount = "Amount is required";
    } else {
      const amountVal = Number(formData.amount);
      if (isNaN(amountVal) || amountVal < 0) {
        newErrors.amount = "Amount must be a non-negative number";
      }
    }
    if (!formData.closeDate) {
      newErrors.closeDate = "Close date is required";
    } else {
      const date = new Date(formData.closeDate);
      if (isNaN(date.getTime())) {
        newErrors.closeDate = "Invalid close date";
      }
    }
    if (!formData.owner.trim()) {
      newErrors.owner = "Owner is required";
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
      accountId: formData.accountId,
      amount: Number(formData.amount),
      closeDate: formData.closeDate,
      stage: formData.stage,
      owner: formData.owner.trim(),
      forecastCategory: formData.forecastCategory,
      description: formData.description.trim(),
      source: formData.source.trim(),
      nextStep: formData.nextStep.trim(),
    };

    try {
      const url = isEditing
        ? `/api/opportunities/${String(opportunity?._id)}`
        : "/api/opportunities";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setServerError(data.error || "Failed to save opportunity");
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
    setFormData((prev) => ({
      ...prev,
      accountId: account._id,
      accountSearch: account.name,
    }));
    setShowAccountDropdown(false);
  }

  const stageOptions = STAGES.map((s) => ({ value: s, label: s }));
  const forecastOptions = FORECAST_CATEGORIES.map((fc) => ({
    value: fc,
    label: fc,
  }));

  return (
    <DialogContent
      onClose={() => onOpenChange(false)}
      className="max-h-[90vh] overflow-y-auto"
    >
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Edit Opportunity" : "New Opportunity"}
        </DialogTitle>
      </DialogHeader>

      <form onSubmit={handleSubmit}>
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
            placeholder="Enter opportunity name"
          />

          {/* Account searchable select */}
          <div ref={accountSearchRef} className="relative flex flex-col gap-1.5">
            <label className="text-sm font-medium text-zinc-700">
              Account *
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={formData.accountSearch}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    accountSearch: e.target.value,
                    accountId: "",
                  }));
                  setShowAccountDropdown(true);
                }}
                onFocus={() => {
                  if (formData.accountSearch) setShowAccountDropdown(true);
                }}
                placeholder="Search accounts..."
                className={`flex h-10 w-full rounded-md border bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 ${
                  errors.accountId
                    ? "border-red-500 focus-visible:ring-red-500"
                    : "border-zinc-300"
                }`}
                aria-label="Search accounts"
              />
            </div>
            {showAccountDropdown && (
              <div className="absolute top-[calc(100%+2px)] left-0 right-0 z-50 max-h-48 overflow-y-auto rounded-md border border-zinc-200 bg-white shadow-lg">
                {accountLoading && (
                  <div className="p-3 text-sm text-zinc-500">Searching...</div>
                )}
                {!accountLoading && accountOptions.length === 0 && formData.accountSearch && (
                  <div className="p-3 text-sm text-zinc-500">
                    No accounts found
                  </div>
                )}
                {accountOptions.map((account) => (
                  <button
                    key={account._id}
                    type="button"
                    onClick={() => selectAccount(account)}
                    className="w-full px-3 py-2 text-left text-sm text-zinc-900 hover:bg-zinc-100"
                  >
                    {account.name}
                  </button>
                ))}
              </div>
            )}
            {errors.accountId && (
              <p className="text-sm text-red-600" role="alert">
                {errors.accountId}
              </p>
            )}
          </div>

          <Input
            label="Amount ($) *"
            type="text"
            inputMode="numeric"
            value={formData.amount}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, amount: e.target.value }))
            }
            error={errors.amount}
            placeholder="0"
          />

          <Input
            label="Close Date *"
            type="date"
            value={formData.closeDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, closeDate: e.target.value }))
            }
            error={errors.closeDate}
          />

          <Select
            label="Stage"
            value={formData.stage}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                stage: e.target.value as Stage,
              }))
            }
            options={stageOptions}
          />

          <Input
            label="Owner *"
            value={formData.owner}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, owner: e.target.value }))
            }
            error={errors.owner}
            placeholder="Enter owner name"
          />

          <Select
            label="Forecast Category"
            value={formData.forecastCategory}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                forecastCategory: e.target.value as ForecastCategory,
              }))
            }
            options={forecastOptions}
          />

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
            placeholder="Enter description"
          />

          <Input
            label="Source"
            value={formData.source}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, source: e.target.value }))
            }
            placeholder="Enter lead source"
          />

          <Input
            label="Next Step"
            value={formData.nextStep}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, nextStep: e.target.value }))
            }
            placeholder="Enter next step"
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
                : "Create Opportunity"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export default function OpportunityFormDialog({
  open,
  onOpenChange,
  opportunity,
  onSuccess,
  preselectedAccountId,
}: OpportunityFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <OpportunityFormContent
          opportunity={opportunity}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
          preselectedAccountId={preselectedAccountId}
        />
      )}
    </Dialog>
  );
}
