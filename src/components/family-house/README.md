# Family house portal (lodge admin)

The exco's portal for running one family house: set up lodges, manage beds,
run camp pickup and verify corper bookings. Built against `FAMILY_HOUSE_API.md`
(Part B, role `family_house_admin`).

## Routes (inside `ProtectedRoute`, see `App.tsx`)

| Path | Page | Purpose |
|---|---|---|
| `/family-house` | `Lodges` | the house's lodges, create a draft |
| `/family-house/lodges/:lodgeId/setup?step=1..5` | `LodgeSetup` | five-step wizard + publish |
| `.../bookings` | `LodgeBookings` | verification desk, roster, dossier |
| `.../inventory` | `LodgeInventory` | operating mode, rooms, beds, waiting corpers |
| `.../pickup` | `LodgePickup` | live shuttle dispatcher + passenger manifest |

`FamilyHouseShell` (role gate) and `LodgeLayout` (loads the lodge once, header,
tabs, publish controls) are layout routes. Pages read the lodge with
`useLodgeContext()`.

## Layers (same shape as the ads feature)

```
types/familyHouse*.ts        API shapes
services/familyHouseService, lodgeInventoryService, lodgePickupService, lodgeBookingService
hooks/family-house/
  familyHouseKeys.ts         one key factory; lodgeScope(id) invalidates a whole lodge
  queries/                   one hook per read
  mutations/                 grouped action hooks (useBedSlotActions, useBookingActions...)
  custom/                    useLodgeContext, usePublishLodge, useBookingFilters, useExportManifest
schemas/lodgeSchemas.ts      zod, all forms
lib/family-house/            statusStyles, time, payloads, photoRules (pure, unit-tested)
constant/familyHouse.ts      steps, limits, option lists
components/family-house/     common/, setup/, beds/, bookings/, inventory/, pickup/
```

## Conventions

- Services return the unwrapped `data`; callers handle errors (`onFormError` /
  `onActionError` from `common/useServerErrors`).
- Filters and the open dossier live in the URL, so views survive refresh.
- Forms send only what the API accepts: empty answers are omitted on create;
  `null` is sent on PATCH only where the doc allows it (`lib/family-house/payloads`).
- Mobile first: tables become cards, dialogs are `w-[calc(100%-2rem)]`, the dossier
  is a bottom sheet, tab bars scroll sideways.

## Super admin side (Part A / A2)

| Path | Page | Who |
|---|---|---|
| `/admin/family-houses` | `pages/admin/family-houses/FamilyHouses` | super admin: counts, filters, create a house |
| `/admin/family-houses/:houseId` | `FamilyHouseDetail` | edit, activate or deactivate, assign / replace / remove the admin |
| `/admin/family-house-applications` | `Applications` | review queue (pending oldest first) |
| `/admin/family-house-applications/:applicationId` | `ApplicationDetail` | approve or reject |

Same layers as above: `types/familyHouseAdmin.ts`, `types/familyHouseApplication.ts`,
`services/family-house/adminFamilyHouseService` and `familyHouseApplicationService`,
`hooks/admin/family-houses/`, `hooks/admin/family-house-applications/`,
(one key factory each), `schemas/familyHouseSchemas.ts`,
`lib/family-house/housePayloads.ts`, `components/admin/family-houses/`,
`components/admin/family-house-applications/`.
List filters live in the URL through `hooks/useUrlFilters`. Changing a user's role to
`family_house_admin` (Users > user > Change Role) asks for a house and sends `familyHouseId`.

## Not built (no API for it)

- The corper-facing booking form (4-step "Corpers' Lodge & Family House Space Booking").
- "Preview public form", PDF manifest export (API exports CSV), camera passcode scanning
  (the scan dialog takes a typed passcode).

Buyers and sellers do not register houses or lodges: houses are created by the super
admin (or approved from the queue) and run by the house admin.

## Corper side (booking a bed)

Any signed-in user can browse lodges and hold ONE active booking at a time
(pending, confirmed or checked in). Built against the `lodges` and `lodge-bookings` controllers.

| Path | Page | Purpose |
|---|---|---|
| `/lodges` | `pages/corper-lodge/LodgeBrowse` | published lodges with room; wing and pickup filters in the URL |
| `/lodges/:lodgeId/book` | `BookLodge` | 4 steps: lodge info, corper and bed, pickup and documents, passcode and agreement |
| `/my-lodge` | `MyLodge` | current booking on top, earlier ones below |
| `/my-lodge/:bookingId` | `MyBookingDetail` | everything submitted, documents, edit, cancel |
| `/my-lodge/:bookingId/edit` | `EditMyBooking` | change the submitted details |

Layers: `types/corperLodge.ts`, `services/family-house/corperLodgeService` + `myBookingService`,
`hooks/corper-lodge/` (one key factory, `queries/`, `mutations/`, `custom/useBookingWizard` + `useActiveBooking`),
`schemas/corperBookingSchemas.ts`, `lib/corper-lodge/` (pure, unit-tested: payloads, status rules, document limits),
`components/corper-lodge/` (`common/` shared fields, `booking/` wizard steps, `my-booking/`, `browse/`).

Rules mirrored from the API (kept in `lib/corper-lodge/bookingForm.ts`):
- pending: every field and the bed can change; confirmed: name, call-up number, gender and bed are fixed;
  checked in, rejected and cancelled are read-only.
- an emptied optional field is sent as `null`; unchanged fields are not sent at all.
- changing documents makes the exco verify them again.
- a second booking is refused (409), so the UI points the corper to their current one instead.
