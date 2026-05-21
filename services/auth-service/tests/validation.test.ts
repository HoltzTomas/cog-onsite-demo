import { describe, expect, it } from "vitest";
import { validateAuthRequest } from "../src/validation";
import type { AuthRequest } from "../src/types";

const validRequest: AuthRequest = {
  customerId: "CUST-12345678",
  channel: "mobile",
  deviceId: "ios-device-1",
  ipAddress: "192.168.1.10",
  mfaToken: "123456"
};

describe("validateAuthRequest", () => {
  it("accepts valid authentication requests", () => {
    expect(validateAuthRequest(validRequest)).toEqual([]);
  });

  it("returns validation errors for malformed compliance-critical fields", () => {
    expect(
      validateAuthRequest({
        ...validRequest,
        customerId: "12345678",
        deviceId: " ",
        ipAddress: "192.168.1.999",
        mfaToken: "12"
      })
    ).toEqual([
      "customerId must match CUST-########",
      "deviceId is required",
      "ipAddress must be a valid IPv4 address",
      "mfaToken must be 6 digits"
    ]);
  });

  it("rejects IP addresses with non-numeric octets", () => {
    expect(
      validateAuthRequest({
        ...validRequest,
        ipAddress: "192.168.one.10"
      })
    ).toEqual(["ipAddress must be a valid IPv4 address"]);
  });

  it("rejects IP addresses with missing octets", () => {
    expect(
      validateAuthRequest({
        ...validRequest,
        ipAddress: "192.168.1"
      })
    ).toEqual(["ipAddress must be a valid IPv4 address"]);
  });
});
