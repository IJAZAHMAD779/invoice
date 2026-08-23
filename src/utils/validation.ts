import { z } from "zod";
import {
  ClientSchema,
  FreelancerSchema,
  InvoiceItemSchema,
} from "../types/invoice";
import type { Invoice } from "../types/invoice";

export type ExportScope = "sender" | "client" | "items";

export interface ExportIssue {
  readonly scope: ExportScope;
  readonly message: string;
}

/**
 * Pre-flight gate applied before PDF export. Reuses the persisted domain
 * schemas (which already demand non-empty business/sender/client names)
 * and additionally requires complete, non-zero line items.
 */
const PreflightSchema = z.object({
  freelancer: FreelancerSchema,
  client: ClientSchema,
  items: z
    .array(
      InvoiceItemSchema.extend({
        description: z.string().trim().min(1),
        quantity: z.number().positive(),
        unitPrice: z.number().positive(),
      }),
    )
    .min(1),
});

function hintFor(path: ReadonlyArray<string | number | symbol>): string {
  const [head, second, third] = path;
  if (head === "items") {
    if (typeof second !== "number") return "add at least one line item";
    if (third === "description") return "give every line item a description";
    return "set quantities and rates above zero";
  }
  if (head === "freelancer") {
    return second === "businessName"
      ? "add your business name"
      : "add your name";
  }
  if (head === "client") return "add the client name";
  return "complete the highlighted section";
}

function scopeOf(path: ReadonlyArray<string | number | symbol>): ExportScope | null {
  const head = path[0];
  if (head === "freelancer") return "sender";
  if (head === "client") return "client";
  if (head === "items") return "items";
  return null;
}

/** Returns one human-readable issue per affected section; empty when export-safe. */
export function validateForExport(invoice: Invoice): ExportIssue[] {
  const result = PreflightSchema.safeParse(invoice);
  if (result.success) return [];

  const hintsByScope = new Map<ExportScope, Set<string>>();
  for (const issue of result.error.issues) {
    const scope = scopeOf(issue.path);
    if (!scope) continue;
    const hints = hintsByScope.get(scope) ?? new Set<string>();
    hints.add(hintFor(issue.path));
    hintsByScope.set(scope, hints);
  }

  return [...hintsByScope.entries()].map(([scope, hints]) => {
    const message = [...hints].join(", ");
    return {
      scope,
      message: `${message.charAt(0).toUpperCase()}${message.slice(1)}.`,
    };
  });
}
