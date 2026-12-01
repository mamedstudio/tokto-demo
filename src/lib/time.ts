// Helpers de tempo — horário LOCAL (Brasília), sem deslocamento UTC

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Retorna timestamp no formato "YYYY-MM-DDTHH:MM:SS" no horário LOCAL do usuário.
 * Diferente de toISOString() que retorna UTC (3h atrás no Brasil).
 */
export function nowISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * Extrai "HH:MM:SS" de um timestamp ISO (funciona com ou sem sufixo Z).
 */
export function formatTime(iso: string): string {
  return iso.slice(11, 19);
}

/**
 * Extrai "dd/MM HH:MM" de um timestamp ISO (data + hora curta).
 */
export function formatDateTime(iso: string): string {
  const date = iso.slice(0, 10); // "2026-12-02"
  const time = iso.slice(11, 16); // "15:32"
  const [y, m, d] = date.split("-");
  return `${d}/${m} ${time}`;
}

/**
 * Extrai "dd/MM HH:MM:SS" (data + hora completa).
 */
export function formatDateTimeSeconds(iso: string): string {
  const date = iso.slice(0, 10);
  const time = iso.slice(11, 19);
  const [y, m, d] = date.split("-");
  return `${d}/${m} ${time}`;
}
