"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { DIRECTORY_COPY } from "@/constants/employeeDirectory";
import { useAuth } from "@/context/AuthContext";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { cleanEmployeeName } from "@/utils/employeeDirectory";

type DeleteTarget = { empId: string; name: string; email: string };

/** Delete one person after a confirmation. Nobody can delete their own account. */
export function useDeleteEmployee() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  // The person whose confirmation is open; null when it is closed.
  const [target, setTarget] = useState<DeleteTarget | null>(null);

  const mutation = useMutation({
    mutationFn: (empId: string) => hrmsService.deleteEmployee(empId),
    onSuccess: async () => {
      showSuccessToast(DIRECTORY_COPY.deleted);
      setTarget(null);
      await queryClient.invalidateQueries({ queryKey: ["employee-directory", "onboard"] });
      await queryClient.invalidateQueries({ queryKey: ["offboarding"] });
    },
    onError: (error: unknown) => {
      showErrorToast(error instanceof Error ? error.message : DIRECTORY_COPY.deleteFailed);
    },
  });

  return {
    target,
    pending: mutation.isPending,
    request: ({ empId, name, email }: DeleteTarget) => {
      if (email.trim().toLowerCase() === (user?.email ?? "").trim().toLowerCase()) {
        showErrorToast(DIRECTORY_COPY.deleteSelf);
        return;
      }
      setTarget({ empId, name: cleanEmployeeName({ name }) || name, email });
    },
    cancel: () => setTarget(null),
    confirm: () => {
      if (target?.empId) mutation.mutate(target.empId);
    },
  };
}
