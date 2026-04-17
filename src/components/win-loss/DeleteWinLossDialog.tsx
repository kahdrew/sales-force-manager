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
import { AlertTriangle } from "lucide-react";

interface DeleteWinLossDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recordId: string;
  opportunityName: string;
  outcome: string;
  onSuccess: () => void;
}

export default function DeleteWinLossDialog({
  open,
  onOpenChange,
  recordId,
  opportunityName,
  outcome,
  onSuccess,
}: DeleteWinLossDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setDeleting(true);
    setError("");

    try {
      const res = await fetch(`/api/win-loss/${recordId}`, {
        method: "DELETE",
      });

      if (!res.ok && res.status !== 204) {
        const data = await res.json();
        setError(data.error || "Failed to delete record");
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
          <DialogTitle>Delete Win/Loss Record</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 shrink-0 text-red-500" />
            <div>
              <p className="text-sm text-zinc-700">
                Are you sure you want to delete the{" "}
                <strong>{outcome === "won" ? "win" : "loss"}</strong> record for{" "}
                <strong>{opportunityName}</strong>? This action cannot be
                undone.
              </p>
            </div>
          </div>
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
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
