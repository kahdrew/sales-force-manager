"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId: string;
  accountName: string;
  contactCount: number;
  opportunityCount: number;
  onSuccess: () => void;
}

export default function DeleteAccountDialog({
  open,
  onOpenChange,
  accountId,
  accountName,
  contactCount,
  opportunityCount,
  onSuccess,
}: DeleteAccountDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const hasAssociations = contactCount > 0 || opportunityCount > 0;

  async function handleDelete() {
    setDeleting(true);
    setError("");

    try {
      const res = await fetch(`/api/accounts/${accountId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to delete account");
        return;
      }

      onSuccess();
      onOpenChange(false);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Delete Account</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete &quot;{accountName}&quot;? This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          {hasAssociations && (
            <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">Cascade Warning</p>
                <p className="mt-1">
                  This account has{" "}
                  {contactCount > 0 && (
                    <span>
                      <strong>{contactCount}</strong>{" "}
                      {contactCount === 1 ? "contact" : "contacts"}
                    </span>
                  )}
                  {contactCount > 0 && opportunityCount > 0 && " and "}
                  {opportunityCount > 0 && (
                    <span>
                      <strong>{opportunityCount}</strong>{" "}
                      {opportunityCount === 1 ? "opportunity" : "opportunities"}
                    </span>
                  )}{" "}
                  associated with it. Deleting this account may affect related
                  records.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-600"
              role="alert"
            >
              {error}
            </div>
          )}
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete Account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
