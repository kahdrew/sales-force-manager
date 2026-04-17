export function getRiskBadgeClass(level: string) {
  switch (level) {
    case "high":
      return "bg-red-100 text-red-800 border-red-200";
    case "medium":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "low":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    default:
      return "";
  }
}

export function riskLabel(level: string): string {
  if (!level) return "";
  return level.charAt(0).toUpperCase() + level.slice(1);
}
