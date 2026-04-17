"use client";

import React, { useState } from "react";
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
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import {
  SEGMENTS,
  ICP_TIERS,
  INDUSTRIES,
  EXPANSION_POTENTIALS,
} from "@/types";
import type { IAccount } from "@/types";

interface AccountFormData {
  name: string;
  industry: string;
  segment: string;
  icpTier: string;
  employeeCount: string;
  arr: string;
  territory: string;
  productsOwned: string[];
  expansionPotential: string;
}

interface AccountFormErrors {
  name?: string;
  industry?: string;
  segment?: string;
  icpTier?: string;
  employeeCount?: string;
  arr?: string;
}

type AccountLike = Omit<IAccount, "_id"> & {
  _id?: string | import("mongoose").Types.ObjectId;
};

interface AccountFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account?: AccountLike | null;
  onSuccess: () => void;
}

function getInitialFormData(account?: AccountLike | null): AccountFormData {
  if (account) {
    return {
      name: account.name || "",
      industry: account.industry || "",
      segment: account.segment || "",
      icpTier: account.icpTier || "",
      employeeCount: account.employeeCount?.toString() || "0",
      arr: account.arr?.toString() || "0",
      territory: account.territory || "",
      productsOwned: account.productsOwned || [],
      expansionPotential: account.expansionPotential || "",
    };
  }
  return {
    name: "",
    industry: "",
    segment: "",
    icpTier: "",
    employeeCount: "",
    arr: "",
    territory: "",
    productsOwned: [],
    expansionPotential: "",
  };
}

/**
 * Inner form content – mounted/unmounted with the Dialog so state resets naturally.
 */
function AccountFormContent({
  account,
  onOpenChange,
  onSuccess,
}: Omit<AccountFormDialogProps, "open">) {
  const isEditing = !!account;
  const [formData, setFormData] = useState<AccountFormData>(
    getInitialFormData(account)
  );
  const [errors, setErrors] = useState<AccountFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [productInput, setProductInput] = useState("");

  function validate(): boolean {
    const newErrors: AccountFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (!formData.industry) {
      newErrors.industry = "Industry is required";
    }
    if (!formData.segment) {
      newErrors.segment = "Segment is required";
    }
    if (!formData.icpTier) {
      newErrors.icpTier = "ICP tier is required";
    }
    if (formData.employeeCount !== "") {
      const empCount = Number(formData.employeeCount);
      if (isNaN(empCount) || empCount < 0) {
        newErrors.employeeCount =
          "Employee count must be a non-negative number";
      }
    }
    if (formData.arr !== "") {
      const arrVal = Number(formData.arr);
      if (isNaN(arrVal) || arrVal < 0) {
        newErrors.arr = "ARR must be a non-negative number";
      }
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
      industry: formData.industry,
      segment: formData.segment,
      icpTier: formData.icpTier || undefined,
      employeeCount: formData.employeeCount
        ? Number(formData.employeeCount)
        : 0,
      arr: formData.arr ? Number(formData.arr) : 0,
      territory: formData.territory.trim(),
      productsOwned: formData.productsOwned,
      expansionPotential: formData.expansionPotential,
    };

    try {
      const url = isEditing
        ? `/api/accounts/${String(account?._id)}`
        : "/api/accounts";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setServerError(data.error || "Failed to save account");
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

  function handleAddProduct() {
    const trimmed = productInput.trim();
    if (trimmed && !formData.productsOwned.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        productsOwned: [...prev.productsOwned, trimmed],
      }));
      setProductInput("");
    }
  }

  function handleRemoveProduct(product: string) {
    setFormData((prev) => ({
      ...prev,
      productsOwned: prev.productsOwned.filter((p) => p !== product),
    }));
  }

  function handleProductKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddProduct();
    }
  }

  return (
    <DialogContent
      onClose={() => onOpenChange(false)}
      className="max-h-[90vh] overflow-y-auto"
    >
      <DialogHeader>
        <DialogTitle>
          {isEditing ? "Edit Account" : "New Account"}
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
            placeholder="Enter account name"
          />

          <Select
            label="Industry *"
            value={formData.industry}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, industry: e.target.value }))
            }
            options={INDUSTRIES.map((i) => ({ value: i, label: i }))}
            placeholder="Select industry"
            error={errors.industry}
          />

          <Select
            label="Segment *"
            value={formData.segment}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, segment: e.target.value }))
            }
            options={SEGMENTS.map((s) => ({ value: s, label: s }))}
            placeholder="Select segment"
            error={errors.segment}
          />

          <Select
            label="ICP Tier *"
            value={formData.icpTier}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, icpTier: e.target.value }))
            }
            options={ICP_TIERS.map((t) => ({ value: t, label: t }))}
            placeholder="Select ICP tier"
            error={errors.icpTier}
          />

          <Input
            label="Employee Count"
            type="text"
            inputMode="numeric"
            value={formData.employeeCount}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                employeeCount: e.target.value,
              }))
            }
            error={errors.employeeCount}
            placeholder="0"
            data-testid="employee-count-input"
          />

          <Input
            label="ARR ($)"
            type="text"
            inputMode="numeric"
            value={formData.arr}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, arr: e.target.value }))
            }
            error={errors.arr}
            placeholder="0"
            data-testid="arr-input"
          />

          <Input
            label="Territory"
            value={formData.territory}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                territory: e.target.value,
              }))
            }
            placeholder="Enter territory"
          />

          <div className="flex flex-col gap-1.5">
            <Label>Products Owned</Label>
            <div className="flex gap-2">
              <input
                type="text"
                value={productInput}
                onChange={(e) => setProductInput(e.target.value)}
                onKeyDown={handleProductKeyDown}
                placeholder="Type and press Enter"
                className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddProduct}
                className="shrink-0"
              >
                Add
              </Button>
            </div>
            {formData.productsOwned.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {formData.productsOwned.map((product) => (
                  <span
                    key={product}
                    className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700"
                  >
                    {product}
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(product)}
                      className="text-zinc-500 hover:text-zinc-700"
                      aria-label={`Remove ${product}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <Select
            label="Expansion Potential"
            value={formData.expansionPotential}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                expansionPotential: e.target.value,
              }))
            }
            options={EXPANSION_POTENTIALS.map((ep) => ({
              value: ep,
              label: ep,
            }))}
            placeholder="Select expansion potential"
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
                : "Create Account"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export default function AccountFormDialog({
  open,
  onOpenChange,
  account,
  onSuccess,
}: AccountFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <AccountFormContent
          account={account}
          onOpenChange={onOpenChange}
          onSuccess={onSuccess}
        />
      )}
    </Dialog>
  );
}
