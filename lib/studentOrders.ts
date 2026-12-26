export type NormalizedStudentOrder = {
  id: number;
  course_id: number;
  course_title: string;
  invoice_id: number | string | null;
  total: number;
  payment_method: string | null;
  payment_type: string | null;
  transaction_id: string | null;
  status: string | null;
  payment_status: string | null;
  ordered_at: string;
  customer_note: string | null;
};

const PAYMENT_LABELS: Record<string, string> = {
  manual: "ম্যানুয়াল",
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  cash: "ক্যাশ",
};

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function numberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

export function normalizeStudentOrder(raw: unknown): NormalizedStudentOrder | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = numberOrNull(row.id);
  if (id == null) return null;

  const orderedAt =
    text(row.ordered_at) ??
    text(row.created_at) ??
    text(row.updated_at) ??
    "";

  return {
    id,
    course_id: numberOrNull(row.course_id) ?? 0,
    course_title: text(row.course_title) ?? "কোর্স",
    invoice_id:
      typeof row.invoice_id === "number" || typeof row.invoice_id === "string"
        ? row.invoice_id
        : null,
    total: numberOrNull(row.total) ?? 0,
    payment_method: text(row.payment_method),
    payment_type: text(row.payment_type),
    transaction_id: text(row.transaction_id),
    status: text(row.status),
    payment_status: text(row.payment_status),
    ordered_at: orderedAt,
    customer_note: text(row.customer_note),
  };
}

export function normalizeStudentOrders(raw: unknown): NormalizedStudentOrder[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((row) => normalizeStudentOrder(row))
    .filter((row): row is NormalizedStudentOrder => row != null);
}

export function formatOrderDate(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatPaymentLabel(order: {
  payment_method?: string | null;
  payment_type?: string | null;
}): string {
  const raw = order.payment_method || order.payment_type || "";
  if (!raw) return "—";
  return PAYMENT_LABELS[raw.toLowerCase()] ?? raw;
}
