export function formatIsoDate(value: string | null | undefined, fallback: string): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || fallback;
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}
