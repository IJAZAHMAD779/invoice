import { useEffect, useRef, useState } from "react";
import { Bookmark, Building2, Check, Trash2, UserRound, Users } from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { SectionCard } from "./SectionCard";
import { LogoUploader } from "./LogoUploader";
import { TextAreaField, TextField } from "../ui/fields";
import {
  deleteSavedClient,
  readSavedClients,
  saveClientProfile,
  type SavedClientProfile,
} from "../../utils/savedClients";
import { cn } from "../../utils/cn";

interface SenderClientSectionProps {
  senderError?: string;
  clientError?: string;
}

export function SenderClientSection({
  senderError,
  clientError,
}: SenderClientSectionProps) {
  const { invoice, updateSender, updateClient } = useInvoice();
  const { freelancer, client } = invoice;

  const [savedClients, setSavedClients] = useState<SavedClientProfile[]>(() => readSavedClients());
  const [clientsOpen, setClientsOpen] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setClientsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectClient = (profile: SavedClientProfile) => {
    updateClient({
      name: profile.name,
      email: profile.email,
      address: profile.address,
      taxId: profile.taxId,
    });
    setClientsOpen(false);
  };

  const handleSaveCurrentClient = () => {
    if (!client.name.trim()) return;
    const updated = saveClientProfile(client);
    setSavedClients(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleDeleteClient = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    const updated = deleteSavedClient(id);
    setSavedClients(updated);
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <SectionCard
        title="Sender"
        icon={UserRound}
        meta={freelancer.businessName || freelancer.senderName || undefined}
        error={senderError}
        className="h-full flex flex-col justify-between min-h-145 sm:min-h-157.5"
      >
        <div className="flex flex-1 flex-col justify-between gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Business name"
              id="sender-business"
              placeholder="Acme Studio"
              value={freelancer.businessName}
              onChange={(event) => updateSender({ businessName: event.target.value })}
            />
            <TextField
              label="Your name"
              id="sender-name"
              placeholder="Alex Morgan"
              value={freelancer.senderName}
              onChange={(event) => updateSender({ senderName: event.target.value })}
            />

            <div className="sm:col-span-2">
              <LogoUploader />
            </div>

            <TextField
              label="Email"
              id="sender-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              wrapperClassName="sm:col-span-2"
              placeholder="billing@yourstudio.com"
              value={freelancer.email}
              onChange={(event) => updateSender({ email: event.target.value })}
            />
            <TextField
              label="Tax / VAT ID"
              id="sender-tax-id"
              wrapperClassName="sm:col-span-2"
              placeholder="TAX-0000000"
              value={freelancer.taxId}
              onChange={(event) => updateSender({ taxId: event.target.value })}
            />
          </div>

          <TextAreaField
            label="Address"
            id="sender-address"
            rows={6}
            className="min-h-35"
            wrapperClassName="w-full mt-auto"
            placeholder={"123 Market Street, Suite 400\nSan Francisco, CA 94105, USA"}
            value={freelancer.address}
            onChange={(event) => updateSender({ address: event.target.value })}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Client"
        icon={Building2}
        meta={client.name || undefined}
        error={clientError}
        className="h-full flex flex-col justify-between min-h-145 sm:min-h-157.5"
      >
        <div className="relative mb-3 flex items-center justify-between border-b border-hairline pb-2.5" ref={dropdownRef}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setClientsOpen((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors outline-none",
                clientsOpen
                  ? "bg-surface-3 text-ink ring-1 ring-hairline-strong"
                  : "bg-surface-2 text-ink-subtle hover:bg-surface-3 hover:text-ink",
              )}
            >
              <Users size={12} strokeWidth={2} aria-hidden="true" />
              <span>Saved Clients {savedClients.length > 0 ? `(${savedClients.length})` : ""}</span>
            </button>
          </div>

          {client.name.trim() !== "" ? (
            <button
              type="button"
              onClick={handleSaveCurrentClient}
              title="Save this client for quick 1-click autofill in future invoices"
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                savedSuccess
                  ? "text-emerald-400"
                  : "text-ink-tertiary hover:text-ink-subtle",
              )}
            >
              {savedSuccess ? (
                <>
                  <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Bookmark size={11} strokeWidth={2} aria-hidden="true" />
                  <span>Remember Client</span>
                </>
              )}
            </button>
          ) : null}

          {/* Dropdown Menu */}
          {clientsOpen ? (
            <div className="absolute top-8 left-0 z-40 mt-1 w-72 rounded-xl border border-hairline-strong bg-surface-2 p-2 shadow-xl shadow-black/80">
              <p className="px-2 py-1 text-[10px] font-bold tracking-wider text-ink-tertiary uppercase">
                Select a Saved Client
              </p>
              {savedClients.length === 0 ? (
                <p className="px-2 py-3 text-center text-xs text-ink-tertiary">
                  No saved clients yet. Type client info and click "Remember Client".
                </p>
              ) : (
                <ul className="mt-1 max-h-48 divide-y divide-hairline overflow-y-auto">
                  {savedClients.map((profile) => (
                    <li
                      key={profile.id}
                      onClick={() => handleSelectClient(profile)}
                      className="group flex cursor-pointer items-center justify-between rounded-lg p-2 transition-colors hover:bg-surface-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">{profile.name}</p>
                        {profile.email ? (
                          <p className="truncate text-[11px] text-ink-subtle">{profile.email}</p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete ${profile.name}`}
                        onClick={(e) => handleDeleteClient(profile.id, e)}
                        className="ml-2 flex size-6 items-center justify-center rounded text-ink-tertiary opacity-0 transition-opacity hover:text-[#eb5757] group-hover:opacity-100"
                      >
                        <Trash2 size={12} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Client name"
              id="client-name"
              wrapperClassName="sm:col-span-2"
              placeholder="Horizon Labs Inc."
              value={client.name}
              onChange={(event) => updateClient({ name: event.target.value })}
            />
            <TextField
              label="Client email"
              id="client-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              wrapperClassName="sm:col-span-2"
              placeholder="accounts@client.com"
              value={client.email}
              onChange={(event) => updateClient({ email: event.target.value })}
            />
            <TextField
              label="Client tax ID"
              id="client-tax-id"
              wrapperClassName="sm:col-span-2"
              placeholder="EIN-00-0000000"
              value={client.taxId}
              onChange={(event) => updateClient({ taxId: event.target.value })}
            />
          </div>

          <TextAreaField
            label="Address"
            id="client-address"
            rows={6}
            className="min-h-35"
            wrapperClassName="w-full mt-auto"
            placeholder={"456 Innovation Parkway\nNew York, NY 10001, USA"}
            value={client.address}
            onChange={(event) => updateClient({ address: event.target.value })}
          />
        </div>
      </SectionCard>
    </div>
  );
}
