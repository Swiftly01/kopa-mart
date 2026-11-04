// Camp pickup types. Mirrors FAMILY_HOUSE_API.md (Part B6-B7).
import type { AssemblyGate, PickupBatch, TransitInfo } from "./familyHouse";

export interface GatePayload {
  name?: string;
  description?: string | null;
  marshalName?: string | null;
  marshalPhone?: string | null;
}

export interface BatchPayload {
  label?: string;
  startTime?: string;
  endTime?: string;
  capacity?: number;
  gateId?: string | null;
  vehicleName?: string;
  driverName?: string;
  driverPhone?: string;
  tripMinutes?: number;
  vehicleNote?: string | null;
}

export interface PickupSettingsPayload {
  pickupEnabled?: boolean;
  pickupDate?: string;
  logisticsLeadName?: string;
  logisticsLeadPhone?: string;
  transitInfo?: TransitInfo;
}

export interface AlertRidersResult {
  recipients: number;
  notified: number;
}

export interface TransitGate extends AssemblyGate {
  registered: number;
  waiting: number;
}

export interface TransitBatch extends PickupBatch {
  atGate: number;
  boarded: number;
  arrived: number;
}

export interface TransitDashboard {
  stats: {
    corpersOptedForTransit: number;
    totalActiveCorpers: number;
    atGate: number;
    avgWaitMinutes: number;
    inTransit: number;
    arrivedAtLodge: number;
    vehicles: number;
  };
  gates: TransitGate[];
  batches: TransitBatch[];
  corridor: TransitInfo | null;
  logisticsLead: { name: string | null; phone: string | null } | null;
  date: string | null;
}
