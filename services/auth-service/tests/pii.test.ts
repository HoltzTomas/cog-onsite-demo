import { describe, expect, it } from "vitest";
import { maskCustomerId, redactIpAddress } from "../src/pii";

describe("PII redaction helpers", () => {
  it("masks all but the last four characters of customer identifiers", () => {
    expect(maskCustomerId("CUST-12345678")).toBe("*********5678");
  });

  it("redacts the last two octets of valid IPv4 addresses", () => {
    expect(redactIpAddress("172.16.10.25")).toBe("172.16.x.x");
  });

  it("fully masks short customer identifiers", () => {
    expect(maskCustomerId("1234")).toBe("****");
  });

  it("redacts malformed IP addresses", () => {
    expect(redactIpAddress("not-an-ip")).toBe("REDACTED");
  });
});
