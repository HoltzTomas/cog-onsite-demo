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

function createService(
  decision: "ALLOW" | "DENY" | "CHALLENGE" = "ALLOW",
  reasonCode?: string,
  shouldThrow = false
) {
  const authProvider: AuthProvider = {
    evaluate: shouldThrow
      ? vi.fn().mockRejectedValue(new Error("provider down"))
      : vi.fn().mockResolvedValue({ decision, reasonCode })
  };
  const auditLogger: AuditLogger = {
    write: vi.fn().mockResolvedValue({ auditId: "audit-001" })
  };
  return { authProvider, auditLogger, service: new AuthService(authProvider, auditLogger) };
}

describe("Audit Event Types", () => {
  it("AUTH_SUCCESS event contains correct fields", async () => {
    const { auditLogger, service } = createService("ALLOW");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.eventType).toBe("AUTH_SUCCESS");
    expect(event.customerId).toBeDefined();
    expect(event.channel).toBeDefined();
    expect(event.deviceId).toBeDefined();
    expect(event.ipAddress).toBeDefined();
  });

  it("AUTH_CHALLENGE event includes reason code", async () => {
    const { auditLogger, service } = createService("CHALLENGE", "NEW_DEVICE");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.eventType).toBe("AUTH_CHALLENGE");
    expect(event.reason).toBe("NEW_DEVICE");
  });

  it("AUTH_DENIED event includes reason from provider", async () => {
    const { auditLogger, service } = createService("DENY", "RISK_SCORE_HIGH");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.eventType).toBe("AUTH_DENIED");
    expect(event.reason).toBe("RISK_SCORE_HIGH");
  });

  it("AUTH_ERROR event includes AUTH_PROVIDER_UNAVAILABLE reason", async () => {
    const { auditLogger, service } = createService("ALLOW", undefined, true);

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.eventType).toBe("AUTH_ERROR");
    expect(event.reason).toBe("AUTH_PROVIDER_UNAVAILABLE");
  });
});

describe("Redaction Verification", () => {
  it("all audit events have customerId masked before write", async () => {
    const { auditLogger, service } = createService("ALLOW");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.customerId).not.toBe(validRequest.customerId);
    expect(event.customerId).toBe("*********5678");
  });

  it("all audit events have deviceId REDACTED before write", async () => {
    const { auditLogger, service } = createService("ALLOW");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.deviceId).toBe("REDACTED");
  });

  it("all audit events have ipAddress redacted before write", async () => {
    const { auditLogger, service } = createService("ALLOW");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.ipAddress).toBe("10.20.x.x");
  });

  it("all audit events have sessionId REDACTED when present", async () => {
    const { auditLogger, service } = createService("ALLOW");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.sessionId).toBe("REDACTED");
  });
});

describe("Integration", () => {
  it("audit logger receives redacted event, not original PII", async () => {
    const { auditLogger, service } = createService("ALLOW");

    await service.authenticate(validRequest);

    const event = vi.mocked(auditLogger.write).mock.calls[0][0];
    expect(event.customerId).not.toContain("CUST-");
    expect(event.deviceId).not.toBe("trusted-browser-1");
    expect(event.ipAddress).not.toBe("10.20.30.40");
    expect(event.sessionId).not.toBe("session-abc");
  });

  it("audit ID from logger is returned in response", async () => {
    const { service } = createService("ALLOW");

    const response = await service.authenticate(validRequest);

    expect(response.auditId).toBe("audit-001");
  });
});
