export function expiryLabel(expiresAt?: string | null): string {
  if (!expiresAt) return 'Good for 30+ days';
  const days = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000);
  if (days <= 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  if (days <= 2) return `Expires in ${days} days`;
  if (days <= 30) return `Expires in ${days} days`;
  return 'Good for 30+ days';
}

export function isExpiringSoon(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const days = (new Date(expiresAt).getTime() - Date.now()) / 86400000;
  return days <= 2;
}

export function formatINR(n: number): string {
  return `₹${n}`;
}

export function cn(...parts: (string | false | undefined | null)[]): string {
  return parts.filter(Boolean).join(' ');
}
