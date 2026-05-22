import { describe, expect, it } from "vitest";
import { isValidIpAddress, validateAuthRequest } from "../src/validation";
import type { AuthRequest } from "../src/types";

const validRequest: AuthRequest = {
  customerId: "CUST-12345678",
  channel: "web",
  deviceId: "trusted-browser-1",
  ipAddress: "10.20.30.40"
};

describe("validateAuthRequest", () => {
  it("returns empty errors for a valid request", () => {
    expect(validateAuthRequest(validRequest)).toEqual([]);
  });

  it("returns error for invalid customerId format", () => {
    const request: AuthRequest = { ...validRequest, customerId: "INVALID" };
    const errors = validateAuthRequest(request);
    expect(errors).toContainEqual(expect.stringContaining("customerId"));
  });

  it("returns error for empty deviceId", () => {
    const request: AuthRequest = { ...validRequest, deviceId: "" };
    const errors = validateAuthRequest(request);
    expect(errors).toContainEqual(expect.stringContaining("deviceId"));
  });

  it("returns error for invalid IP address", () => {
    const request: AuthRequest = { ...validRequest, ipAddress: "not.valid" };
    const errors = validateAuthRequest(request);
    expect(errors).toContainEqual(expect.stringContaining("ipAddress"));
  });

  it("returns error for invalid mfaToken when provided", () => {
    const request: AuthRequest = { ...validRequest, mfaToken: "12AB" };
    const errors = validateAuthRequest(request);
    expect(errors).toContainEqual(expect.stringContaining("mfaToken"));
  });

  it("returns multiple errors when multiple fields are invalid", () => {
    const request: AuthRequest = {
      customerId: "BAD",
      channel: "web",
      deviceId: "",
      ipAddress: "nope",
      mfaToken: "x"
    };
    const errors = validateAuthRequest(request);
    expect(errors.length).toBe(4);
  });
});

describe("isValidIpAddress", () => {
  it("accepts valid IPv4 addresses across various ranges", () => {
    expect(isValidIpAddress("192.168.1.1")).toBe(true);
    expect(isValidIpAddress("10.0.0.1")).toBe(true);
    expect(isValidIpAddress("172.16.0.1")).toBe(true);
  });

  it("rejects addresses with wrong number of octets", () => {
    expect(isValidIpAddress("10.20.30")).toBe(false);
    expect(isValidIpAddress("10.20.30.40.50")).toBe(false);
  });

  it("rejects addresses with non-numeric octets", () => {
    expect(isValidIpAddress("abc.def.ghi.jkl")).toBe(false);
    expect(isValidIpAddress("10.20.xx.40")).toBe(false);
  });

  it("rejects addresses with octets out of range", () => {
    expect(isValidIpAddress("256.0.0.1")).toBe(false);
    expect(isValidIpAddress("10.20.30.999")).toBe(false);
    expect(isValidIpAddress("-1.0.0.1")).toBe(false);
  });

  it("accepts edge-case boundary addresses", () => {
    expect(isValidIpAddress("0.0.0.0")).toBe(true);
    expect(isValidIpAddress("255.255.255.255")).toBe(true);
  });
});
