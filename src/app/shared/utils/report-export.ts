export function downloadReport(
  name: string,
  columns: Record<string, string>,
  records: readonly Record<string, unknown>[],
) {
  const quote = (value: unknown) => {
    const text = String(value ?? '');
    const safe = /^[\s]*[=+@-]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  const rows = [
    Object.values(columns),
    ...records.map((r) => Object.keys(columns).map((key) => r[key])),
  ];
  const file = new Blob(['\uFEFF', rows.map((row) => row.map(quote).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
