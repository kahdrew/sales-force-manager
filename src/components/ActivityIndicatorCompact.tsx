"use client";

import React, { useState, useEffect } from "react";

interface ActivityIndicatorCompactProps {
  /** Filter by opportunity ID */
  opportunityId?: string;
  /** Filter by contact ID */
  contactId?: string;
}

function formatCompactRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "1d ago";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks}w ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months}mo ago`;
  }
  return date.toLocaleDateString();
}

interface ActivitySummary {
  total: number;
  lastDate: string | null;
}

export default function ActivityIndicatorCompact({
  opportunityId,
  contactId,
}: ActivityIndicatorCompactProps) {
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

  if (summary.total === 0) {
    return <span className="text-xs text-zinc-400">—</span>;
  }

  return (
    <span className="text-xs text-zinc-500 whitespace-nowrap">
      {summary.lastDate ? formatCompactRelativeDate(summary.lastDate) : "—"}
    </span>
  );
}
