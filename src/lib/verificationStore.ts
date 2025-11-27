export const verificationCodes: Record<string, { code: string; expires: number }> = {};
export const verifiedPhones: Set<string> = new Set();
