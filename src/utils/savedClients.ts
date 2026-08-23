import type { Client } from "../types/invoice";

export interface SavedClientProfile extends Client {
  readonly id: string;
  readonly updatedAt: string;
}

const STORAGE_KEY = "invoicenow_saved_clients";

export function readSavedClients(): SavedClientProfile[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => item && typeof item.name === "string" && item.name.trim() !== "");
    }
    return [];
  } catch {
    return [];
  }
}

export function writeSavedClients(clients: readonly SavedClientProfile[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clients.slice(0, 20)));
  } catch {
    /* ignore storage quota in private mode */
  }
}

export function saveClientProfile(client: Client): SavedClientProfile[] {
  if (!client.name || client.name.trim() === "") return readSavedClients();

  const existing = readSavedClients();
  const trimmedName = client.name.trim();
  const index = existing.findIndex((item) => item.name.toLowerCase() === trimmedName.toLowerCase());

  const newEntry: SavedClientProfile = {
    id: index >= 0 ? existing[index].id : `client-${Date.now()}`,
    name: trimmedName,
    email: client.email.trim(),
    address: client.address.trim(),
    taxId: client.taxId.trim(),
    updatedAt: new Date().toISOString(),
  };

  const updated = index >= 0
    ? [newEntry, ...existing.filter((_, i) => i !== index)]
    : [newEntry, ...existing];

  writeSavedClients(updated);
  return updated;
}

export function deleteSavedClient(id: string): SavedClientProfile[] {
  const existing = readSavedClients();
  const updated = existing.filter((item) => item.id !== id);
  writeSavedClients(updated);
  return updated;
}
