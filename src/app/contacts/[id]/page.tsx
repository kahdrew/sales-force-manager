"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Pencil,
  Trash2,
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Shield,
  UserCheck,
  Calendar,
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
import ContactFormDialog from "@/components/contacts/ContactFormDialog";
import DeleteContactDialog from "@/components/contacts/DeleteContactDialog";
import ActivityTimeline from "@/components/ActivityTimeline";
import type { IContact } from "@/types";

interface MeetingRowItem {
  _id: string;
  title: string;
  type: string;
  dateTime: string;
  duration: number;
  opportunityId?: { _id: string; name: string } | null;
}

function getMeetingTypeBadgeClass(type: string) {
  switch (type) {
    case "Discovery": return "bg-sky-100 text-sky-800 border-sky-200";
    case "Demo": return "bg-violet-100 text-violet-800 border-violet-200";
    case "POC Review": return "bg-amber-100 text-amber-800 border-amber-200";
    case "Business Case": return "bg-orange-100 text-orange-800 border-orange-200";
    case "Negotiation": return "bg-rose-100 text-rose-800 border-rose-200";
    case "QBR": return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Internal": return "bg-zinc-100 text-zinc-700 border-zinc-200";
    default: return "";
  }
}

function ContactMeetingsCard({ contactId }: { contactId: string }) {
  const [meetings, setMeetings] = useState<MeetingRowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/meetings?contactId=${contactId}`)
      .then((r) => (r.ok ? r.json() : { meetings: [] }))
      .then((data) => {
        setMeetings(data.meetings ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [contactId]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <Calendar className="mr-2 inline h-5 w-5" />
            Meetings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <Calendar className="mr-2 inline h-5 w-5" />
          Meetings ({meetings.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {meetings.length === 0 ? (
          <div className="py-4 text-center">
            <Calendar className="mx-auto h-8 w-8 text-zinc-300" />
            <p className="mt-2 text-sm text-zinc-500">No meetings yet</p>
            <p className="mt-1 text-xs text-zinc-400">
              Meetings where this contact is an attendee will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {meetings.slice(0, 5).map((m) => (
              <li
                key={m._id}
                className="py-2 cursor-pointer hover:bg-zinc-50 -mx-2 px-2 rounded"
                onClick={() => router.push(`/meetings/${m._id}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/meetings/${m._id}`);
                  }
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-900">
                    {m.title}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs ${getMeetingTypeBadgeClass(m.type)}`}
                  >
                    {m.type}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {new Date(m.dateTime).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

type ContactWithAccount = Omit<IContact, "_id" | "accountId"> & {
  _id: string;
  accountId: {
    _id: string;
    name: string;
    industry?: string;
    segment?: string;
  } | string;
};

function getEngagementBadgeClass(level: string) {
  switch (level) {
    case "Champion":
      return "bg-green-100 text-green-800 border-green-200";
    case "Supporter":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "Neutral":
      return "bg-zinc-100 text-zinc-600 border-zinc-200";
    case "Blocker":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "";
  }
}

function getRelationshipBadgeClass(strength: string) {
  switch (strength) {
    case "Strong":
      return "bg-green-100 text-green-800 border-green-200";
    case "Medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "Weak":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "";
  }
}

export default function ContactDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [contact, setContact] = useState<ContactWithAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchContact = useCallback(() => {
    fetch(`/api/contacts/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Contact not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load contact");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: ContactWithAccount) => {
        if (json) {
          setContact(json);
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
    fetchContact();
  }, [fetchContact, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Users className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Contact not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The contact you&apos;re looking for doesn&apos;t exist or couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/contacts")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Contacts
        </Button>
      </div>
    );
  }

  const accountObj =
    typeof contact.accountId === "object" && contact.accountId !== null
      ? contact.accountId
      : null;
  const accountId = accountObj ? accountObj._id : String(contact.accountId);
  const accountName = accountObj ? accountObj.name : "Unknown Account";

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Contacts", href: "/contacts" },
            ...(accountObj
              ? [{ label: accountObj.name, href: `/accounts/${accountObj._id}` }]
              : []),
            { label: contact.name },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {contact.name}
            </h1>
            {contact.title && (
              <p className="mt-1 text-sm text-zinc-500">{contact.title}</p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className={getEngagementBadgeClass(contact.engagementLevel)}
              >
                {contact.engagementLevel}
              </Badge>
              <Badge
                variant="outline"
                className={getRelationshipBadgeClass(
                  contact.relationshipStrength
                )}
              >
                {contact.relationshipStrength}
              </Badge>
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
          {/* Contact Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Mail className="mr-1 inline h-4 w-4" />
                    Email
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {contact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Phone className="mr-1 inline h-4 w-4" />
                    Phone
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {contact.phone ? (
                      <a
                        href={`tel:${contact.phone}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {contact.phone}
                      </a>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Briefcase className="mr-1 inline h-4 w-4" />
                    Role
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {contact.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <UserCheck className="mr-1 inline h-4 w-4" />
                    Persona
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {contact.persona || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Building2 className="mr-1 inline h-4 w-4" />
                    Account
                  </dt>
                  <dd className="mt-1 text-sm">
                    <Link
                      href={`/accounts/${accountId}`}
                      className="text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {accountName}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Shield className="mr-1 inline h-4 w-4" />
                    Engagement Level
                  </dt>
                  <dd className="mt-1">
                    <Badge
                      variant="outline"
                      className={getEngagementBadgeClass(
                        contact.engagementLevel
                      )}
                    >
                      {contact.engagementLevel}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Relationship Strength
                  </dt>
                  <dd className="mt-1">
                    <Badge
                      variant="outline"
                      className={getRelationshipBadgeClass(
                        contact.relationshipStrength
                      )}
                    >
                      {contact.relationshipStrength}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Title
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {contact.title || "—"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Meetings */}
          <ContactMeetingsCard contactId={contact._id} />

          {/* Activity Timeline */}
          <ActivityTimeline
            contactId={contact._id}
            title="Activity Timeline"
          />
        </div>
      </div>

      {/* Edit Dialog */}
      <ContactFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        contact={contact}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteContactDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        contactId={contact._id}
        contactName={contact.name}
        onSuccess={() => router.push("/contacts")}
      />
    </div>
  );
}
