import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useGetAdminFamilyHouses from "@/hooks/admin/family-houses/queries/useGetAdminFamilyHouses";
import { adminFullName } from "@/lib/family-house/housePayloads";

// choose one active house; used when turning a user into a house admin.
// The API caps a page at 100 houses.
export default function HousePicker({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (houseId: string) => void;
  disabled?: boolean;
}) {
  const { data, isLoading } = useGetAdminFamilyHouses({ isActive: true, limit: 100 });
  const houses = data?.data ?? [];
  const selected = houses.find((h) => h.id === value);

  return (
    <div className="space-y-2">
      <Select value={value || undefined} onValueChange={onChange} disabled={disabled || isLoading}>
        <SelectTrigger>
          <SelectValue placeholder={isLoading ? "Loading houses..." : "Select a family house"} />
        </SelectTrigger>
        <SelectContent>
          {houses.map((h) => (
            <SelectItem key={h.id} value={h.id}>
              {h.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selected?.admin && (
        <p className="text-xs text-amber-700">
          {adminFullName(selected.admin)} currently runs this house and goes back
          to buyer.
        </p>
      )}
    </div>
  );
}
