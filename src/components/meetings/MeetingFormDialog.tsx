"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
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
import { Search } from "lucide-react";
import { MEETING_TYPES } from "@/types";

interface MeetingFormData {
  title: string;
  type: string;
  dateTime: string;
  duration: string;
  opportunityId: string;
  opportunitySearch: string;
  attendees: string[];
}

interface MeetingFormErrors {
  title?: string;
  type?: string;
  dateTime?: string;
}

type MeetingLike = {
  _id?: string;
  title: string;
  type: string;
  dateTime: Date | string;
  duration?: number;
  opportunityId?:
    | string
    | { _id: string; name: string }
    | null;
  attendees?: Array<string | { _id: string; name: string }>;
};

interface OpportunityOption {
  _id: string;
  name: string;
}

interface ContactOption {
  _id: string;
  name: string;
}

interface MeetingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meeting?: MeetingLike | null;
  onSuccess: () => void;
}

function getOpportunityIdValue(
  opp: MeetingLike["opportunityId"]
): string {
  if (!opp) return "";
  if (typeof opp === "string") return opp;
  if (typeof opp === "object" && "_id" in opp) return opp._id;
  return "";
}

function getAttendeeIds(
  attendees?: MeetingLike["attendees"]
): string[] {
  if (!attendees) return [];
  return attendees.map((a) => {
    if (typeof a === "string") return a;
    if (typeof a === "object" && "_id" in a) return a._id;
    return String(a);
  });
}

function formatDateTimeLocal(date: Date | string): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  // Format to YYYY-MM-DDTHH:mm for datetime-local input
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getInitialOpportunitySearch(meeting?: MeetingLike | null): string {
  if (!meeting?.opportunityId) return "";
  if (typeof meeting.opportunityId === "object" && meeting.opportunityId && "name" in meeting.opportunityId) {
    return meeting.opportunityId.name;
  }
  return "";
}

function getInitialFormData(meeting?: MeetingLike | null): MeetingFormData {
  if (meeting) {
    return {
      title: meeting.title || "",
      type: meeting.type || "",
      dateTime: meeting.dateTime ? formatDateTimeLocal(meeting.dateTime) : "",
      duration: meeting.duration?.toString() || "60",
      opportunityId: getOpportunityIdValue(meeting.opportunityId),
      opportunitySearch: getInitialOpportunitySearch(meeting),
      attendees: getAttendeeIds(meeting.attendees),
    };
  }
  return {
    title: "",
    type: "",
    dateTime: "",
    duration: "60",
    opportunityId: "",
    opportunitySearch: "",
    attendees: [],
  };
}

export default function MeetingFormDialog({
  open,
  onOpenChange,
  meeting,
  onSuccess,
}: MeetingFormDialogProps) {
  const isEditing = !!meeting;
  const initialFormData = open ? getInitialFormData(meeting) : getInitialFormData();
  const [form, setForm] = useState<MeetingFormData>(initialFormData);
  const [errors, setErrors] = useState<MeetingFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [opportunityOptions, setOpportunityOptions] = useState<OpportunityOption[]>([]);
  const [showOpportunityDropdown, setShowOpportunityDropdown] = useState(false);
  const [opportunityLoading, setOpportunityLoading] = useState(false);
  const opportunitySearchRef = useRef<HTMLDivElement>(null);
  const oppSearchAbortRef = useRef<AbortController | null>(null);

  const [contacts, setContacts] = useState<ContactOption[]>([]);

  // Track previous open state to detect opening
  const prevOpenRef = useRef(false);

  // Click outside to close opportunity dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        opportunitySearchRef.current &&
        !opportunitySearchRef.current.contains(e.target as Node)
      ) {
        setShowOpportunityDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchOpportunities = useCallback((query: string) => {
    oppSearchAbortRef.current?.abort();
    const controller = new AbortController();
    oppSearchAbortRef.current = controller;

    if (!query.trim()) {
      setOpportunityOptions([]);
      setOpportunityLoading(false);
      return;
    }

    setOpportunityLoading(true);
    fetch(`/api/opportunities?search=${encodeURIComponent(query)}&limit=10`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        const opps = (data.opportunities || []).map(
          (o: { _id: string; name: string }) => ({
            _id: o._id,
            name: o.name,
          })
        );
        setOpportunityOptions(opps);
        setOpportunityLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setOpportunityLoading(false);
        }
      });
  }, []);

  // Debounced opportunity search
  useEffect(() => {
    const timer = setTimeout(() => {
      searchOpportunities(form.opportunitySearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [form.opportunitySearch, searchOpportunities]);

  useEffect(() => {
    const wasOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;

    if (wasOpened) {
      // Reset form on open using functional updates
      const newForm = getInitialFormData(meeting);
      setForm(newForm);
      setErrors({});
      setServerError("");

      // If editing and opportunityId is a plain string (no name), fetch the name
      if (meeting?.opportunityId && !getInitialOpportunitySearch(meeting)) {
        const oppId = getOpportunityIdValue(meeting.opportunityId);
        if (oppId) {
          fetch(`/api/opportunities/${oppId}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              if (data?.name) {
                setForm((prev) => ({ ...prev, opportunitySearch: data.name }));
              }
            })
            .catch(() => {});
        }
      }

      // Fetch contacts
      fetch("/api/contacts?limit=100")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.contacts) {
            setContacts(
              data.contacts.map(
                (c: { _id: string; name: string }) => ({
                  _id: c._id,
                  name: c.name,
                })
              )
            );
          }
        })
        .catch(() => {});
    }
  }, [open, meeting]);

  function validate(): boolean {
    const newErrors: MeetingFormErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!form.type) {
      newErrors.type = "Type is required";
    }

    if (!form.dateTime) {
      newErrors.dateTime = "Date/time is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setServerError("");

    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        type: form.type,
        dateTime: new Date(form.dateTime).toISOString(),
        duration: parseInt(form.duration, 10) || 60,
      };

      if (form.opportunityId) {
        payload.opportunityId = form.opportunityId;
      } else {
        payload.opportunityId = null;
      }

      payload.attendees = form.attendees;

      const url = isEditing
        ? `/api/meetings/${(meeting as MeetingLike & { _id: string })._id}`
        : "/api/meetings";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setServerError(data.error || "Failed to save meeting");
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

  function handleAttendeeToggle(contactId: string) {
    setForm((prev) => ({
      ...prev,
      attendees: prev.attendees.includes(contactId)
        ? prev.attendees.filter((id) => id !== contactId)
        : [...prev.attendees, contactId],
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Meeting" : "New Meeting"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DialogBody className="max-h-[60vh] overflow-y-auto space-y-4">
            {/* Title */}
            <div>
              <Label htmlFor="meeting-title">Title *</Label>
              <Input
                id="meeting-title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Enter meeting title"
                error={errors.title}
              />
            </div>

            {/* Type */}
            <Select
              label="Type *"
              value={form.type}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, type: e.target.value }))
              }
              options={MEETING_TYPES.map((t) => ({ value: t, label: t }))}
              placeholder="Select meeting type"
              error={errors.type}
            />

            {/* DateTime */}
            <div>
              <Label htmlFor="meeting-datetime">Date & Time *</Label>
              <input
                id="meeting-datetime"
                type="datetime-local"
                value={form.dateTime}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dateTime: e.target.value }))
                }
                className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                aria-invalid={errors.dateTime ? "true" : undefined}
              />
              {errors.dateTime && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.dateTime}
                </p>
              )}
            </div>

            {/* Duration */}
            <div>
              <Label htmlFor="meeting-duration">Duration (minutes)</Label>
              <Input
                id="meeting-duration"
                type="number"
                value={form.duration}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, duration: e.target.value }))
                }
                placeholder="60"
                min="1"
              />
            </div>

            {/* Opportunity - searchable combobox */}
            <div ref={opportunitySearchRef} className="relative flex flex-col gap-1.5">
              <Label>Opportunity</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={form.opportunitySearch}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      opportunitySearch: e.target.value,
                      opportunityId: "",
                    }));
                    setShowOpportunityDropdown(true);
                  }}
                  onFocus={() => {
                    if (form.opportunitySearch) setShowOpportunityDropdown(true);
                  }}
                  placeholder="Search opportunities..."
                  className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                  aria-label="Search opportunities"
                />
              </div>
              {showOpportunityDropdown && (
                <div className="absolute top-[calc(100%+2px)] left-0 right-0 z-50 max-h-48 overflow-y-auto rounded-md border border-zinc-200 bg-white shadow-lg">
                  {opportunityLoading && (
                    <div className="p-3 text-sm text-zinc-500">Searching...</div>
                  )}
                  {!opportunityLoading && opportunityOptions.length === 0 && form.opportunitySearch && (
                    <div className="p-3 text-sm text-zinc-500">
                      No opportunities found
                    </div>
                  )}
                  {opportunityOptions.map((opp) => (
                    <button
                      key={opp._id}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          opportunityId: opp._id,
                          opportunitySearch: opp.name,
                        }));
                        setShowOpportunityDropdown(false);
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-zinc-900 hover:bg-zinc-100"
                    >
                      {opp.name}
                    </button>
                  ))}
                </div>
              )}
              {form.opportunityId && (
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, opportunityId: "", opportunitySearch: "" }));
                    setOpportunityOptions([]);
                  }}
                  className="mt-1 text-xs text-zinc-500 hover:text-zinc-700 self-start"
                >
                  Clear selection
                </button>
              )}
            </div>

            {/* Attendees / Contacts */}
            <div>
              <Label>Attendees</Label>
              {contacts.length === 0 ? (
                <p className="text-sm text-zinc-500">No contacts available</p>
              ) : (
                <div className="mt-1 max-h-40 overflow-y-auto rounded-md border border-zinc-200 p-2 space-y-1">
                  {contacts.map((contact) => (
                    <label
                      key={contact._id}
                      className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-zinc-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.attendees.includes(contact._id)}
                        onChange={() => handleAttendeeToggle(contact._id)}
                        className="rounded border-zinc-300"
                      />
                      {contact.name}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {serverError && (
              <div
                className="rounded-md bg-red-50 p-3 text-sm text-red-600"
                role="alert"
              >
                {serverError}
              </div>
            )}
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
                  : "Create Meeting"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
