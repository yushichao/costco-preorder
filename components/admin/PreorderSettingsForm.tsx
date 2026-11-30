"use client";

import { useActionState, useState } from "react";
import { updatePreorderSettings } from "@/app/admin/preorder-actions";
import { Button } from "@/components/ui/Button";

export interface PreorderSettingsFields {
  enabled: boolean;
  cutoff: string;
  pickup: string;
}

export function PreorderSettingsForm({ initial }: { initial: PreorderSettingsFields }) {
  const [fields, setFields] = useState(initial);
  const [result, submit, pending] = useActionState(updatePreorderSettings, {
    status: "idle" as const,
    message: "",
  });
  const inputClass = "mt-2 block w-full rounded-md border border-stone-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-emerald-700";

  return (
    <form action={submit} className="max-w-xl space-y-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
      <h2 className="text-xl font-semibold">接单设置</h2>
      <fieldset disabled={pending} className="space-y-5">
        <label className="flex items-center gap-3 font-medium">
          <input name="enabled" type="checkbox" className="size-4 accent-emerald-800" checked={fields.enabled}
            onChange={(event) => setFields({ ...fields, enabled: event.currentTarget.checked })} />
          开放接单
        </label>
        <label className="block text-sm font-medium">
          截单时间（日本时间）
          <input name="cutoff" type="datetime-local" className={inputClass} value={fields.cutoff}
            onChange={(event) => setFields({ ...fields, cutoff: event.currentTarget.value })} />
        </label>
        <label className="block text-sm font-medium">
          取货安排
          <textarea name="pickup" rows={3} maxLength={500} placeholder="填写取货时间和地点" className={inputClass} value={fields.pickup}
            onChange={(event) => setFields({ ...fields, pickup: event.currentTarget.value })} />
        </label>
      </fieldset>
      <p className="text-sm text-stone-600">到达截单时间后自动停止接单。需要提前结束时，取消勾选并保存。</p>
      <Button type="submit" disabled={pending}>{pending ? "保存中…" : "保存接单设置"}</Button>
      {result.message && (
        <p role={result.status === "error" ? "alert" : "status"}
          className={result.status === "error" ? "text-sm text-red-700" : "text-sm text-emerald-800"}>
          {result.message}
        </p>
      )}
    </form>
  );
}
