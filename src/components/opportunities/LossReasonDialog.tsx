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
import { Textarea } from "@/components/ui/textarea";

interface LossReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (lossReason: string) => void;
  loading?: boolean;
}

export default function LossReasonDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
}: LossReasonDialogProps) {
  const [lossReason, setLossReason] = useState("");
  const [error, setError] = useState("");

  function handleConfirm() {
    if (!lossReason.trim()) {
      setError("Loss reason is required");
      return;
    }
    setError("");
    onConfirm(lossReason.trim());
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Close as Lost</DialogTitle>
          <DialogDescription>
            Please provide a reason for closing this opportunity as lost. This
            helps with future deal analysis.
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          <Textarea
            label="Loss Reason *"
            value={lossReason}
            onChange={(e) => setLossReason(e.target.value)}
            error={error}
            placeholder="Why was this opportunity lost?"
            className="min-h-[100px]"
          />
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? "Updating..." : "Close as Lost"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
