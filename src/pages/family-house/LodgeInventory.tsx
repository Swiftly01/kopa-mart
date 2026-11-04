import { useState } from "react";
import { BedDouble, CheckCircle2, Lock, Plus, Users } from "lucide-react";
import AddBedSlotDialog from "@/components/family-house/beds/AddBedSlotDialog";
import BedEditDialog from "@/components/family-house/beds/BedEditDialog";
import AssignBedDialog, { type AssignTarget } from "@/components/family-house/bookings/AssignBedDialog";
import ConfirmDialog from "@/components/family-house/common/ConfirmDialog";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import StatCard from "@/components/family-house/common/StatCard";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import AssignCorperDialog from "@/components/family-house/inventory/AssignCorperDialog";
import ModeSwitcher from "@/components/family-house/inventory/ModeSwitcher";
import RoomCard from "@/components/family-house/inventory/RoomCard";
import RoomDialog from "@/components/family-house/inventory/RoomDialog";
import SlotRow from "@/components/family-house/inventory/SlotRow";
import UnassignedPanel from "@/components/family-house/inventory/UnassignedPanel";
import { Button } from "@/components/ui/button";
import useLodgeContext from "@/hooks/family-house/custom/useLodgeContext";
import useRoomActions from "@/hooks/family-house/mutations/useRoomActions";
import useGetInventory from "@/hooks/family-house/queries/useGetInventory";
import appToast from "@/lib/appToast";
import type { BedSlot, InventoryRoom, InventorySlot } from "@/types/familyHouse";

// Bed Slot Inventory: operating mode, rooms with their beds, loose beds, waiting corpers
export default function LodgeInventory() {
  const { lodge } = useLodgeContext();
  const { data, isLoading, isError, refetch } = useGetInventory(lodge.id);
  const { remove } = useRoomActions(lodge.id);

  const [roomDialog, setRoomDialog] = useState<{ room: InventoryRoom | null } | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<InventoryRoom | null>(null);
  const [bedFor, setBedFor] = useState<{ roomId?: string } | null>(null);
  const [editing, setEditing] = useState<BedSlot | null>(null);
  const [assignSlot, setAssignSlot] = useState<InventorySlot | null>(null);
  const [assignCorper, setAssignCorper] = useState<AssignTarget | null>(null);

  const rooms = data?.rooms ?? [];
  const roomList = rooms.map(({ id, code, name, kind, wing, features, rentContribution, position, description }) => ({
    id, code, name, kind, wing, features, rentContribution, position, description,
  }));

  return (
    <div className="space-y-4">
      <ModeSwitcher lodgeId={lodge.id} mode={lodge.inventoryMode} />

      {!lodge.bedSlotsEnabled && (
        <p className="p-3 text-sm rounded-xl bg-warning/10">
          Individual bed tracking is off for this lodge. Turn it on in Setup, step 2, to manage beds here.
        </p>
      )}

      <QueryState isLoading={isLoading} isError={isError} onRetry={refetch}>
        {data && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard icon={BedDouble} label="Lodge capacity" value={data.stats.totalCapacity} hint={`${data.stats.roomCount} rooms`} />
              <StatCard icon={Users} tone="warning" label="Occupied & reserved" value={data.stats.occupiedAndReserved} hint={`${data.stats.fillRatePercent}% fill rate`} />
              <StatCard icon={CheckCircle2} tone="success" label="Available" value={data.stats.available} hint="Ready for arrivals" />
              <StatCard icon={Lock} tone="muted" label="Held" value={data.stats.held} hint="Maintenance / exco" />
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
              <div className="space-y-4">
                <SectionCard
                  icon={BedDouble}
                  title="Rooms & beds"
                  description="Partition the lodge into rooms and give each its beds."
                  action={
                    <>
                      <Button size="sm" onClick={() => setRoomDialog({ room: null })}><Plus /> Add room</Button>
                      <Button size="sm" variant="outline" disabled={!lodge.bedSlotsEnabled} onClick={() => setBedFor({})}><Plus /> Add bed</Button>
                    </>
                  }
                >
                  {rooms.length === 0 && data.looseSlots.length === 0 ? (
                    <EmptyState title="No rooms or beds yet" hint="Add a room, or create beds in Setup, step 2." />
                  ) : (
                    <div className="space-y-3">
                      {rooms.map((room) => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          onEdit={() => setRoomDialog({ room })}
                          onDelete={() => setRoomToDelete(room)}
                          onAddBed={() => setBedFor({ roomId: room.id })}
                          onAssign={setAssignSlot}
                          onEditSlot={setEditing}
                        />
                      ))}
                      {data.looseSlots.length > 0 && (
                        <section className="p-4 space-y-2 card-listing !transform-none">
                          <h3 className="text-sm font-semibold">Beds not in a room</h3>
                          <ul className="space-y-1.5">
                            {data.looseSlots.map((slot) => (
                              <SlotRow key={slot.id} slot={slot} onAssign={setAssignSlot} onEdit={setEditing} />
                            ))}
                          </ul>
                        </section>
                      )}
                    </div>
                  )}
                </SectionCard>
              </div>

              <UnassignedPanel
                lodgeId={lodge.id}
                corpers={data.unassigned}
                onAssign={(c) => setAssignCorper({ id: c.bookingId, fullName: c.fullName, gender: c.gender, hasBed: false })}
              />
            </div>
          </>
        )}
      </QueryState>

      <RoomDialog open={Boolean(roomDialog)} lodgeId={lodge.id} room={roomDialog?.room} onClose={() => setRoomDialog(null)} />
      <AddBedSlotDialog open={Boolean(bedFor)} lodgeId={lodge.id} mode={lodge.inventoryMode} rooms={roomList} defaultRoomId={bedFor?.roomId} onClose={() => setBedFor(null)} />
      <BedEditDialog slot={editing} lodgeId={lodge.id} onClose={() => setEditing(null)} />
      <AssignCorperDialog slot={assignSlot} waiting={data?.unassigned ?? []} onClose={() => setAssignSlot(null)} />
      <AssignBedDialog booking={assignCorper} lodgeId={lodge.id} onClose={() => setAssignCorper(null)} />
      <ConfirmDialog
        open={Boolean(roomToDelete)}
        title={`Delete ${roomToDelete?.name ?? "room"}?`}
        description="Free beds stay in the lodge outside any room. A room with occupied, reserved or held beds cannot be deleted."
        confirmLabel="Delete"
        destructive
        isLoading={remove.isPending}
        onClose={() => setRoomToDelete(null)}
        onConfirm={() =>
          roomToDelete &&
          remove.mutate(roomToDelete.id, {
            onSuccess: () => { appToast({ title: "Room deleted" }); setRoomToDelete(null); },
            onError: (e) => { setRoomToDelete(null); onActionError(e); },
          })
        }
      />
    </div>
  );
}
