export function getPreorderSettings() {
  const cutoff = process.env.PREORDER_CUTOFF?.trim();
  const timestamp = cutoff && /(?:Z|[+-]\d{2}:\d{2})$/.test(cutoff)
    ? Date.parse(cutoff)
    : NaN;
  const pickup = process.env.PREORDER_PICKUP?.trim();

  return {
    cutoff: Number.isFinite(timestamp) ? new Date(timestamp) : null,
    isOpen: Boolean(pickup && timestamp > Date.now()),
    pickup,
  };
}
