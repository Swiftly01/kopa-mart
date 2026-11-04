import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyLodges({
  filtered,
  onCreate,
}: {
  filtered: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="py-16 space-y-3 text-center">
      <Home className="mx-auto size-10 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        {filtered ? "No lodges match your filters." : "You have not created a lodge yet."}
      </p>
      {!filtered && <Button onClick={onCreate}>Create your first lodge</Button>}
    </div>
  );
}
