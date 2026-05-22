export { AuthService } from "./authService";
export { maskCustomerId, redactAuditEvent, redactIpAddress } from "./pii";
export { isValidIpAddress, validateAuthRequest } from "./validation";
export type {
  AuditEvent,
  AuditLogger,
  AuthProvider,
  AuthProviderResult,
  AuthRequest,
  AuthResponse
} from "./types";
