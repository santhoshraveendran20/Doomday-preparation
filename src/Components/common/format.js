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
