import { describe, expect, it, vi } from "vitest";
import { AuthService } from "../src/authService";
import type { AuditLogger, AuthProvider, AuthRequest } from "../src/types";

const validRequest: AuthRequest = {
  customerId: "CUST-12345678",
  channel: "web",
  deviceId: "trusted-browser-1",
  ipAddress: "10.20.30.40",
  sessionId: "session-abc"
};

describe("AuthService", () => {
  it("authenticates an allowed customer and writes a redacted audit event", async () => {
    const authProvider: AuthProvider = {
      evaluate: vi.fn().mockResolvedValue({ decision: "ALLOW" })
    };
    const auditLogger: AuditLogger = {
      write: vi.fn().mockResolvedValue({ auditId: "audit-001" })
    };
    const service = new AuthService(authProvider, auditLogger);

    const response = await service.authenticate(validRequest);

    expect(response).toEqual({
      status: "authenticated",
      auditId: "audit-001"
    });
    expect(auditLogger.write).toHaveBeenCalledWith({
      eventType: "AUTH_SUCCESS",
      customerId: "*********5678",
      channel: "web",
      deviceId: "REDACTED",
      ipAddress: "10.20.x.x",
      sessionId: "REDACTED"
    });
  });

  it("denies invalid requests without calling the auth provider", async () => {
    const authProvider: AuthProvider = {
      evaluate: vi.fn()
    };
    const auditLogger: AuditLogger = {
      write: vi.fn().mockResolvedValue({ auditId: "audit-invalid" })
    };
    const service = new AuthService(authProvider, auditLogger);

    const response = await service.authenticate({
      ...validRequest,
      customerId: "customer-123",
      deviceId: "",
      ipAddress: "999.20.30.40",
      mfaToken: "abc123"
    });

    expect(response).toEqual({
      status: "denied",
      auditId: "audit-invalid",
      reason: "INVALID_REQUEST"
    });
    expect(authProvider.evaluate).not.toHaveBeenCalled();
    expect(auditLogger.write).toHaveBeenCalledWith({
      eventType: "AUTH_DENIED",
      customerId: "********-123",
      channel: "web",
      deviceId: "REDACTED",
      ipAddress: "999.20.x.x",
      sessionId: "REDACTED",
      reason:
        "customerId must match CUST-########; deviceId is required; ipAddress must be a valid IPv4 address; mfaToken must be 6 digits"
    });
  });

  it("returns MFA required when the auth provider asks for a challenge", async () => {
    const authProvider: AuthProvider = {
      evaluate: vi.fn().mockResolvedValue({ decision: "CHALLENGE", reasonCode: "MFA_REQUIRED" })
    };
    const auditLogger: AuditLogger = {
      write: vi.fn().mockResolvedValue({ auditId: "audit-challenge" })
    };
    const service = new AuthService(authProvider, auditLogger);

    const response = await service.authenticate(validRequest);

    expect(response).toEqual({
      status: "mfa_required",
      auditId: "audit-challenge",
      reason: "MFA_REQUIRED"
    });
    expect(auditLogger.write).toHaveBeenCalledWith({
      eventType: "AUTH_CHALLENGE",
      customerId: "*********5678",
      channel: "web",
      deviceId: "REDACTED",
      ipAddress: "10.20.x.x",
      sessionId: "REDACTED",
      reason: "MFA_REQUIRED"
    });
  });

  it("denies requests rejected by the auth provider", async () => {
    const authProvider: AuthProvider = {
      evaluate: vi.fn().mockResolvedValue({ decision: "DENY", reasonCode: "DEVICE_RISK" })
    };
    const auditLogger: AuditLogger = {
      write: vi.fn().mockResolvedValue({ auditId: "audit-deny" })
    };
    const service = new AuthService(authProvider, auditLogger);

    const response = await service.authenticate(validRequest);

    expect(response).toEqual({
      status: "denied",
      auditId: "audit-deny",
      reason: "DEVICE_RISK"
    });
    expect(auditLogger.write).toHaveBeenCalledWith({
      eventType: "AUTH_DENIED",
      customerId: "*********5678",
      channel: "web",
      deviceId: "REDACTED",
      ipAddress: "10.20.x.x",
      sessionId: "REDACTED",
      reason: "DEVICE_RISK"
    });
  });

  it("denies requests and writes an error audit event when the auth provider is unavailable", async () => {
    const authProvider: AuthProvider = {
      evaluate: vi.fn().mockRejectedValue(new Error("timeout"))
    };
    const auditLogger: AuditLogger = {
      write: vi.fn().mockResolvedValue({ auditId: "audit-error" })
    };
    const service = new AuthService(authProvider, auditLogger);

    const response = await service.authenticate(validRequest);

    expect(response).toEqual({
      status: "denied",
      auditId: "audit-error",
      reason: "AUTH_PROVIDER_UNAVAILABLE"
    });
    expect(auditLogger.write).toHaveBeenCalledWith({
      eventType: "AUTH_ERROR",
      customerId: "*********5678",
      channel: "web",
      deviceId: "REDACTED",
      ipAddress: "10.20.x.x",
      sessionId: "REDACTED",
      reason: "AUTH_PROVIDER_UNAVAILABLE"
    });
  });
});
