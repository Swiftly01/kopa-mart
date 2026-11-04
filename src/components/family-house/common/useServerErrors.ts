import type { AxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { handleAxiosError } from "@/lib/utils/errors/errorHandler";

// one-liner for form submits: server messages land under the right field
export function onFormError<T extends FieldValues>(setError: UseFormSetError<T>) {
  return (error: unknown) =>
    handleAxiosError<Path<T>>(error as AxiosError, setError);
}

// for buttons and dialogs with no fields: just toast the server's message
export const onActionError = (error: unknown) =>
  handleAxiosError(error as AxiosError);
