import "server-only";
import { getSql } from "@/lib/db/client";

interface PreorderSettings {
  enabled: boolean;
  cutoff: Date | null;
  pickup: string;
}

export function isPreorderOpen(settings: PreorderSettings): boolean {
  return Boolean(
    settings.enabled && settings.pickup && settings.cutoff &&
    settings.cutoff.getTime() > Date.now(),
  );
}

export function formatTokyoCutoff(cutoff: Date | null): string {
  return cutoff
    ? new Date(cutoff.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 16)
    : "";
}

export function parseTokyoCutoff(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const cutoff = new Date(value + ":00+09:00");
  return Number.isFinite(cutoff.getTime()) && formatTokyoCutoff(cutoff) === value
    ? cutoff
    : null;
}

export async function getPreorderSettings(): Promise<PreorderSettings> {
  const sql = getSql();
  const [settings] = await sql<PreorderSettings[]>`
    select enabled, cutoff, pickup from public.preorder_settings
    where singleton = true
  `;
  if (settings) return settings;

  const rawCutoff = process.env.PREORDER_CUTOFF?.trim() ?? "";
  const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/.test(rawCutoff)
    ? Date.parse(rawCutoff)
    : NaN;
  const pickup = process.env.PREORDER_PICKUP?.trim() ?? "";
  return {
    cutoff: Number.isFinite(timestamp) ? new Date(timestamp) : null,
    enabled: Boolean(pickup && timestamp > Date.now()),
    pickup,
  };
}

export async function savePreorderSettings(settings: PreorderSettings): Promise<void> {
  const sql = getSql();
  await sql`
    insert into public.preorder_settings (singleton, enabled, cutoff, pickup)
    values (true, ${settings.enabled}, ${settings.cutoff}, ${settings.pickup})
    on conflict (singleton) do update set
      enabled = excluded.enabled,
      cutoff = excluded.cutoff,
      pickup = excluded.pickup
  `;
}
