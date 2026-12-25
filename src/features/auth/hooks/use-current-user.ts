"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query/keys";
import { getMe } from "@/features/auth/api";
import { toast } from "sonner";

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      const response = await getMe();
      return response.data ?? null;
    },
    retry: (failureCount, error) => {
      toast.error(error.message || "server error!");
      if (error instanceof ApiError && error.status === 401) return false;
      return failureCount < 1;
    },
  });
}
