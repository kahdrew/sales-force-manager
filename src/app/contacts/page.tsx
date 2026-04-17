"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Plus,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import ContactFormDialog from "@/components/contacts/ContactFormDialog";
import ActivityIndicator from "@/components/ActivityIndicator";
import { ENGAGEMENT_LEVELS, RELATIONSHIP_STRENGTHS } from "@/types";
import type { IContact } from "@/types";

type ContactWithAccount = Omit<IContact, "_id" | "accountId"> & {
  _id: string;
  accountId: { _id: string; name: string } | string;
};

interface ContactsResponse {
  contacts: ContactWithAccount[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface AccountOption {
  _id: string;
  name: string;
}

type SortField = "name" | "account";
type SortOrder = "asc" | "desc";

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

function getRelationshipIndicator(strength: string) {
  switch (strength) {
    case "Strong":
      return (
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <span className="text-zinc-600">Strong</span>
        </span>
      );
    case "Medium":
      return (
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-yellow-500" />
          <span className="text-zinc-600">Medium</span>
        </span>
      );
    case "Weak":
      return (
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          <span className="text-zinc-600">Weak</span>
        </span>
      );
    default:
      return <span className="text-zinc-400">—</span>;
  }
}

function getAccountName(accountId: ContactWithAccount["accountId"]): string {
  if (typeof accountId === "object" && accountId !== null && "name" in accountId) {
    return accountId.name;
  }
  return "—";
}

export default function ContactsPage() {
  const router = useRouter();
  const [data, setData] = useState<ContactsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [engagementFilter, setEngagementFilter] = useState("");
  const [strengthFilter, setStrengthFilter] = useState("");
  const [accountFilter, setAccountFilter] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [page, setPage] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [accountOptions, setAccountOptions] = useState<AccountOption[]>([]);
  const limit = 10;
  const abortRef = useRef<AbortController | null>(null);

  // Fetch account options for filter
  useEffect(() => {
    fetch("/api/accounts?limit=100")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setAccountOptions(
            data.accounts.map((a: { _id: string; name: string }) => ({
              _id: a._id,
              name: a.name,
            }))
          );
        }
      })
      .catch(() => {
        // Silently fail
      });
  }, [refreshKey]);

  const fetchContacts = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (engagementFilter) params.set("engagementLevel", engagementFilter);
    if (strengthFilter) params.set("relationshipStrength", strengthFilter);
    if (accountFilter) params.set("accountId", accountFilter);
    params.set("sortBy", sortBy);
    params.set("sortOrder", sortOrder);
    params.set("page", page.toString());
    params.set("limit", limit.toString());

    fetch(`/api/contacts?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch");
      })
      .then((json: ContactsResponse) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setLoading(false);
        }
      });
  }, [search, engagementFilter, strengthFilter, accountFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchContacts();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchContacts, refreshKey]);

  // Debounced search
  const [searchInput, setSearchInput] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  function handleSort(field: SortField) {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setPage(1);
  }

  function getSortIcon(field: SortField) {
    if (sortBy !== field) {
      return <ArrowUpDown className="ml-1 h-4 w-4 text-zinc-400" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="ml-1 h-4 w-4 text-zinc-700" />
    ) : (
      <ArrowDown className="ml-1 h-4 w-4 text-zinc-700" />
    );
  }

  const contacts = data?.contacts ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;
  const hasFilters =
    search || engagementFilter || strengthFilter || accountFilter;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Contacts
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track your contacts and relationship map across accounts
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          New Contact
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email..."
            className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
            aria-label="Search contacts"
          />
        </div>
        <Select
          value={engagementFilter}
          onChange={(e) => {
            setEngagementFilter(e.target.value);
            setPage(1);
          }}
          options={ENGAGEMENT_LEVELS.map((l) => ({ value: l, label: l }))}
          placeholder="All Engagements"
          className="w-[170px]"
        />
        <Select
          value={strengthFilter}
          onChange={(e) => {
            setStrengthFilter(e.target.value);
            setPage(1);
          }}
          options={RELATIONSHIP_STRENGTHS.map((s) => ({
            value: s,
            label: s,
          }))}
          placeholder="All Strengths"
          className="w-[160px]"
        />
        <Select
          value={accountFilter}
          onChange={(e) => {
            setAccountFilter(e.target.value);
            setPage(1);
          }}
          options={accountOptions.map((a) => ({
            value: a._id,
            label: a.name,
          }))}
          placeholder="All Accounts"
          className="w-[180px]"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setEngagementFilter("");
              setStrengthFilter("");
              setAccountFilter("");
              setPage(1);
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Loading State */}
      {loading && !data && (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && contacts.length === 0 && !hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Users className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No contacts yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Get started by adding your first contact. Contacts represent
            the people you&apos;re building relationships with.
          </p>
          <Button className="mt-6" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            Create Contact
          </Button>
        </div>
      )}

      {/* Filtered Empty State */}
      {!loading && contacts.length === 0 && hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No contacts found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No contacts match your current search or filter criteria. Try
            adjusting your filters.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setEngagementFilter("");
              setStrengthFilter("");
              setAccountFilter("");
              setPage(1);
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Data Table */}
      {!loading && contacts.length > 0 && (
        <>
          <div className="rounded-lg border border-zinc-200 bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button
                      className="inline-flex items-center font-medium"
                      onClick={() => handleSort("name")}
                      aria-label="Sort by name"
                    >
                      Name
                      {getSortIcon("name")}
                    </button>
                  </TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>
                    <button
                      className="inline-flex items-center font-medium"
                      onClick={() => handleSort("account")}
                      aria-label="Sort by account"
                    >
                      Account
                      {getSortIcon("account")}
                    </button>
                  </TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Engagement</TableHead>
                  <TableHead>Strength</TableHead>
                  <TableHead>Activity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact) => (
                  <TableRow
                    key={contact._id}
                    className="cursor-pointer"
                    onClick={() =>
                      router.push(`/contacts/${contact._id}`)
                    }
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
                      {contact.email}
                    </TableCell>
                    <TableCell className="text-zinc-600">
                      {getAccountName(contact.accountId)}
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
                    <TableCell>
                      {getRelationshipIndicator(
                        contact.relationshipStrength
                      )}
                    </TableCell>
                    <TableCell>
                      <ActivityIndicator contactId={contact._id} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-zinc-500">
                Showing {(page - 1) * limit + 1}–
                {Math.min(page * limit, total)} of {total} contacts
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="text-sm text-zinc-600">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={page >= totalPages}
                  aria-label="Next page"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Loading overlay for data refresh */}
      {loading && data && (
        <div className="mt-2 text-center text-sm text-zinc-500">
          Updating...
        </div>
      )}

      {/* Create Dialog */}
      <ContactFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
