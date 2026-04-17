"use client";

import React, { useState, useEffect } from "react";
import {
  Phone,
  Mail,
  Calendar,
  FileText,
  Clock,
  Filter,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ACTIVITY_TYPES } from "@/types";

interface ActivityItem {
  _id: string;
  type: string;
  description: string;
  date: string;
  contactId?: { _id: string; name: string; email?: string } | null;
  opportunityId?: { _id: string; name: string } | null;
  accountId?: { _id: string; name: string } | null;
  createdAt?: string;
}

interface ActivityTimelineProps {
  /** Filter activities by opportunity ID */
  opportunityId?: string;
  /** Filter activities by contact ID */
  contactId?: string;
  /** Filter activities by account ID */
  accountId?: string;
  /** Title for the card header */
  title?: string;
  /** Whether to show in a card wrapper */
  showCard?: boolean;
}

function getActivityIcon(type: string) {
  switch (type) {
    case "Call":
      return <Phone className="h-4 w-4" />;
    case "Email":
      return <Mail className="h-4 w-4" />;
    case "Meeting":
      return <Calendar className="h-4 w-4" />;
    case "Note":
      return <FileText className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
}

function getActivityIconBgClass(type: string) {
  switch (type) {
    case "Call":
      return "bg-sky-100 text-sky-700";
    case "Email":
      return "bg-violet-100 text-violet-700";
    case "Meeting":
      return "bg-amber-100 text-amber-700";
    case "Note":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-zinc-100 text-zinc-700";
  }
}

function getActivityBadgeClass(type: string) {
  switch (type) {
    case "Call":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Email":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "Meeting":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Note":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    default:
      return "";
  }
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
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

export function getLastActivityText(dateStr: string | null | undefined): string {
  if (!dateStr) return "No activities";
  return `Last activity: ${formatRelativeDate(dateStr)}`;
}

export default function ActivityTimeline({
  opportunityId,
  contactId,
  accountId,
  title = "Activity Timeline",
  showCard = true,
}: ActivityTimelineProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (opportunityId) params.set("opportunityId", opportunityId);
    if (contactId) params.set("contactId", contactId);
    if (accountId) params.set("accountId", accountId);
    if (typeFilter) params.set("type", typeFilter);

    fetch(`/api/activities?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { activities: [], total: 0 }))
      .then((data) => {
        setActivities(data.activities || []);
        setTotal(data.total || 0);
        setLoading(false);
      })
      .catch(() => {
        setActivities([]);
        setTotal(0);
        setLoading(false);
      });
  }, [opportunityId, contactId, accountId, typeFilter]);

  const content = (
    <>
      {/* Type filter */}
      <div className="mb-4 flex items-center gap-2">
        <Filter className="h-4 w-4 text-zinc-400" />
        <Select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={ACTIVITY_TYPES.map((t) => ({ value: t, label: t }))}
          placeholder="All Types"
          className="w-[140px]"
        />
        {typeFilter && (
          <button
            onClick={() => setTypeFilter("")}
            className="text-xs text-zinc-500 hover:text-zinc-700"
          >
            Clear
          </button>
        )}
        <span className="ml-auto text-xs text-zinc-400">
          {total} activit{total === 1 ? "y" : "ies"}
        </span>
      </div>

      {loading && (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!loading && activities.length === 0 && (
        <div className="py-8 text-center">
          <Clock className="mx-auto h-8 w-8 text-zinc-300" />
          <p className="mt-2 text-sm text-zinc-500">No activities yet</p>
          <p className="mt-1 text-xs text-zinc-400">
            Activities will appear here as you interact with this record.
          </p>
        </div>
      )}

      {!loading && activities.length > 0 && (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[15px] top-0 bottom-0 w-0.5 bg-zinc-200" />
          <ul className="space-y-4">
            {activities.map((activity) => (
              <li key={activity._id} className="relative flex gap-3 pl-9">
                <div
                  className={`absolute left-0 top-0.5 flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-white ${getActivityIconBgClass(activity.type)}`}
                >
                  {getActivityIcon(activity.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`text-xs ${getActivityBadgeClass(activity.type)}`}
                    >
                      {activity.type}
                    </Badge>
                    <span className="text-xs text-zinc-400">
                      {formatRelativeDate(activity.date)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-900">
                    {activity.description}
                  </p>
                  <div className="mt-1 flex items-center gap-3">
                    {activity.contactId && typeof activity.contactId === "object" && (
                      <span className="text-xs text-zinc-500">
                        👤 {activity.contactId.name}
                      </span>
                    )}
                    <span className="text-xs text-zinc-400">
                      {new Date(activity.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );

  if (!showCard) return content;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <Clock className="mr-2 inline h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
