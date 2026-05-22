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

function createMocks(
  decision: "ALLOW" | "DENY" | "CHALLENGE" = "ALLOW",
  reasonCode?: string
) {
  const authProvider: AuthProvider = {
    evaluate: vi.fn().mockResolvedValue({ decision, reasonCode })
  };
  const auditLogger: AuditLogger = {
    write: vi.fn().mockResolvedValue({ auditId: "audit-001" })
  };
  return { authProvider, auditLogger };
}

describe("AuthService", () => {
  it("authenticates an allowed customer and writes a redacted audit event", async () => {
    const { authProvider, auditLogger } = createMocks("ALLOW");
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

  describe("Invalid Input Validation", () => {
    it("rejects invalid customerId format (wrong prefix)", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, customerId: "USER-12345678" };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
      expect(authProvider.evaluate).not.toHaveBeenCalled();
    });

    it("rejects customerId with wrong length (too short)", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, customerId: "CUST-1234" };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
      expect(authProvider.evaluate).not.toHaveBeenCalled();
    });

    it("rejects customerId with no numbers", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, customerId: "CUST-abcdefgh" };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
    });

    it("rejects empty deviceId (whitespace only)", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, deviceId: "   " };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
    });

    it("rejects malformed IPv4 address", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, ipAddress: "999.0.0.1" };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
    });

    it("rejects invalid mfaToken format (non-6-digit)", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, mfaToken: "12AB" };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
    });

    it("reports multiple validation errors simultaneously", async () => {
      const { authProvider, auditLogger } = createMocks();
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = {
        customerId: "BAD",
        channel: "web",
        deviceId: "",
        ipAddress: "not-an-ip",
        mfaToken: "abc"
      };

      const response = await service.authenticate(request);

      expect(response.status).toBe("denied");
      expect(response.reason).toBe("INVALID_REQUEST");
      const writeCall = vi.mocked(auditLogger.write).mock.calls[0][0];
      expect(writeCall.reason).toContain("customerId");
      expect(writeCall.reason).toContain("deviceId");
      expect(writeCall.reason).toContain("ipAddress");
      expect(writeCall.reason).toContain("mfaToken");
    });
  });

  describe("Auth Provider Decision Paths", () => {
    it("returns mfa_required with reason on CHALLENGE decision", async () => {
      const { authProvider, auditLogger } = createMocks("CHALLENGE", "STEP_UP_REQUIRED");
      const service = new AuthService(authProvider, auditLogger);

      const response = await service.authenticate(validRequest);

      expect(response).toEqual({
        status: "mfa_required",
        auditId: "audit-001",
        reason: "STEP_UP_REQUIRED"
      });
      expect(auditLogger.write).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: "AUTH_CHALLENGE", reason: "STEP_UP_REQUIRED" })
      );
    });

    it("returns denied with reason code on DENY decision", async () => {
      const { authProvider, auditLogger } = createMocks("DENY", "RISK_SCORE_HIGH");
      const service = new AuthService(authProvider, auditLogger);

      const response = await service.authenticate(validRequest);

      expect(response).toEqual({
        status: "denied",
        auditId: "audit-001",
        reason: "RISK_SCORE_HIGH"
      });
      expect(auditLogger.write).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: "AUTH_DENIED", reason: "RISK_SCORE_HIGH" })
      );
    });

    it("writes AUTH_CHALLENGE audit event for CHALLENGE decisions", async () => {
      const { authProvider, auditLogger } = createMocks("CHALLENGE", "NEW_DEVICE");
      const service = new AuthService(authProvider, auditLogger);

      await service.authenticate(validRequest);

      const writtenEvent = vi.mocked(auditLogger.write).mock.calls[0][0];
      expect(writtenEvent.eventType).toBe("AUTH_CHALLENGE");
    });
  });

  describe("Error Handling", () => {
    it("returns denied with AUTH_PROVIDER_UNAVAILABLE when provider throws", async () => {
      const authProvider: AuthProvider = {
        evaluate: vi.fn().mockRejectedValue(new Error("Connection timeout"))
      };
      const auditLogger: AuditLogger = {
        write: vi.fn().mockResolvedValue({ auditId: "audit-err-001" })
      };
      const service = new AuthService(authProvider, auditLogger);

      const response = await service.authenticate(validRequest);

      expect(response).toEqual({
        status: "denied",
        auditId: "audit-err-001",
        reason: "AUTH_PROVIDER_UNAVAILABLE"
      });
      expect(auditLogger.write).toHaveBeenCalledWith(
        expect.objectContaining({ eventType: "AUTH_ERROR", reason: "AUTH_PROVIDER_UNAVAILABLE" })
      );
    });
  });

  describe("Edge Cases", () => {
    it("does not include sessionId in audit when request lacks sessionId", async () => {
      const { authProvider, auditLogger } = createMocks("ALLOW");
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = {
        customerId: validRequest.customerId,
        channel: validRequest.channel,
        deviceId: validRequest.deviceId,
        ipAddress: validRequest.ipAddress
      };

      await service.authenticate(request);

      const writtenEvent = vi.mocked(auditLogger.write).mock.calls[0][0];
      expect(writtenEvent.sessionId).toBeUndefined();
    });

    it("passes validation when mfaToken is not provided", async () => {
      const { authProvider, auditLogger } = createMocks("ALLOW");
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, mfaToken: undefined };

      const response = await service.authenticate(request);

      expect(response.status).toBe("authenticated");
    });

    it("authenticates via mobile channel", async () => {
      const { authProvider, auditLogger } = createMocks("ALLOW");
      const service = new AuthService(authProvider, auditLogger);
      const request: AuthRequest = { ...validRequest, channel: "mobile" };

      const response = await service.authenticate(request);

      expect(response.status).toBe("authenticated");
      const writtenEvent = vi.mocked(auditLogger.write).mock.calls[0][0];
      expect(writtenEvent.channel).toBe("mobile");
    });
  });
});
