import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import useSearchAdminUsers from "@/hooks/admin/users/queries/useSearchAdminUsers";
import { useDebounce } from "@/hooks/useDebounce";
import { adminFullName } from "@/lib/family-house/housePayloads";
import { initialsOf } from "@/lib/family-house/time";
import { UserRoleEnum } from "@/types/user";
import type { AdminUserSummary } from "@/types/adminUser";

const UserRow = ({ user }: { user: AdminUserSummary }) => (
  <span className="flex items-center min-w-0 gap-3">
    <Avatar className="size-8">
      {user.profilePictureUrl && <AvatarImage src={user.profilePictureUrl} alt="" />}
      <AvatarFallback className="text-xs">{initialsOf(adminFullName(user)) || "?"}</AvatarFallback>
    </Avatar>
    <span className="min-w-0 leading-tight text-left">
      <span className="block text-sm font-medium truncate">{adminFullName(user)}</span>
      <span className="block text-xs truncate text-muted-foreground">{user.email}</span>
    </span>
  </span>
);

// Find the buyer who will run a house. The API only accepts an active buyer
// account, so the search is limited to buyers.
export default function AdminUserPicker({
  selected,
  onSelect,
}: {
  selected: AdminUserSummary | null;
  onSelect: (user: AdminUserSummary | null) => void;
}) {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query.trim(), 300);
  const { data, isFetching, isError } = useSearchAdminUsers(
    debounced,
    !selected,
    UserRoleEnum.BUYER,
  );
  const users = data?.data ?? [];

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-3 p-2 border rounded-lg bg-secondary/40">
        <UserRow user={selected} />
        <Button type="button" variant="ghost" size="sm" onClick={() => onSelect(null)}>
          Change
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute -translate-y-1/2 left-3 top-1/2 size-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search buyers by name or email"
          className="pl-9"
          aria-label="Search buyers"
        />
        {isFetching && (
          <Loader2 className="absolute -translate-y-1/2 right-3 top-1/2 size-4 animate-spin text-muted-foreground" />
        )}
      </div>
      <ul className="overflow-y-auto border divide-y rounded-lg max-h-56" role="listbox" aria-label="Buyers">
        {isError ? (
          <li className="p-3 text-xs text-center text-destructive">Could not load users.</li>
        ) : users.length === 0 && !isFetching ? (
          <li className="p-3 text-xs text-center text-muted-foreground">
            No buyer accounts match. Only active buyers can run a house.
          </li>
        ) : (
          users.map((user) => (
            <li key={user.id} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => onSelect(user)}
                className="w-full p-2 text-left hover:bg-secondary/60 focus-visible:bg-secondary/60 focus-visible:outline-none"
              >
                <UserRow user={user} />
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
