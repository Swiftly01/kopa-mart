import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { InventoryRoom, InventorySlot } from "@/types/familyHouse";
import SlotRow from "./SlotRow";

const KIND_LABEL = { shared: "Shared", self_contained: "Self-contained", exco: "Exco", guest: "Guest" };

// a room with its summary, features and beds
export default function RoomCard({
  room,
  onEdit,
  onDelete,
  onAddBed,
  onAssign,
  onEditSlot,
}: {
  room: InventoryRoom;
  onEdit: () => void;
  onDelete: () => void;
  onAddBed: () => void;
  onAssign: (slot: InventorySlot) => void;
  onEditSlot: (slot: InventorySlot) => void;
}) {
  const { summary } = room;
  const filled = summary.total - summary.available;
  return (
    <section className="p-4 space-y-3 card-listing !transform-none">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">{room.code}</span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary">{KIND_LABEL[room.kind]}</span>
            {room.wing && <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary capitalize">{room.wing}</span>}
          </div>
          <h3 className="mt-1 text-sm font-semibold">{room.name}</h3>
          {room.description && <p className="text-xs text-muted-foreground">{room.description}</p>}
        </div>
        <div className="flex gap-1 shrink-0">
          <Button size="icon" variant="ghost" aria-label="Edit room" onClick={onEdit}><Pencil /></Button>
          <Button size="icon" variant="ghost" aria-label="Delete room" className="text-destructive" onClick={onDelete}><Trash2 /></Button>
        </div>
      </header>

      <p className="text-xs text-muted-foreground">
        {filled}/{summary.total} filled · {summary.available} vacant
        {room.rentContribution ? ` · ₦${room.rentContribution.toLocaleString()}/month` : ""}
      </p>
      {room.features.length > 0 && (
        <p className="flex flex-wrap gap-1">
          {room.features.map((f) => (
            <span key={f} className="text-[11px] px-2 py-0.5 rounded bg-secondary">{f}</span>
          ))}
        </p>
      )}

      {room.slots.length > 0 && (
        <ul className="space-y-1.5">
          {room.slots.map((slot) => (
            <SlotRow key={slot.id} slot={slot} onAssign={onAssign} onEdit={onEditSlot} />
          ))}
        </ul>
      )}
      <Button size="sm" variant="outline" onClick={onAddBed}><Plus /> Add bed</Button>
    </section>
  );
}
