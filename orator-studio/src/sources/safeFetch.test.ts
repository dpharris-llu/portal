import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const { isPrivateAddress } = await import("./safeFetch");

describe("the server refuses private network addresses", () => {
  it("refuses private, loopback, link-local and cloud metadata addresses", () => {
    for (const ip of ["10.0.0.5", "127.0.0.1", "169.254.169.254", "172.16.3.4", "172.31.255.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1", "224.0.0.1"]) expect(isPrivateAddress(ip), ip).toBe(true);
  });
  it("allows public addresses", () => {
    for (const ip of ["8.8.8.8", "104.21.3.4", "172.32.0.1", "2606:4700::6810:84e5"]) expect(isPrivateAddress(ip), ip).toBe(false);
  });
});
