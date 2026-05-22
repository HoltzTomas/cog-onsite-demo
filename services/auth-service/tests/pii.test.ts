import { describe, expect, it } from "vitest";
import { maskCustomerId, redactAuditEvent, redactIpAddress } from "../src/pii";
import type { AuditEvent } from "../src/types";

describe("PII redaction helpers", () => {
  it("masks all but the last four characters of customer identifiers", () => {
    expect(maskCustomerId("CUST-12345678")).toBe("*********5678");
  });

  it("redacts the last two octets of valid IPv4 addresses", () => {
    expect(redactIpAddress("172.16.10.25")).toBe("172.16.x.x");
  });

  describe("maskCustomerId edge cases", () => {
    it("returns **** for customer ID exactly 4 characters", () => {
      expect(maskCustomerId("ABCD")).toBe("****");
    });

    it("returns **** for customer ID less than 4 characters", () => {
      expect(maskCustomerId("AB")).toBe("****");
    });

    it("masks customer ID containing special characters", () => {
      expect(maskCustomerId("CUST-!@#$5678")).toBe("*********5678");
    });

    it("masks customer ID with only numbers", () => {
      expect(maskCustomerId("1234567890")).toBe("******7890");
    });
  });

  describe("redactIpAddress edge cases", () => {
    it("returns REDACTED for invalid IP format (not 4 parts)", () => {
      expect(redactIpAddress("10.20.30")).toBe("REDACTED");
    });

    it("returns REDACTED for IP with only one part", () => {
      expect(redactIpAddress("192")).toBe("REDACTED");
    });

    it("still redacts IP with octets > 255 (format-based redaction)", () => {
      expect(redactIpAddress("999.999.999.999")).toBe("999.999.x.x");
    });

    it("redacts IP with leading zeros", () => {
      expect(redactIpAddress("010.020.030.040")).toBe("010.020.x.x");
    });
  });

  describe("redactAuditEvent", () => {
    it("omits sessionId when event does not have one", () => {
      const event: AuditEvent = {
        eventType: "AUTH_SUCCESS",
        customerId: "CUST-12345678",
        channel: "web",
        deviceId: "device-1",
        ipAddress: "10.0.0.1"
      };

      const redacted = redactAuditEvent(event);

      expect(redacted.sessionId).toBeUndefined();
    });

    it("redacts all PII fields when all are present", () => {
      const event: AuditEvent = {
        eventType: "AUTH_SUCCESS",
        customerId: "CUST-12345678",
        channel: "web",
        deviceId: "device-1",
        ipAddress: "192.168.1.100",
        sessionId: "sess-xyz"
      };

      const redacted = redactAuditEvent(event);

      expect(redacted.customerId).toBe("*********5678");
      expect(redacted.deviceId).toBe("REDACTED");
      expect(redacted.ipAddress).toBe("192.168.x.x");
      expect(redacted.sessionId).toBe("REDACTED");
    });

    it("preserves the reason field without redaction", () => {
      const event: AuditEvent = {
        eventType: "AUTH_DENIED",
        customerId: "CUST-12345678",
        channel: "web",
        deviceId: "device-1",
        ipAddress: "10.0.0.1",
        reason: "RISK_SCORE_HIGH"
      };

      const redacted = redactAuditEvent(event);

      expect(redacted.reason).toBe("RISK_SCORE_HIGH");
    });
  });
});
