import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import ContactButtons from "../common/ContactButtons";
import type { AssemblyGate } from "@/types/familyHouse";

// an assembly gate: where it is, who runs it, and (on the dashboard) who waits there
export default function GateCard({
  gate,
  index,
  waiting,
  registered,
  actions,
}: {
  gate: AssemblyGate;
  index: number;
  waiting?: number;
  registered?: number;
  actions?: ReactNode;
}) {
  return (
    <div className="p-3 space-y-2 border rounded-xl bg-card">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase text-primary">
            Assembly point {index + 1}
            {index === 0 && " · primary"}
          </p>
          <p className="text-sm font-semibold truncate">{gate.name}</p>
          {gate.description && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{gate.description}</span>
            </p>
          )}
        </div>
        {waiting !== undefined && (
          <span className="shrink-0 text-[11px] px-2 py-0.5 rounded-full bg-warning/15 text-warning">
            {waiting} waiting
          </span>
        )}
      </div>

      {gate.marshalName && (
        <p className="text-xs">
          <span className="text-muted-foreground">Marshal: </span>
          {gate.marshalName}
          {registered !== undefined && (
            <span className="text-muted-foreground"> · {registered} registered</span>
          )}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ContactButtons phone={gate.marshalPhone} whatsappLink={gate.marshalWhatsappLink} />
        {actions}
      </div>
    </div>
  );
}
