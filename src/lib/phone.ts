export function normalizePhone(phone: string | undefined | null): string {
  if (!phone) return '';
  // Remove non-digit characters
  const digits = phone.replace(/\D/g, '');
  // For Mexican numbers, keep the last 10 digits (ignore country code)
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}
