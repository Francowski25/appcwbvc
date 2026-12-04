/** Montos en céntimos enteros. HALF_UP para el IGV, igual que en la API. */
export function cents(value: string | number): bigint {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));
  if (!match) throw new RangeError('El importe debe tener hasta dos decimales.');
  return BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0'));
}

export function decimal(value: bigint): string {
  const magnitude = value < 0n ? -value : value;
  return (
    (value < 0n ? '-' : '') +
    String(magnitude / 100n) +
    '.' +
    String(magnitude % 100n).padStart(2, '0')
  );
}

export function tax(base: bigint): bigint {
  return (base * 18n + 50n) / 100n;
}
