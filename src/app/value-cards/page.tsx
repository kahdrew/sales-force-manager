"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Plus,
  Search,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ValueCardFormDialog from "@/components/value-cards/ValueCardFormDialog";

interface ValueCardRow {
  _id: string;
  solutionName: string;
  elevatorPitch: string;
  problemsWeSolve: unknown[];
  requiredCapabilities: unknown[];
  pbos: unknown[];
  ncs: unknown[];
  proofPoints: unknown[];
  trapSettingQuestions: string[];
  competitiveDifferentiators: unknown[];
  updatedAt: string;
}

interface ValueCardsResponse {
  valueCards: ValueCardRow[];
  total: number;
}

export default function ValueCardsPage() {
  const router = useRouter();
  const [data, setData] = useState<ValueCardsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchCards = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());

    fetch(`/api/value-cards?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch value cards");
      })
      .then((json: ValueCardsResponse) => {
        setData(json);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "An unexpected error occurred");
          setLoading(false);
        }
      });
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCards();
    }, 200);
    return () => {
      clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [fetchCards, refreshKey]);

  const cards = data?.valueCards ?? [];
  const total = data?.total ?? 0;
  const hasSearch = Boolean(searchQuery.trim());

  function sectionCount(card: ValueCardRow): number {
    let count = 0;
    if (card.problemsWeSolve.length > 0) count++;
    if (card.requiredCapabilities.length > 0) count++;
    if (card.pbos.length > 0) count++;
    if (card.ncs.length > 0) count++;
    if (card.proofPoints.length > 0) count++;
    if (card.trapSettingQuestions.length > 0) count++;
    if (card.competitiveDifferentiators.length > 0) count++;
    return count;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Value Cards
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage reusable Command of the Message value frameworks
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          New Value Card
        </Button>
      </div>

      {/* Search */}
      <div className="mb-4 flex items-end gap-3">
        <div className="relative w-[300px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search value cards..."
            className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
          />
        </div>
        {hasSearch && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchQuery("")}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Loading State */}
      {loading && !data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-300 bg-red-50 px-6 py-16 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400" />
          <h3 className="mt-4 text-lg font-semibold text-red-900">
            Failed to load value cards
          </h3>
          <p className="mt-2 max-w-md text-sm text-red-600">{error}</p>
          <Button
            className="mt-6"
            variant="outline"
            onClick={() => {
              setError(null);
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && cards.length === 0 && !hasSearch && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <CreditCard className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No value cards yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Create value cards with solution messaging, PBOs, NCs, proof
            points, and competitive differentiators.
          </p>
          <Button
            className="mt-6"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="h-4 w-4" />
            New Value Card
          </Button>
        </div>
      )}

      {/* Search Empty State */}
      {!loading && !error && cards.length === 0 && hasSearch && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No value cards found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No value cards match your search.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setSearchQuery("")}
          >
            Clear Search
          </Button>
        </div>
      )}

      {/* Card Grid */}
      {!loading && !error && cards.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <Card
                key={card._id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => router.push(`/value-cards/${card._id}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/value-cards/${card._id}`);
                  }
                }}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    {card.solutionName}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-zinc-500 line-clamp-3">
                    {card.elevatorPitch || "No elevator pitch provided."}
                  </p>
                  <p className="mt-3 text-xs text-zinc-400">
                    {sectionCount(card)} of 7 sections populated
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Showing count */}
          <div className="mt-4">
            <p className="text-sm text-zinc-500">
              Showing {cards.length} of {total} value card
              {total !== 1 ? "s" : ""}
            </p>
          </div>
        </>
      )}

      {/* Loading overlay for data refresh */}
      {loading && data && (
        <div className="mt-2 text-center text-sm text-zinc-500">
          Updating...
        </div>
      )}

      {/* Create Dialog */}
      <ValueCardFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
