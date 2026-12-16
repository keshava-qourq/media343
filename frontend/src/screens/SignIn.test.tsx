import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const loginMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: { POST: (...args: unknown[]) => loginMock(...args) },
}));

import Screen from "./SignIn";

function submitSignin({ email, password }: { email: string; password: string }) {
  const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
  const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
  fireEvent.change(emailInput, { target: { value: email } });
  fireEvent.change(passwordInput, { target: { value: password } });
  fireEvent.submit(emailInput.closest("form") as HTMLFormElement);
}

function renderScreen(initialPath = "/sign-in") {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Screen />
    </MemoryRouter>,
  );
}

function openRegisterTab() {
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
}

function fillAndSubmit({
  email,
  password,
  age = true,
}: {
  email: string;
  password: string;
  age?: boolean;
}) {
  const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
  const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
  fireEvent.change(emailInput, { target: { value: email } });
  fireEvent.change(passwordInput, { target: { value: password } });
  const ageBox = screen.getByLabelText("I am 13 years old or older") as HTMLInputElement;
  if (age !== ageBox.checked) {
    fireEvent.click(ageBox);
  }
  const form = emailInput.closest("form") as HTMLFormElement;
  fireEvent.submit(form);
}

describe("Sign in / Create account: sign in", () => {
  beforeEach(() => {
    navigateMock.mockClear();
    loginMock.mockReset();
  });

  it("[AC-009] authenticates with the correct email and password and goes to the home feed", async () => {
    const token = crypto.randomUUID();
    loginMock.mockResolvedValue({ data: { token }, error: undefined });
    renderScreen();

    submitSignin({
      email: `user.${crypto.randomUUID()}@example.com`,
      password: crypto.randomUUID(),
    });

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("home"));
  });

  it("[AC-010] refuses an incorrect email or password with a generic message", async () => {
    loginMock.mockResolvedValue({
      data: undefined,
      error: { detail: "Incorrect email or password." },
    });
    renderScreen();

    submitSignin({
      email: `user.${crypto.randomUUID()}@example.com`,
      password: crypto.randomUUID(),
    });

    expect(
      await screen.findByText("That email and password do not match an account."),
    ).toBeInTheDocument();
    // The message never says which field was wrong.
    expect(screen.queryByText(/email was wrong|password was wrong/i)).not.toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("[AC-010] refuses sign in with a generic message when the login call itself fails", async () => {
    loginMock.mockRejectedValue(new Error("network down"));
    renderScreen();

    submitSignin({
      email: `user.${crypto.randomUUID()}@example.com`,
      password: crypto.randomUUID(),
    });

    expect(
      await screen.findByText("That email and password do not match an account."),
    ).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});

describe("Sign in / Create account: create-account form", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("[AC-001] creates the account unverified and prompts to verify the email on success", async () => {
    renderScreen();
    openRegisterTab();

    const email = `new.${crypto.randomUUID()}@example.com`;
    fillAndSubmit({ email, password: "goodpass1" });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(800);
    });

    expect(screen.getByText("Check your email")).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, node) =>
          node?.textContent ===
          `Your account is created and waiting on one thing. We sent a verification link to ${email}.`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "The link is good for 24 hours and works once. Until you open it, you cannot sign in or post.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-002] rejects an already-registered email with the taken-email message", () => {
    renderScreen();
    openRegisterTab();

    fillAndSubmit({ email: "rhea.kallio@proton.me", password: "goodpass1" });

    expect(screen.getByText("That email is already in use on Media343.")).toBeInTheDocument();
    // Submission was rejected: the form stays on the registration view.
    expect(screen.queryByText("Check your email")).not.toBeInTheDocument();
  });

  it("[AC-003] rejects a blank email and password with validation messages", () => {
    renderScreen();
    openRegisterTab();

    const ageBox = screen.getByLabelText("I am 13 years old or older") as HTMLInputElement;
    fireEvent.click(ageBox);
    const form = screen.getByLabelText("Email").closest("form") as HTMLFormElement;
    fireEvent.submit(form);

    expect(
      screen.getByText("We need an email address to send your verification link."),
    ).toBeInTheDocument();
    expect(screen.getByText("Choose a password.")).toBeInTheDocument();
  });

  it("[AC-003] rejects a malformed email with a validation message", () => {
    renderScreen();
    openRegisterTab();

    fillAndSubmit({ email: "not-an-email", password: "goodpass1" });

    expect(
      screen.getByText("That is not a full email address. Check for a typo."),
    ).toBeInTheDocument();
  });

  it("[AC-003] rejects a password that fails the strength rules with a validation message", () => {
    renderScreen();
    openRegisterTab();

    fillAndSubmit({ email: `weak.${crypto.randomUUID()}@example.com`, password: "short" });

    expect(
      screen.getByText("Your password still misses one of the rules below."),
    ).toBeInTheDocument();
  });

  it("[AC-003] requires confirming the minimum age before submitting", () => {
    renderScreen();
    openRegisterTab();

    fillAndSubmit({
      email: `age.${crypto.randomUUID()}@example.com`,
      password: "goodpass1",
      age: false,
    });

    expect(
      screen.getByText("Confirm you are 13 or older. Media343 is for people 13 and up."),
    ).toBeInTheDocument();
  });
});

describe("Sign in / Create account: email verification link", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("[AC-007] marks the account verified and offers sign in when the link is valid and unexpired", async () => {
    const token = crypto.randomUUID();
    renderScreen(`/sign-in?token=${token}`);

    expect(screen.getByText("Confirming your verification link…")).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(screen.getByText("Email verified")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Your email is verified and your account is fully activated. You can sign in now.",
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("[AC-008] tells the user an expired link is no longer valid and offers a resend", async () => {
    renderScreen(`/sign-in?token=expired-${crypto.randomUUID()}`);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(screen.getByText("That link no longer works")).toBeInTheDocument();
    expect(
      screen.getByText(
        "That verification link has expired or was already used. Give us the address you registered with and we will send a fresh one.",
      ),
    ).toBeInTheDocument();

    const email = `again.${crypto.randomUUID()}@example.com`;
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
    fireEvent.click(screen.getByRole("button", { name: "Send a new link" }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    expect(screen.getByText("Check your email")).toBeInTheDocument();
  });

  it("[AC-008] tells the user an already-used link is no longer valid", async () => {
    renderScreen(`/sign-in?token=used-${crypto.randomUUID()}`);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(screen.getByText("That link no longer works")).toBeInTheDocument();
  });
});

describe("Sign in / Create account: password field security", () => {
  it("[AC-013] masks the sign-in password input and states passwords are kept only as a salted hash", () => {
    renderScreen();

    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");
    expect(
      screen.getByText(
        (_, node) =>
          node?.textContent ===
          "Passwords are kept only as a salted hash. Nobody at Media343 can read yours, and support cannot look it up.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-013] masks the create-account password input so the typed value is never shown in plain text", () => {
    renderScreen();
    openRegisterTab();

    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");
  });

  it("[AC-014] never renders the submitted password value anywhere on the sign-in screen", async () => {
    const token = crypto.randomUUID();
    loginMock.mockResolvedValue({ data: { token }, error: undefined });
    renderScreen();

    const secret = crypto.randomUUID();
    submitSignin({ email: `user.${crypto.randomUUID()}@example.com`, password: secret });

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("home"));
    expect(screen.queryByText(secret)).not.toBeInTheDocument();
  });
});
