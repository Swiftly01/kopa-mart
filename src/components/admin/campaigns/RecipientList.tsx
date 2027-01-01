import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminCampaignService } from "@/services/adminCampaignService";

type Props = { title: string; role: string; channel: string; selectable: boolean; selected: string[]; onChange: (ids: string[]) => void };

export default function RecipientList({ title, role, channel, selectable, selected, onChange }: Props) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const params = { title: title || undefined, role: role || undefined, search: search || undefined, channel, page };
  const { data, isError } = useQuery({ queryKey: ["campaign-recipients", params], queryFn: () => adminCampaignService.recipients(params) });

  if (isError) return <p className="text-sm text-destructive">Couldn't load users. Refresh to try again.</p>;

  // Only users not yet reached can be picked
  const open = data?.users.filter((u) => !u.sent).map((u) => u.id) ?? [];
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        {data?.total ?? 0} user(s), {data?.sentCount ?? 0} already sent this title, {data?.emailsLeft ?? 0} emails left today
        {selectable && `, ${selected.length} selected`}
      </p>
      <input aria-label="Search users" className="w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="Search by name or email..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {selectable && (
        <button type="button" className="text-sm font-medium" onClick={() => onChange([...new Set([...selected, ...open])])}>Select all on this page</button>
      )}
      <ul className="divide-y rounded-lg border">
        {data?.users.map((u) => (
          <li key={u.id}>
            <label className={`flex items-center gap-3 px-3 py-2 text-sm ${u.sent ? "opacity-50" : ""}`}>
              {selectable && <input type="checkbox" disabled={u.sent} checked={selected.includes(u.id)} onChange={() => toggle(u.id)} />}
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{u.name}</span>
                <span className="block truncate text-muted-foreground">{u.email}</span>
              </span>
              <span className="rounded-full border px-2 text-xs">{u.role}</span>
              {u.sent && <span className="rounded-full bg-warning/10 px-2 text-xs text-warning">Already sent</span>}
            </label>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-end gap-3 text-sm">
        <button type="button" disabled={page <= 1} className="disabled:opacity-40" onClick={() => setPage(page - 1)}>Previous</button>
        <span>{page} of {pages}</span>
        <button type="button" disabled={page >= pages} className="disabled:opacity-40" onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
