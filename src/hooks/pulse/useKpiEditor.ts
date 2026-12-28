"use client";

import { useRef, useState } from "react";

import { ApiError } from "@/api/error";
import type { KpiSet } from "@/hooks/pulse/useKpiSets";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { KpiDefinitionItem, KpiDefinitionWritePayload } from "@/types/kpi";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export type KpiForm = {
  bandId: string;
  department: string;
  designation: string;
  kpiName: string;
  parameter: string;
  evaluationCriteria: string;
  weightage: string;
  active: boolean;
};

function emptyForm(defaults: { bandId: string; department: string }): KpiForm {
  return {
    bandId: defaults.bandId,
    department: defaults.department,
    designation: "",
    kpiName: "",
    parameter: "",
    evaluationCriteria: "",
    weightage: "20",
    active: true,
  };
}

function weightageError(raw: string): string | null {
  const n = Number(raw);
  if (raw.trim() === "" || Number.isNaN(n)) return "Enter a weightage.";
  if (!(n > 0) || n > 100) return "Weightage must be greater than 0 and at most 100.";
  return null;
}

/** What is wrong with the form, or null when it can be saved. */
function formProblem(form: KpiForm): string | null {
  if (!form.bandId) return "Pick a band.";
  if (!form.department) return "Pick a department.";
  if (!form.designation.trim()) return "Pick or add a designation.";
  if (!form.kpiName.trim()) return "KPI name is required.";
  return weightageError(form.weightage);
}

const messageOf = (error: unknown, fallback: string) => toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : fallback);

/** Adding, changing, deleting and importing KPI definitions. `refresh` loads the list again afterwards. */
export function useKpiEditor(refresh: () => void, filters: { bandId: string; department: string }) {
  // The open dialog: `row` is null for a new KPI.
  const [dialog, setDialog] = useState<{ row: KpiDefinitionItem | null } | null>(null);
  const [form, setForm] = useState<KpiForm>(emptyForm({ bandId: "", department: "" }));
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingSet, setEditingSet] = useState<KpiSet | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<KpiDefinitionItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  // The hidden file input behind "Import CSV".
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (file: File) => {
    setImporting(true);
    try {
      const res = await hrmsService.importKpiDefinitionsCsv(file);
      notifySuccess(res.message ?? "KPI definitions imported.");
      refresh();
    } catch (error) {
      notifyError(messageOf(error, "Couldn't import the CSV."));
    } finally {
      setImporting(false);
    }
  };

  const openAdd = (inSet?: KpiSet) => {
    setForm(
      inSet
        ? { ...emptyForm({ bandId: String(inSet.bandId), department: inSet.department }), designation: inSet.label }
        : emptyForm(filters)
    );
    setFormError(null);
    setDialog({ row: null });
  };

  const openEdit = (row: KpiDefinitionItem) => {
    setForm({
      bandId: String(row.band_id),
      department: row.department,
      designation: row.designation,
      kpiName: row.kpi_name,
      parameter: row.parameter ?? "",
      evaluationCriteria: row.evaluation_criteria ?? "",
      weightage: String(row.weightage),
      active: row.active,
    });
    setFormError(null);
    setDialog({ row });
  };

  const submit = async () => {
    const problem = formProblem(form);
    setFormError(problem);
    if (problem || !dialog) return;
    setSaving(true);
    const payload: KpiDefinitionWritePayload = {
      band_id: Number(form.bandId),
      department: form.department,
      designation: form.designation.trim(),
      kpi_name: form.kpiName.trim(),
      parameter: form.parameter.trim() || null,
      evaluation_criteria: form.evaluationCriteria.trim() || null,
      weightage: Number(form.weightage),
      active: form.active,
    };
    try {
      if (dialog.row) {
        await hrmsService.updateKpiDefinition(dialog.row.id, payload);
        notifySuccess("KPI updated.");
      } else {
        await hrmsService.createKpiDefinition(payload);
        notifySuccess("KPI added.");
      }
      setDialog(null);
      refresh();
    } catch (error) {
      setFormError(messageOf(error, "Couldn't save the KPI."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await hrmsService.deleteKpiDefinition(deleteTarget.id);
      notifySuccess("KPI deleted.");
      setDeleteTarget(null);
      refresh();
    } catch (error) {
      notifyError(messageOf(error, "Couldn't delete the KPI."));
    } finally {
      setDeleting(false);
    }
  };

  return {
    dialog, form, setForm, formError, saving, submit, openAdd, openEdit,
    closeDialog: () => { if (!saving) setDialog(null); },
    editingSet, setEditingSet, deleteTarget, setDeleteTarget, deleting, confirmDelete,
    importing, importInputRef, handleImport,
  };
}

export type KpiEditor = ReturnType<typeof useKpiEditor>;
