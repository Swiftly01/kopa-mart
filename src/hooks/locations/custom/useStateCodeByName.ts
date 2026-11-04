import useStates from "@/hooks/locations/queries/useStates";

// Records store a state's name but pickers work with its code. Returns the code
// once the states have loaded ("" until then, or when the name is unknown).
export default function useStateCodeByName(stateName: string | null | undefined) {
  const { data } = useStates();
  if (!stateName) return "";
  return data?.data?.find((s) => s.name === stateName)?.code ?? "";
}
