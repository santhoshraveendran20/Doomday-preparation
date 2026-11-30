// Small formatters shared by several pages.

export function formatRuntime(minutes, type) {
  if (!minutes) {
    return "Runtime TBA";
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  let text = `${rest}m`;
  if (hours > 0) {
    text = `${hours}h ${rest}m`;
  }
  if (type === "series") {
    return `≈ ${text} total`;
  }
  return text;
}

export function formatHours(minutes) {
  return `${Math.round(minutes / 60)}h`;
}

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function percentOf(part, whole) {
  if (!whole) {
    return 0;
  }
  return (part / whole) * 100;
}

// Which priorities a filter value lets through.
export function priorityAllows(filter, priority) {
  if (filter === "essential") {
    return priority === "essential";
  }
  if (filter === "recommended") {
    return priority === "essential" || priority === "recommended";
  }
  return true;
}

// "just now", "5 min ago", "3 h ago", "2 days ago", or a date for older.
export function formatRelative(timestamp) {
  if (!timestamp) {
    return "—";
  }
  const seconds = Math.round((Date.now() - timestamp) / 1000);
  if (seconds < 60) {
    return "just now";
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min ago`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours} h ago`;
  }
  const days = Math.round(hours / 24);
  if (days < 30) {
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }
  return formatDate(new Date(timestamp).toISOString());
}
