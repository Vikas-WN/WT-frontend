"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useId } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { FieldLabel, InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { ASSET_COPY, ASSET_HANDOVER_COPY as COPY } from "@/constants/assets";
import { useAssignAsset } from "@/hooks/assets/useAssetHandover";
import type { AssetItem } from "@/types/asset";
import { assetModel } from "@/utils/assetStatus";

export function AssignAssetDialog({ asset, onClose, onDone }: { asset: AssetItem; onClose: () => void; onDone: () => void }) {
  const form = useAssignAsset(asset, onDone);
  const searchId = useId();
  return (
    <WtFormDialog
      open
      maxWidthClass="max-w-lg"
      title={ASSET_COPY.assignTag(asset.asset_tag)}
      description={assetModel(asset) || asset.category}
      submitLabel={ASSET_COPY.assign}
      submittingLabel={COPY.assigning}
      loading={form.saving}
      onClose={() => { if (!form.saving) onClose(); }}
      onSubmit={() => void form.submit()}
    >
      <div className="space-y-4">
        <div>
          <FieldLabel label={COPY.employee} required htmlFor={form.person ? undefined : searchId} className="mb-1.5" />
          {form.person ? (
            <div className="flex items-center justify-between gap-3 border-y border-wt-border py-2 text-sm">
              <WithFace name={form.person.name} who={personKey({ email: form.person.email })}><span className="block truncate font-medium text-wt-text">{form.person.name}</span>
                <span className="block truncate text-xs text-wt-text-muted">{form.person.email}</span></WithFace>
              <Button variant="ghost" size="sm" onClick={() => form.setPerson(null)}>{COPY.change}</Button>
            </div>
          ) : (
            <>
              <SearchInput id={searchId} value={form.search} onChange={form.setSearch} placeholder={COPY.search} aria-label={COPY.search} />
              {form.results.length > 0 ? (
                <ul aria-label={COPY.results} className="mt-2 max-h-52 divide-y divide-wt-border overflow-y-auto border-y border-wt-border">
                  {form.results.map((person) => (
                    <li key={person.emp_id}>
                      <button type="button" onClick={() => form.setPerson(person)} className="block w-full px-2 py-1.5 text-left text-sm hover:bg-wt-surface-2">
                        <WithFace name={person.name} who={personKey({ email: person.email })} card={false}><span className="block truncate text-wt-text">{person.name}</span>
                        <span className="block truncate text-xs text-wt-text-muted">{[person.email, person.department].filter(Boolean).join(" · ")}</span></WithFace>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>
        <InputField label={COPY.condition} value={form.condition} onChange={form.setCondition} placeholder={COPY.conditionExample} />
        <TextAreaField label={COPY.notes} value={form.notes} onChange={form.setNotes} rows={2} />
        {form.error ? <p className="text-sm text-wt-danger" role="alert">{form.error}</p> : null}
      </div>
    </WtFormDialog>
  );
}
