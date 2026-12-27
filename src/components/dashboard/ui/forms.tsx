"use client";

import { RequiredMark } from "@/components/ui/required-mark";
import { ImageCropDialog } from "@/components/dashboard/ui/ImageCropDialog";
import { Button } from "@/components/ui/button";
import { Children, isValidElement, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { CalendarIcon } from "lucide-react";
import {
  SearchableSelectCombobox,
  type SearchableSelectOption,
} from "@/components/dashboard/ui/SearchableSelectCombobox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel as ShadcnFieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { LimitedTextarea } from "@/components/dashboard/ui/LimitedTextarea";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { FORM_FIELD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { formatUILabel } from "@/utils/titleCase";
import { formatUiStatusLabel } from "@/utils/statusLabel";
import { validateUploadedFile } from "@/utils/fileValidation";
import {
  API_DATE_PLACEHOLDER,
  apiDateFieldError,
  apiDateFieldValue,
  apiDateToInputValue,
  finalizeApiDateInput,
  inputValueToApiDate,
  maskApiDateInput,
} from "@/utils/apiDate";

export { SearchableSelectCombobox, type SearchableSelectOption };

export function FieldLabel({
  label,
  required,
  htmlFor,
  className,
}: {
  label: string;
  required?: boolean;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <ShadcnFieldLabel htmlFor={htmlFor} className={className}>
      {formatUILabel(label)}
      {required ? (
        <RequiredMark />
      ) : null}
    </ShadcnFieldLabel>
  );
}

export function ApiDateField({
  label,
  value,
  onChange,
  required = false,
  disabled = false,
  min,
  max,
  className,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
  className?: string;
  error?: string | null;
}) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const pickerRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);
  const fieldError = error ?? (touched ? apiDateFieldError(value, { required, fieldLabel: label }) : null);
  const invalid = Boolean(fieldError);

  function openPicker() {
    if (disabled) return;
    try {
      pickerRef.current?.showPicker?.();
    } catch {
      pickerRef.current?.focus();
    }
  }

  return (
    <Field className={cn(FORM_FIELD_CLASS, className)} data-invalid={invalid || undefined}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      <InputGroup className="h-11">
        <InputGroupInput
          id={fieldId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="api-date-field"
          value={apiDateFieldValue(value)}
          placeholder={API_DATE_PLACEHOLDER}
          disabled={disabled}
          required={required}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          pattern="\d{2}/\d{2}/\d{4}"
          title={`Use ${API_DATE_PLACEHOLDER}`}
          onChange={(e) => onChange(maskApiDateInput(e.target.value))}
          onBlur={(e) => {
            setTouched(true);
            onChange(finalizeApiDateInput(e.target.value));
          }}
        />
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          value={apiDateToInputValue(value)}
          min={min ? apiDateToInputValue(min) : undefined}
          max={max ? apiDateToInputValue(max) : undefined}
          disabled={disabled}
          onChange={(e) => onChange(inputValueToApiDate(e.target.value))}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={`Open calendar for ${label}`}
            onClick={(e) => {
              e.preventDefault();
              openPicker();
            }}
          >
            <CalendarIcon className="size-4" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {fieldError ? <FieldError id={errorId}>{fieldError}</FieldError> : null}
    </Field>
  );
}

export function ReadonlyDateField({ value, className }: { value: string; className?: string }) {
  return (
    <InputGroup className={cn("h-11 opacity-80", className)}>
      <InputGroupInput
        type="text"
        className="api-date-field"
        value={apiDateFieldValue(value)}
        placeholder={API_DATE_PLACEHOLDER}
        disabled
        readOnly
        aria-readonly
      />
      <InputGroupAddon align="inline-end">
        <CalendarIcon className="size-4 text-muted-foreground" aria-hidden />
      </InputGroupAddon>
    </InputGroup>
  );
}

export function InputField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  disabled = false,
  description,
  error,
  inputMode,
  pattern,
  autoComplete,
  list,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  description?: string;
  error?: string | null;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string;
  autoComplete?: string;
  /** Wires to a sibling <datalist id="..."> for free-text-with-suggestions fields. */
  list?: string;
}) {
  const fieldId = useId();
  const descriptionId = description ? `${fieldId}-description` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  if (type === "date") {
    return (
      <ApiDateField
        label={label}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
      />
    );
  }

  return (
    <Field className={FORM_FIELD_CLASS}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      <Input
        id={fieldId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        required={required}
        aria-required={required || undefined}
        disabled={disabled}
        inputMode={inputMode}
        pattern={pattern}
        autoComplete={autoComplete}
        list={list}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId ?? descriptionId}
      />
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      {description ? (
        <FieldDescription id={descriptionId} className="!mt-1 text-wt-text-muted">
          {description}
        </FieldDescription>
      ) : null}
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  required = false,
  placeholder,
  rows = 4,
  className,
  textareaClassName,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  rows?: number;
  className?: string;
  textareaClassName?: string;
  /** When set, the box shows a character counter and warns as the limit nears. */
  maxLength?: number;
}) {
  const fieldId = useId();

  return (
    <Field className={cn(FORM_FIELD_CLASS, className)}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      {maxLength ? (
        <LimitedTextarea id={fieldId} value={value} onChange={onChange} max={maxLength} placeholder={placeholder} rows={rows} className={cn("min-h-[100px] break-words whitespace-pre-wrap", textareaClassName)} />
      ) : (
      <Textarea
        id={fieldId}
        className={cn("min-h-[100px] resize-y break-words whitespace-pre-wrap", textareaClassName)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        aria-required={required || undefined}
        rows={rows}
      />
      )}
    </Field>
  );
}

export type SelectFieldOption = string | { value: string; label: string; title?: string };

function normalizeSelectOptions(options: SelectFieldOption[]): SearchableSelectOption[] {
  return options.map((opt) => {
    if (typeof opt !== "string") {
      return {
        value: opt.value,
        label: opt.label,
        ...(opt.title ? { title: opt.title } : {}),
      };
    }
    // String enums (PENDING, IN_PROGRESS, …) get human labels; plain text stays readable.
    const looksLikeCode = /^[A-Z][A-Z0-9_]*$/.test(opt) || opt.includes("_");
    return {
      value: opt,
      label: looksLikeCode ? formatUiStatusLabel(opt) : opt,
    };
  });
}

function optionsFromSelectChildren(children: ReactNode): SearchableSelectOption[] {
  const out: SearchableSelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string; children?: ReactNode }>;
    if (el.type !== "option") return;
    const val = String(el.props.value ?? "");
    const raw = el.props.children;
    const label =
      typeof raw === "string"
        ? raw
        : Array.isArray(raw)
          ? raw.map((part) => String(part ?? "")).join("")
          : String(raw ?? val);
    out.push({ value: val, label: label.trim() || val });
  });
  return out;
}

function withPlaceholderOption(
  items: SearchableSelectOption[],
  placeholder?: string,
  required?: boolean
): SearchableSelectOption[] {
  if (!placeholder) return items;
  if (items.some((opt) => opt.value === "")) return items;
  return [{ value: "", label: placeholder }, ...items];
}

/** Searchable selection-only dropdown with a visible chevron. */
export function DropdownSelectField({
  label,
  value,
  options,
  onChange,
  required = false,
  placeholder = "Select",
  disabled = false,
  loading = false,
  loadingLabel = "Loading…",
  className,
  contentClassName,
  error,
}: {
  label: string;
  value: string;
  options: SelectFieldOption[];
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  className?: string;
  /** Widen/style the dropdown popup independently of the trigger width. */
  contentClassName?: string;
  error?: string | null;
}) {
  const fieldId = useId();
  const items = withPlaceholderOption(normalizeSelectOptions(options), placeholder, required);
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <Field className={cn(FORM_FIELD_CLASS, className)} data-invalid={error ? true : undefined}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      <SearchableSelectCombobox
        id={fieldId}
        value={value}
        onChange={onChange}
        options={items}
        placeholder={loading ? loadingLabel : placeholder}
        disabled={disabled || loading}
        loading={loading}
        loadingLabel={loadingLabel}
        required={required}
        aria-label={label}
        showChevron
        contentClassName={contentClassName}
      />
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </Field>
  );
}

export function AdaptiveSelectField({
  label,
  value,
  options,
  onChange,
  required = false,
  placeholder,
  disabled = false,
  loading = false,
  loadingLabel = "Loading…",
  className,
  searchPlaceholder = "Search…",
  clearSelectionOnEmptyInput = true,
  contentClassName,
  inputClassName,
  align = "start",
  error,
}: {
  label: string;
  value: string;
  options: SelectFieldOption[];
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  className?: string;
  searchPlaceholder?: string;
  /** When false, Backspace/Delete/clear only resets the filter — selection stays. */
  clearSelectionOnEmptyInput?: boolean;
  /** Widen/style the dropdown popup independently of the trigger's own width. */
  contentClassName?: string;
  /**
   * Styles the trigger's outer wrapper (not the inner <input>, which keeps its own
   * px-3.5 from FORM_CONTROL_CLASS). Use a `[&>input]:pl-*`/`[&>input]:pr-*` selector
   * to adjust the actual text inset.
   */
  inputClassName?: string;
  /** Prefer "end" for right-edge fields so the menu stays on-screen. */
  align?: "start" | "center" | "end";
  error?: string | null;
}) {
  const fieldId = useId();
  const items = withPlaceholderOption(normalizeSelectOptions(options), placeholder, required);
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <Field className={cn(FORM_FIELD_CLASS, className)} data-invalid={error ? true : undefined}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      <SearchableSelectCombobox
        id={fieldId}
        value={value}
        onChange={onChange}
        options={items}
        placeholder={loading ? loadingLabel : searchPlaceholder}
        required={required}
        disabled={disabled || loading}
        loading={loading}
        loadingLabel={loadingLabel}
        aria-label={label}
        showChevron
        clearSelectionOnEmptyInput={clearSelectionOnEmptyInput}
        contentClassName={contentClassName}
        inputClassName={inputClassName}
        align={align}
      />
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </Field>
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  required = false,
  placeholder,
  disabled = false,
  loading = false,
  loadingLabel = "Loading…",
  className,
  contentClassName,
  clearSelectionOnEmptyInput = true,
  align = "start",
  error,
}: {
  label: string;
  value: string;
  options: SelectFieldOption[];
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  className?: string;
  /** Widen/style the dropdown popup independently of the trigger's own width. */
  contentClassName?: string;
  clearSelectionOnEmptyInput?: boolean;
  /** Prefer "end" for right-edge fields so the menu stays on-screen. */
  align?: "start" | "center" | "end";
  error?: string | null;
}) {
  return (
    <AdaptiveSelectField
      label={label}
      value={value}
      options={options}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
      disabled={disabled}
      loading={loading}
      loadingLabel={loadingLabel}
      className={className}
      contentClassName={contentClassName}
      clearSelectionOnEmptyInput={clearSelectionOnEmptyInput}
      searchPlaceholder={placeholder ?? "Search…"}
      align={align}
      error={error}
    />
  );
}

export function NativeSelectField({
  label,
  value,
  onChange,
  required = false,
  placeholder,
  disabled,
  className,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const fieldId = useId();
  const items = withPlaceholderOption(optionsFromSelectChildren(children), placeholder, required);
  return (
    <Field className={cn(FORM_FIELD_CLASS, className)}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      <SearchableSelectCombobox
        id={fieldId}
        value={value}
        onChange={onChange}
        options={items}
        placeholder={placeholder ?? "Search…"}
        required={required}
        disabled={disabled}
        aria-label={label}
      />
    </Field>
  );
}

export function DatePickerField({
  label,
  value,
  onChange,
  disabled = false,
  min,
  max,
  className,
  required = false,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  min?: string;
  max?: string;
  className?: string;
  required?: boolean;
  error?: string | null;
}) {
  return (
    <ApiDateField
      label={label}
      value={value}
      onChange={onChange}
      disabled={disabled}
      min={min}
      max={max}
      className={className}
      required={required}
      error={error}
    />
  );
}

export function FileField({
  label,
  onPick,
  onPickFiles,
  accept,
  multiple,
  required = false,
  showDeleteButton = false,
  currentFileName,
  currentPreviewSrc,
  onDelete,
  maxSizeBytes,
  cropToSquare = false,
}: {
  label: string;
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  onPick?: (file: File | null) => void;
  onPickFiles?: (files: File[]) => void;
  showDeleteButton?: boolean;
  currentFileName?: string;
  /** Thumbnail of the already-stored file, so the field does not read as empty. */
  currentPreviewSrc?: string;
  onDelete?: () => void;
  /** Override the default 10MB cap (ID docs, payslips, resumes — not video). */
  maxSizeBytes?: number;
  /** For profile photos: let the person drag and zoom to choose the square to keep before it is used. */
  cropToSquare?: boolean;
}) {
  const fieldId = useId();
  // UI state: the picked photo (as an object URL) while its crop dialog is open.
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const isMulti = Boolean(multiple);
  const hasFile = Boolean(currentFileName);
  // Track the src that failed to load so a new src automatically clears the state
  // (no effect needed).
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const previewFailed = failedSrc != null && failedSrc === currentPreviewSrc;
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const errorId = `${fieldId}-file-error`;

  return (
    <Field className={FORM_FIELD_CLASS} data-invalid={fileError ? true : undefined}>
      <FieldLabel label={label} required={required} htmlFor={fieldId} />
      <div className="flex items-center gap-2">
        {currentPreviewSrc && !previewFailed ? (
          // The native file input always reads "No file chosen", which makes a saved file
          // look lost. The thumbnail shows what is currently on record.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentPreviewSrc}
            alt={currentFileName ? `Current ${label}: ${currentFileName}` : `Current ${label}`}
            onError={() => setFailedSrc(currentPreviewSrc ?? null)}
            className="border-wt-border size-10 shrink-0 rounded-full border object-cover"
          />
        ) : currentPreviewSrc && previewFailed ? (
          // The stored file could not be loaded (missing on the server / expired
          // link). Show a neutral placeholder instead of a broken-image icon; the
          // "Current: …" note below still tells the user a file is on record.
          <span
            aria-hidden
            className="border-wt-border bg-wt-surface-2 text-wt-text-muted flex size-10 shrink-0 items-center justify-center rounded-full border text-xs"
          >
            IMG
          </span>
        ) : null}
        <Input
          id={fieldId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={isMulti}
          required={required}
          aria-invalid={fileError ? true : undefined}
          aria-describedby={fileError ? errorId : undefined}
          className="cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2.5 file:py-1 file:text-sm file:font-medium"
          onChange={(e) => {
            const picked = e.target.files?.length ? Array.from(e.target.files) : [];
            // The `accept` attribute only filters the OS picker's own dialog — it
            // never blocks a file chosen via drag-and-drop or "All Files", so an
            // arbitrary file (an .exe picked for a document upload, confirmed
            // live) reached the backend unvalidated and however it failed there
            // surfaced as a generic "Unable to reach the server". Validate here
            // instead of trusting the browser to have already done it.
            for (const file of picked) {
              const message = validateUploadedFile(file, { accept, maxSizeBytes, label });
              if (message) {
                setFileError(message);
                if (inputRef.current) inputRef.current.value = "";
                if (isMulti) onPickFiles?.([]);
                else onPick?.(null);
                return;
              }
            }
            setFileError(null);
            if (cropToSquare && !isMulti && picked[0]?.type.startsWith("image/")) {
              setCropSrc(URL.createObjectURL(picked[0]));
              return;
            }
            if (isMulti) onPickFiles?.(picked);
            else onPick?.(picked[0] ?? null);
          }}
        />
        {cropSrc ? (
          <ImageCropDialog
            imageSrc={cropSrc}
            onCancel={() => {
              URL.revokeObjectURL(cropSrc);
              setCropSrc(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            onConfirm={(cropped) => {
              URL.revokeObjectURL(cropSrc);
              setCropSrc(null);
              if (inputRef.current) inputRef.current.value = "";
              onPick?.(cropped);
            }}
          />
        ) : null}
        {showDeleteButton && hasFile && onDelete ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onDelete}
            className="shrink-0 px-3 py-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
            title="Delete current file"
          >
            Remove
          </Button>
        ) : null}
      </div>
      {fileError ? (
        <FieldError id={errorId}>{fileError}</FieldError>
      ) : currentFileName ? (
        <p className="text-xs text-wt-text-muted mt-1">
          Current: {currentFileName} — kept unless you choose a new file.
        </p>
      ) : null}
    </Field>
  );
}

export function UploadTile({
  label,
  file,
  onPick,
  onUpload,
  loading,
}: {
  label: string;
  file: File | null;
  onPick: (file: File | null) => void;
  onUpload: () => void | Promise<void>;
  loading: boolean;
}) {
  return (
    <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3">
      <p className="text-sm font-medium">{label}</p>
      <Input
        className="h-10 cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2.5 file:py-1 file:text-sm file:font-medium"
        type="file"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />
      <p className="truncate text-xs text-muted-foreground">{file ? file.name : "No file selected"}</p>
      <Button variant="brand" size="sm" type="button" className="px-2.5 py-1.5 text-sm" onClick={onUpload} disabled={loading || !file}>
        Upload
      </Button>
    </div>
  );
}
