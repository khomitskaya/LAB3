// Утиліти формування SQL БЕЗ параметризованих запитів (вимога ЛР3).
// Значення вставляються в текст запиту напряму, тому екранування ОБОВ'ЯЗКОВЕ:
// інакше апострофи в даних (укр. текст) ламають запит, і відкривається SQL-ін'єкція.

// Екранування рядка для SQLite: подвоюємо одинарні лапки й обгортаємо в них.
export function quote(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

// Перетворює довільне значення на безпечний SQL-літерал.
export function lit(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('Non-finite number in SQL literal');
    return String(value);
  }
  if (typeof value === 'boolean') return value ? '1' : '0';
  return quote(value);
}
