import { useMutation } from "@tanstack/react-query";
import { CorperLodgeService } from "@/services/family-house/corperLodgeService";

// step 4: fetches (or refreshes) the signed admission passcode
export default function useIssuePasscode() {
  return useMutation({ mutationFn: CorperLodgeService.issuePasscode });
}
