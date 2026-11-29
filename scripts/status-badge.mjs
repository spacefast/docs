export const STATUS_BADGES = {
  labs: {
    label: "Labs",
    variant: "warning",
    note: "Early access feature. Enable it in Team settings → Labs to use it on your team.",
  },
  beta: {
    label: "Beta",
    variant: "warning",
    note: "Available in Beta while the API and workflow settle.",
  },
  "private-beta": {
    label: "Private Beta",
    variant: "warning",
    note: "Available in Private Beta. Join in Team settings → Labs to enable it for your team.",
  },
  "public-beta": {
    label: "Public Beta",
    variant: "success",
    note: "Available in Public Beta while the API and workflow settle.",
  },
  "go-plus": {
    label: "Go+",
    variant: "accent",
    note: "Included on Go, Pro, and Enterprise plans.",
  },
  "pro-plus": {
    label: "Pro+",
    variant: "accent",
    note: "Included on Pro and Enterprise plans.",
  },
  enterprise: {
    label: "Enterprise",
    variant: "accent",
    note: "Included on the Enterprise plan.",
  },
};

export function resolveStatusBadge(status, customNote) {
  const key = String(status ?? "").trim().toLowerCase();
  const base = STATUS_BADGES[key];
  if (!base) {
    throw new Error(`Unknown StatusBadge status "${status}". Expected one of: ${Object.keys(STATUS_BADGES).join(", ")}`);
  }
  const note = customNote && String(customNote).trim() ? String(customNote).trim() : base.note;
  return { ...base, status: key, note };
}

export function statusBadgeMarkdown(status, customNote) {
  const { label, note } = resolveStatusBadge(status, customNote);
  return `- **${label}:** ${note}`;
}
