import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

/** Runs a server action, shows a message when it fails, and refreshes the lists it touches. */
export function useAction<I, O>(fn: (input: I) => Promise<O>, keys: QueryKey[], onDone?: (out: O) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (out) => {
      await Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey })));
      onDone?.(out);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Something went wrong"),
  });
}
