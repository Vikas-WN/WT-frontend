"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { ApiDateField, DropdownSelectField } from "@/components/dashboard/ui/forms";
import { Button } from "@/components/ui/button";
import { USER_TYPE_TRANSITION_COPY as COPY } from "@/constants/userTypeTransition";
import { hrmsService } from "@/services/hrms.service";
import { formatApiDate, parseApiDate } from "@/utils/apiDate";
import { parseDesignationList } from "@/utils/masters";
import { formatUserTypeLabel } from "@/utils/offboardingFormState";

export type UserTypeTransitionConfirmPayload = {
  transitionDate: string;
  bandId?: number;
  role?: string;
};

type Option = { value: string; label: string };

type UserTypeTransitionDialogProps = {
  open: boolean;
  fromType: string;
  toType: string;
  saving?: boolean;
  /** When true, user must pick a band before confirming. */
  requireBand?: boolean;
  /** When true (typically with requireBand), user must pick a designation for the selected band. */
  requireDesignation?: boolean;
  department?: string;
  bandOptions?: Option[];
  bandsLoading?: boolean;
  bandFieldLabel?: string;
  bandHelperText?: string;
  dateHelperText?: string;
  onClose: () => void;
  onConfirm: (payload: UserTypeTransitionConfirmPayload) => void | Promise<void>;
};

const NO_OPTIONS: Option[] = [];
/** When there is only one choice, it is already made. */
const chosenOrOnly = (chosen: string, options: Option[]) => chosen || (options.length === 1 ? options[0].value : "");

function useDesignations(bandId: number, department: string, needed: boolean) {
  return useQuery({
    queryKey: ["directory", "transition-designations", bandId, department],
    enabled: needed && Boolean(department) && bandId > 0,
    queryFn: async () => parseDesignationList(await hrmsService.searchDesignations({ band_id: bandId, department })).map(({ name }) => ({ value: name, label: name })),
  });
}

function TransitionForm({
  fromType,
  toType,
  saving = false,
  requireBand = false,
  requireDesignation = false,
  department = "",
  bandOptions = NO_OPTIONS,
  bandsLoading = false,
  bandFieldLabel = "Band",
  bandHelperText,
  dateHelperText,
  onClose,
  onConfirm,
}: UserTypeTransitionDialogProps) {
  // The three answers. They start empty each time the dialog opens, because it is mounted anew.
  const [date, setDate] = useState(() => formatApiDate(new Date()));
  const [band, setBand] = useState("");
  const [designation, setDesignation] = useState("");

  const bandId = requireBand ? chosenOrOnly(band, bandOptions) : "";
  const dept = department.trim();
  const query = useDesignations(Number(bandId) || 0, dept, requireDesignation);
  const designations = query.data ?? NO_OPTIONS;
  const role = requireDesignation ? chosenOrOnly(designation, designations) : "";

  const designationHint = () => {
    if (!bandId) return COPY.bandFirst;
    if (!dept) return COPY.noDepartment;
    if (query.isLoading) return COPY.loadingDesignations;
    return designations.length ? COPY.selectDesignation : COPY.noDesignations;
  };
  const isFullTime = toType.toUpperCase().replace(/[\s_-]+/g, "") === "FULLTIME";
  const ready = Boolean(parseApiDate(date)) && (!requireBand || Boolean(bandId)) && (!requireDesignation || Boolean(role)) && !bandsLoading;

  return (
    <WtFormDialog
      open
      title={COPY.title}
      description={COPY.change(formatUserTypeLabel(fromType), formatUserTypeLabel(toType))}
      onClose={onClose}
      onSubmit={() => void onConfirm({ transitionDate: date, ...(bandId ? { bandId: Number(bandId) } : {}), ...(role ? { role } : {}) })}
      submitLabel={COPY.submit}
      submitDisabled={!ready}
      loading={saving}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {bandHelperText ? <p className="text-sm text-wt-text-muted">{bandHelperText}</p> : null}
        {requireBand ? (
          <DropdownSelectField
            label={bandFieldLabel}
            required
            value={bandId}
            onChange={(value) => {
              setBand(value);
              setDesignation("");
            }}
            options={bandOptions}
            placeholder={bandsLoading ? COPY.loadingBands : COPY.selectBand}
            disabled={saving || bandsLoading}
            loading={bandsLoading}
          />
        ) : null}
        {requireDesignation ? (
          <DropdownSelectField label={COPY.designation} required value={role} onChange={setDesignation} options={designations} placeholder={designationHint()} disabled={saving || !designations.length} loading={query.isLoading} />
        ) : null}
        {requireDesignation && query.isError ? (
          <p role="alert" className="flex items-center gap-2 text-sm text-wt-danger">
            {COPY.designationsFailed}
            <Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>{COPY.retry}</Button>
          </p>
        ) : null}
        <div className="space-y-1">
          <ApiDateField label={COPY.date} required value={date} onChange={setDate} disabled={saving} />
          <p className="text-xs text-wt-text-muted">{dateHelperText ?? (isFullTime ? COPY.fullTimeDate : COPY.otherDate)}</p>
        </div>
      </div>
    </WtFormDialog>
  );
}

/** Asks what WebTrak needs to know before someone changes to another user type. */
export function UserTypeTransitionDialog(props: UserTypeTransitionDialogProps) {
  return props.open ? <TransitionForm key={`${props.fromType}-${props.toType}`} {...props} /> : null;
}
