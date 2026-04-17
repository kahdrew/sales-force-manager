"use client";

import React, { useState, useEffect } from "react";
import { Activity } from "lucide-react";

interface ActivityIndicatorProps {
  /** Filter by opportunity ID */
  opportunityId?: string;
  /** Filter by contact ID */
  contactId?: string;
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "1 day ago";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? "s" : ""} ago`;
  }
  return date.toLocaleDateString();
}

interface ActivitySummary {
  total: number;
  lastDate: string | null;
}

export default function ActivityIndicator({
  opportunityId,
  contactId,
}: ActivityIndicatorProps) {
  const [summary, setSummary] = useState<ActivitySummary | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (opportunityId) params.set("opportunityId", opportunityId);
    if (contactId) params.set("contactId", contactId);

    fetch(`/api/activities?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { activities: [], total: 0 }))
      .then((data) => {
        const activities = data.activities || [];
        const total = data.total || 0;
        const lastDate =
          activities.length > 0 ? activities[0].date : null;
        setSummary({ total, lastDate });
      })
      .catch(() => setSummary({ total: 0, lastDate: null }));
  }, [opportunityId, contactId]);

  if (!summary) return null;

  if (summary.total === 0) return null;

  return (
    <span className="inline-flex items-center gap-1 text-xs text-zinc-500" title={`${summary.total} activities`}>
      <Activity className="h-3 w-3" />
      <span>{summary.total}</span>
      {summary.lastDate && (
        <>
          <span className="text-zinc-300">·</span>
          <span>Last: {formatRelativeDate(summary.lastDate)}</span>
        </>
      )}
    </span>
  );
}
