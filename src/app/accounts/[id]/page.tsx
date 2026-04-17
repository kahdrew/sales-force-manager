"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Building2,
  Pencil,
  Trash2,
  Users,
  Target,
  ArrowLeft,
  MapPin,
  Package,
  TrendingUp,
  Briefcase,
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
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import AccountFormDialog from "@/components/accounts/AccountFormDialog";
import DeleteAccountDialog from "@/components/accounts/DeleteAccountDialog";
import ActivityTimeline from "@/components/ActivityTimeline";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { IAccount, IContact, IOpportunity } from "@/types";

type AccountWithId = Omit<IAccount, '_id'> & { _id: string };
type ContactWithId = Omit<IContact, '_id'> & { _id: string };
type OpportunityWithId = Omit<IOpportunity, '_id'> & { _id: string };

interface AccountDetailResponse {
  account: AccountWithId;
  contacts: ContactWithId[];
  opportunities: OpportunityWithId[];
}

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

function getStageBadgeClass(stage: string) {
  switch (stage) {
    case "Prospect":
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
    case "Discovery":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Scoping":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "Technical Validation":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "Business Case":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Negotiation":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Closed Won":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Closed Lost":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "";
  }
}

function getIcpTierBadgeClass(tier: string) {
  switch (tier) {
    case "Tier 1":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Tier 2":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "Tier 3":
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
    default:
      return "";
  }
}

function getSegmentBadgeClass(segment: string) {
  switch (segment) {
    case "Enterprise":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "Mid-Market":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "SMB":
      return "bg-orange-100 text-orange-800 border-orange-200";
    default:
      return "";
  }
}

interface MeetingRowItem {
  _id: string;
  title: string;
  type: string;
  dateTime: string;
  duration: number;
  attendees: { _id: string; name: string }[];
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

function AccountMeetingsCard({ opportunityIds }: { opportunityIds: string[] }) {
  const [meetings, setMeetings] = useState<MeetingRowItem[]>([]);
  const hasOpportunities = opportunityIds.length > 0;
  const [loading, setLoading] = useState(hasOpportunities);
  const router = useRouter();

  useEffect(() => {
    if (!hasOpportunities) return;
    // Fetch meetings for all the account's opportunities
    Promise.all(
      opportunityIds.map((oppId) =>
        fetch(`/api/meetings?opportunityId=${oppId}`)
          .then((r) => (r.ok ? r.json() : { meetings: [] }))
          .then((data) => data.meetings as MeetingRowItem[])
      )
    )
      .then((results) => {
        const all = results.flat();
        // Deduplicate by _id and sort by dateTime desc
        const unique = Array.from(
          new Map(all.map((m) => [m._id, m])).values()
        ).sort(
          (a, b) =>
            new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()
        );
        setMeetings(unique);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [opportunityIds, hasOpportunities]);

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
              Meetings linked to this account&apos;s opportunities will appear here.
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

export default function AccountDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<AccountDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchAccount = useCallback(() => {
    fetch(`/api/accounts/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Account not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load account");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: AccountDetailResponse) => {
        if (json) {
          setData(json);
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
    fetchAccount();
  }, [fetchAccount, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Building2 className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Account not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The account you&apos;re looking for doesn&apos;t exist or couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/accounts")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Accounts
        </Button>
      </div>
    );
  }

  const { account, contacts, opportunities } = data;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Accounts", href: "/accounts" },
            { label: account.name },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {account.name}
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className={getSegmentBadgeClass(account.segment)}
              >
                {account.segment}
              </Badge>
              <Badge
                variant="outline"
                className={getIcpTierBadgeClass(account.icpTier)}
              >
                {account.icpTier}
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
          {/* Account Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Briefcase className="mr-1 inline h-4 w-4" />
                    Industry
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {account.industry}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Users className="mr-1 inline h-4 w-4" />
                    Employees
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {formatNumber(account.employeeCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <TrendingUp className="mr-1 inline h-4 w-4" />
                    ARR
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-zinc-900">
                    {formatCurrency(account.arr)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <MapPin className="mr-1 inline h-4 w-4" />
                    Territory
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {account.territory || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Expansion Potential
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {account.expansionPotential || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Package className="mr-1 inline h-4 w-4" />
                    Products Owned
                  </dt>
                  <dd className="mt-1">
                    {account.productsOwned && account.productsOwned.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {account.productsOwned.map((p) => (
                          <Badge key={p} variant="secondary">
                            {p}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-sm text-zinc-400">None</span>
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Contacts Section */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-lg">
                <Users className="mr-2 inline h-5 w-5" />
                Contacts ({contacts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {contacts.length === 0 ? (
                <div className="py-6 text-center">
                  <Users className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-2 text-sm text-zinc-500">
                    No contacts yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Add contacts to track relationships for this account.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Engagement</TableHead>
                      <TableHead>Strength</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow
                        key={contact._id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/contacts/${contact._id}`)}
                        role="link"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push(`/contacts/${contact._id}`);
                          }
                        }}
                      >
                        <TableCell className="font-medium text-zinc-900">
                          {contact.name}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {contact.title || "—"}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {contact.role}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={getEngagementBadgeClass(
                              contact.engagementLevel
                            )}
                          >
                            {contact.engagementLevel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {contact.relationshipStrength}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Opportunities Section */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-lg">
                <Target className="mr-2 inline h-5 w-5" />
                Opportunities ({opportunities.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {opportunities.length === 0 ? (
                <div className="py-6 text-center">
                  <Target className="mx-auto h-8 w-8 text-zinc-300" />
                  <p className="mt-2 text-sm text-zinc-500">
                    No opportunities yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Create opportunities to track deals for this account.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Close Date</TableHead>
                      <TableHead>Owner</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {opportunities.map((opp) => (
                      <TableRow
                        key={opp._id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/opportunities/${opp._id}`)}
                        role="link"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push(`/opportunities/${opp._id}`);
                          }
                        }}
                      >
                        <TableCell className="font-medium text-zinc-900">
                          {opp.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={getStageBadgeClass(opp.stage)}
                          >
                            {opp.stage}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-zinc-700">
                          {formatCurrency(opp.amount)}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {new Date(opp.closeDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {opp.owner}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Contacts</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {contacts.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Opportunities</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {opportunities.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">
                  Total Pipeline
                </span>
                <span className="text-sm font-semibold text-zinc-900">
                  {formatCurrency(
                    opportunities
                      .filter(
                        (o) =>
                          o.stage !== "Closed Won" &&
                          o.stage !== "Closed Lost"
                      )
                      .reduce((sum, o) => sum + o.amount, 0)
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Closed Won</span>
                <span className="text-sm font-semibold text-emerald-600">
                  {formatCurrency(
                    opportunities
                      .filter((o) => o.stage === "Closed Won")
                      .reduce((sum, o) => sum + o.amount, 0)
                  )}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Meetings */}
          <AccountMeetingsCard
            opportunityIds={opportunities.map((o) => o._id)}
          />

          {/* Activity Timeline */}
          <ActivityTimeline
            accountId={account._id}
            title="Activity Timeline"
          />
        </div>
      </div>

      {/* Edit Dialog */}
      <AccountFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        account={account}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteAccountDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        accountId={account._id}
        accountName={account.name}
        contactCount={contacts.length}
        opportunityCount={opportunities.length}
        onSuccess={() => router.push("/accounts")}
      />
    </div>
  );
}
