"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Pencil,
  Trash2,
  Clock,
  Users,
  Target,
  Plus,
  CheckCircle2,
  Circle,
  ArrowLeft,
} from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import MeetingFormDialog from "@/components/meetings/MeetingFormDialog";
import DeleteMeetingDialog from "@/components/meetings/DeleteMeetingDialog";
import type { IActionItem, MeetingType } from "@/types";

interface PopulatedOpportunity {
  _id: string;
  name: string;
  accountId?: string | { _id: string; name: string };
}

interface PopulatedContact {
  _id: string;
  name: string;
  email?: string;
  title?: string;
  role?: string;
}

interface MeetingDetail {
  _id: string;
  title: string;
  type: MeetingType;
  dateTime: string;
  duration: number;
  opportunityId?: PopulatedOpportunity | null;
  attendees: PopulatedContact[];
  notes: {
    agenda: string;
    outcomes: string;
    nextSteps: string;
    actionItems: (IActionItem & { _id?: string })[];
  };
  createdAt: string;
  updatedAt: string;
}

interface MeetingDetailResponse {
  meeting: MeetingDetail;
}

function getMeetingTypeBadgeClass(type: string) {
  switch (type) {
    case "Discovery":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Demo":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "POC Review":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Business Case":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Negotiation":
      return "bg-rose-100 text-rose-800 border-rose-200";
    case "QBR":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Internal":
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
    default:
      return "";
  }
}

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }) +
    " at " +
    d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<MeetingDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Notes editing state
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesForm, setNotesForm] = useState({
    agenda: "",
    outcomes: "",
    nextSteps: "",
  });
  const [savingNotes, setSavingNotes] = useState(false);

  // Action item state
  const [newActionItem, setNewActionItem] = useState({
    text: "",
    owner: "",
    dueDate: "",
  });
  const [addingAction, setAddingAction] = useState(false);

  const fetchMeeting = useCallback(() => {
    fetch(`/api/meetings/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Meeting not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load meeting");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: MeetingDetailResponse) => {
        if (json) {
          setData(json);
          setNotesForm({
            agenda: json.meeting.notes?.agenda || "",
            outcomes: json.meeting.notes?.outcomes || "",
            nextSteps: json.meeting.notes?.nextSteps || "",
          });
          setError("");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Network error. Please try again.");
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchMeeting();
  }, [fetchMeeting, refreshKey]);

  async function handleSaveNotes() {
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: {
            ...notesForm,
            actionItems: data?.meeting.notes.actionItems || [],
          },
        }),
      });
      if (res.ok) {
        setEditingNotes(false);
        setRefreshKey((k) => k + 1);
      }
    } catch {
      // silent error
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleAddActionItem() {
    if (!newActionItem.text.trim()) return;
    setAddingAction(true);

    try {
      const currentItems = data?.meeting.notes.actionItems || [];
      const newItem = {
        text: newActionItem.text.trim(),
        owner: newActionItem.owner.trim(),
        dueDate: newActionItem.dueDate || undefined,
        completed: false,
      };

      const res = await fetch(`/api/meetings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: {
            agenda: data?.meeting.notes.agenda || "",
            outcomes: data?.meeting.notes.outcomes || "",
            nextSteps: data?.meeting.notes.nextSteps || "",
            actionItems: [...currentItems, newItem],
          },
        }),
      });

      if (res.ok) {
        setNewActionItem({ text: "", owner: "", dueDate: "" });
        setRefreshKey((k) => k + 1);
      }
    } catch {
      // silent error
    } finally {
      setAddingAction(false);
    }
  }

  async function handleToggleActionItem(index: number) {
    if (!data) return;

    const currentItems = [...data.meeting.notes.actionItems];
    currentItems[index] = {
      ...currentItems[index],
      completed: !currentItems[index].completed,
    };

    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: {
            agenda: data.meeting.notes.agenda,
            outcomes: data.meeting.notes.outcomes,
            nextSteps: data.meeting.notes.nextSteps,
            actionItems: currentItems,
          },
        }),
      });

      if (res.ok) {
        setRefreshKey((k) => k + 1);
      }
    } catch {
      // silent error
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Calendar className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Meeting not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The meeting you&apos;re looking for doesn&apos;t exist or
          couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/meetings")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Meetings
        </Button>
      </div>
    );
  }

  const { meeting } = data;
  const actionItems = meeting.notes?.actionItems || [];
  const openItems = actionItems.filter((ai) => !ai.completed).length;
  const completedItems = actionItems.filter((ai) => ai.completed).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Meetings", href: "/meetings" },
            ...(meeting.opportunityId
              ? [{ label: meeting.opportunityId.name, href: `/opportunities/${meeting.opportunityId._id}` }]
              : []),
            { label: meeting.title },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {meeting.title}
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className={getMeetingTypeBadgeClass(meeting.type)}
              >
                {meeting.type}
              </Badge>
              <span className="text-sm text-zinc-500">
                <Clock className="mr-1 inline h-4 w-4" />
                {meeting.duration} min
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowEditDialog(true)}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Meeting Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Meeting Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Calendar className="mr-1 inline h-4 w-4" />
                    Date & Time
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {formatDateTime(meeting.dateTime)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Clock className="mr-1 inline h-4 w-4" />
                    Duration
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {meeting.duration} minutes
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Type
                  </dt>
                  <dd className="mt-1">
                    <Badge
                      variant="outline"
                      className={getMeetingTypeBadgeClass(meeting.type)}
                    >
                      {meeting.type}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Target className="mr-1 inline h-4 w-4" />
                    Opportunity
                  </dt>
                  <dd className="mt-1 text-sm">
                    {meeting.opportunityId ? (
                      <Link
                        href={`/opportunities/${meeting.opportunityId._id}`}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {meeting.opportunityId.name}
                      </Link>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Structured Notes Section */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-lg">Meeting Notes</CardTitle>
              {!editingNotes ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingNotes(true)}
                >
                  <Pencil className="h-4 w-4" />
                  Edit Notes
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingNotes(false);
                      setNotesForm({
                        agenda: meeting.notes?.agenda || "",
                        outcomes: meeting.notes?.outcomes || "",
                        nextSteps: meeting.notes?.nextSteps || "",
                      });
                    }}
                    disabled={savingNotes}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveNotes}
                    disabled={savingNotes}
                  >
                    {savingNotes ? "Saving..." : "Save Notes"}
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Agenda */}
              <div>
                <h4 className="mb-2 text-sm font-semibold text-zinc-700">
                  📋 Agenda
                </h4>
                {editingNotes ? (
                  <Textarea
                    value={notesForm.agenda}
                    onChange={(e) =>
                      setNotesForm((prev) => ({
                        ...prev,
                        agenda: e.target.value,
                      }))
                    }
                    placeholder="Meeting agenda..."
                    rows={3}
                  />
                ) : (
                  <p className="text-sm text-zinc-600 whitespace-pre-wrap">
                    {meeting.notes?.agenda || (
                      <span className="text-zinc-400 italic">
                        No agenda set
                      </span>
                    )}
                  </p>
                )}
              </div>

              {/* Outcomes */}
              <div>
                <h4 className="mb-2 text-sm font-semibold text-zinc-700">
                  ✅ Outcomes
                </h4>
                {editingNotes ? (
                  <Textarea
                    value={notesForm.outcomes}
                    onChange={(e) =>
                      setNotesForm((prev) => ({
                        ...prev,
                        outcomes: e.target.value,
                      }))
                    }
                    placeholder="Key outcomes..."
                    rows={3}
                  />
                ) : (
                  <p className="text-sm text-zinc-600 whitespace-pre-wrap">
                    {meeting.notes?.outcomes || (
                      <span className="text-zinc-400 italic">
                        No outcomes recorded
                      </span>
                    )}
                  </p>
                )}
              </div>

              {/* Next Steps */}
              <div>
                <h4 className="mb-2 text-sm font-semibold text-zinc-700">
                  ➡️ Next Steps
                </h4>
                {editingNotes ? (
                  <Textarea
                    value={notesForm.nextSteps}
                    onChange={(e) =>
                      setNotesForm((prev) => ({
                        ...prev,
                        nextSteps: e.target.value,
                      }))
                    }
                    placeholder="Next steps..."
                    rows={3}
                  />
                ) : (
                  <p className="text-sm text-zinc-600 whitespace-pre-wrap">
                    {meeting.notes?.nextSteps || (
                      <span className="text-zinc-400 italic">
                        No next steps defined
                      </span>
                    )}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Items Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Action Items
                {actionItems.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-zinc-500">
                    {openItems} open · {completedItems} completed
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Existing action items */}
              {actionItems.length > 0 ? (
                <ul className="space-y-3 mb-6">
                  {actionItems.map((item, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-3 rounded-lg border p-3 ${item.completed ? "border-emerald-200 bg-emerald-50" : "border-zinc-200 bg-white"}`}
                    >
                      <button
                        onClick={() => handleToggleActionItem(idx)}
                        className="mt-0.5 shrink-0"
                        aria-label={
                          item.completed
                            ? "Mark as open"
                            : "Mark as completed"
                        }
                      >
                        {item.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Circle className="h-5 w-5 text-zinc-400 hover:text-zinc-600" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm ${item.completed ? "line-through text-zinc-500" : "text-zinc-900"}`}
                        >
                          {item.text}
                        </p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
                          {item.owner && (
                            <span>Owner: {item.owner}</span>
                          )}
                          {item.dueDate && (
                            <span>
                              Due:{" "}
                              {new Date(
                                item.dueDate
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-xs shrink-0 ${item.completed ? "bg-emerald-100 text-emerald-800 border-emerald-200" : "bg-amber-100 text-amber-800 border-amber-200"}`}
                      >
                        {item.completed ? "Completed" : "Open"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-6 text-sm text-zinc-500 italic">
                  No action items yet
                </p>
              )}

              {/* Add new action item */}
              <div className="border-t border-zinc-200 pt-4">
                <h4 className="mb-3 text-sm font-medium text-zinc-700">
                  Add Action Item
                </h4>
                <div className="flex flex-wrap gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <Input
                      value={newActionItem.text}
                      onChange={(e) =>
                        setNewActionItem((prev) => ({
                          ...prev,
                          text: e.target.value,
                        }))
                      }
                      placeholder="Action item description..."
                    />
                  </div>
                  <div className="w-[140px]">
                    <Input
                      value={newActionItem.owner}
                      onChange={(e) =>
                        setNewActionItem((prev) => ({
                          ...prev,
                          owner: e.target.value,
                        }))
                      }
                      placeholder="Owner"
                    />
                  </div>
                  <div className="w-[160px]">
                    <input
                      type="date"
                      value={newActionItem.dueDate}
                      onChange={(e) =>
                        setNewActionItem((prev) => ({
                          ...prev,
                          dueDate: e.target.value,
                        }))
                      }
                      className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                    />
                  </div>
                  <Button
                    onClick={handleAddActionItem}
                    disabled={!newActionItem.text.trim() || addingAction}
                    size="sm"
                    className="h-10"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Attendees Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <Users className="mr-2 inline h-5 w-5" />
                Attendees ({meeting.attendees.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {meeting.attendees.length === 0 ? (
                <div className="py-4 text-center">
                  <Users className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-2 text-sm text-zinc-500">
                    No attendees added
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-100">
                  {meeting.attendees.map((contact) => (
                    <li key={contact._id} className="py-2">
                      <Link
                        href={`/contacts/${contact._id}`}
                        className="text-sm font-medium text-blue-600 hover:underline"
                      >
                        {contact.name}
                      </Link>
                      {contact.title && (
                        <p className="text-xs text-zinc-500">
                          {contact.title}
                        </p>
                      )}
                      {contact.email && (
                        <p className="text-xs text-zinc-400">
                          {contact.email}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Created</span>
                <span className="text-sm text-zinc-900">
                  {new Date(meeting.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Updated</span>
                <span className="text-sm text-zinc-900">
                  {new Date(meeting.updatedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Action Items</span>
                <span className="text-sm text-zinc-900">
                  {actionItems.length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Dialog */}
      <MeetingFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        meeting={meeting}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteMeetingDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        meetingId={meeting._id}
        meetingTitle={meeting.title}
        onSuccess={() => router.push("/meetings")}
      />
    </div>
  );
}
