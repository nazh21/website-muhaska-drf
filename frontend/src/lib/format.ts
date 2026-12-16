const WIB_LOCALE = "id-ID";
const WIB_TZ = "Asia/Jakarta";

export function formatTanggalIndonesia(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(WIB_LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: WIB_TZ,
  }).format(date);
}

export function formatTanggalJamWib(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const formatted = new Intl.DateTimeFormat(WIB_LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: WIB_TZ,
  }).format(date);
  return `${formatted} WIB`;
}

export function getInitials(fullName: string): string {
  const cleaned = fullName
    .replace(/^(Hj\.|H\.|Drs\.|Dr\.|Prof\.|Ust\.|Ustadz)\s+/gi, "")
    .replace(/,.*$/, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
