// Strict in-memory storage for temporary staff session tokens (never localStorage or sessionStorage)
let inMemoryTempStaffToken: string | null = null;

export function getTempStaffToken(): string | null {
  return inMemoryTempStaffToken;
}

export function setTempStaffToken(token: string | null): void {
  inMemoryTempStaffToken = token && token.trim() ? token.trim() : null;
}

export function clearTempStaffToken(): void {
  inMemoryTempStaffToken = null;
}
