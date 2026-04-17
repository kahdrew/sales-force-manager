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
  Clock,
} from "lucide-react";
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
import type { IContact } from "@/types";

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
        <Link
          href="/contacts"
          className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Contacts
        </Link>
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
          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <Clock className="mr-2 inline h-5 w-5" />
                Activity Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="py-6 text-center">
                <Clock className="mx-auto h-8 w-8 text-zinc-300" />
                <p className="mt-2 text-sm text-zinc-500">
                  No activities yet
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Activities will appear here as you interact with this
                  contact.
                </p>
              </div>
            </CardContent>
          </Card>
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
