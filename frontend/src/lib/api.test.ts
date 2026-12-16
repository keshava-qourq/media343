import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { clearSessionToken, getSessionToken, handleSessionExpired, setSessionToken } from "./api";

describe("session token storage", () => {
  afterEach(() => {
    clearSessionToken();
  });

  it("stores and returns the token set with setSessionToken", () => {
    const token = crypto.randomUUID();
    setSessionToken(token);
    expect(getSessionToken()).toBe(token);
  });

  it("returns null once the token has been cleared", () => {
    setSessionToken(crypto.randomUUID());
    clearSessionToken();
    expect(getSessionToken()).toBeNull();
  });
});

describe("[AC-011][AC-012] handleSessionExpired", () => {
  const originalLocation = window.location;
  let assign: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    assign = vi.fn();
    // jsdom's window.location.assign cannot be spied on directly (it is not
    // configurable), so the whole object is replaced with a stand-in for the
    // length of these tests and restored afterwards.
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, assign, pathname: "/home" },
    });
  });

  afterEach(() => {
    clearSessionToken();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: originalLocation,
    });
  });

  it("[AC-011][AC-012] clears the stored session token", () => {
    setSessionToken(crypto.randomUUID());

    handleSessionExpired();

    expect(getSessionToken()).toBeNull();
  });

  it("[AC-012] redirects to sign in when the idle timeout or a revoked token ends the session elsewhere", () => {
    handleSessionExpired();

    expect(assign).toHaveBeenCalledWith("/sign-in");
  });

  it("[AC-011] does not redirect again when already on the sign-in screen", () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, assign, pathname: "/sign-in" },
    });

    handleSessionExpired();

    expect(assign).not.toHaveBeenCalled();
  });
});
