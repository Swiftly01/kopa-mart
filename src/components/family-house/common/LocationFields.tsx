import { useEffect, useRef } from "react";
import {
  useWatch,
  type Control,
  type FieldValues,
  type Path,
  type PathValue,
  type UseFormSetValue,
} from "react-hook-form";
import useLgas from "@/hooks/locations/queries/useLgas";
import useStates from "@/hooks/locations/queries/useStates";
import Field from "./Field";
import FormSelect from "./FormSelect";

interface LocationValues {
  stateCode: string;
  lgaName: string;
}

// State + local government pair for any form that has `stateCode` and `lgaName`.
// Picking another state clears the LGA (an LGA from the old state would be rejected).
export default function LocationFields<T extends FieldValues & LocationValues>({
  control,
  setValue,
  lgaError,
  optional,
}: {
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  lgaError?: string;
  optional?: boolean; // adds a "Not set" row to the state list
}) {
  const stateCode = useWatch({ control, name: "stateCode" as Path<T> }) as string;
  const { data: statesData, isLoading: statesLoading } = useStates();
  const { data: lgasData, isLoading: lgasLoading } = useLgas(stateCode);

  // only a change between two real states clears the LGA, so filling the code
  // in from a stored state name later does not wipe the stored LGA
  const previous = useRef(stateCode);
  useEffect(() => {
    if (previous.current && stateCode !== previous.current) {
      setValue("lgaName" as Path<T>, "" as PathValue<T, Path<T>>);
    }
    previous.current = stateCode;
  }, [stateCode, setValue]);

  return (
    <>
      <Field label="State" htmlFor="stateCode">
        <FormSelect
          control={control}
          name={"stateCode" as Path<T>}
          id="stateCode"
          placeholder={statesLoading ? "Loading..." : "Select state"}
          emptyLabel={optional ? "Not set" : undefined}
          options={(statesData?.data ?? []).map((s) => ({ value: s.code, label: s.name }))}
        />
      </Field>
      <Field label="Local government" htmlFor="lgaName" error={lgaError}>
        <FormSelect
          control={control}
          name={"lgaName" as Path<T>}
          id="lgaName"
          disabled={!stateCode}
          placeholder={lgasLoading ? "Loading..." : "Select LGA"}
          options={(lgasData?.data?.lgas ?? []).map((l) => ({ value: l.name, label: l.name }))}
        />
      </Field>
    </>
  );
}
