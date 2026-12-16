import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AuthForm } from "./auth-form";

function openRegister() {
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
}

function fillRequired({ withAge }: { withAge: boolean }) {
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Taylor Doe" } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: `taylor.${crypto.randomUUID()}@example.com` },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: crypto.randomUUID() },
  });
  fireEvent.click(screen.getByLabelText(/I accept the terms/));
  if (withAge) {
    fireEvent.click(screen.getByLabelText("I am 13 years old or older."));
  }
}

describe("AuthForm: password field security", () => {
  it("[AC-013] masks the password input on the sign-in form so it is never shown in plain text", () => {
    render(<AuthForm requireMfa={false} />);
    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");
  });

  it("[AC-013] masks the password input on the registration form so it is never shown in plain text", () => {
    render(<AuthForm requireMfa={false} />);
    openRegister();
    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");
  });

  it("[AC-014] never echoes the submitted password back in the confirmation notice", async () => {
    const onSubmit = vi.fn();
    render(<AuthForm requireMfa={false} onSubmit={onSubmit} />);
    openRegister();

    const secret = crypto.randomUUID();
    fillRequired({ withAge: true });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: secret } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("heading", { name: "You are in" })).toBeInTheDocument();
    expect(screen.queryByText(secret)).not.toBeInTheDocument();
  });
});

describe("AuthForm registration: age self-attestation", () => {
  it("[AC-004] blocks submission and reminds of the 13-and-older minimum age when unconfirmed", async () => {
    render(<AuthForm requireMfa={false} />);
    openRegister();

    fillRequired({ withAge: false });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Confirm you are 13 or older to continue.")).toBeInTheDocument();
    // Registration did not proceed: still on the create-account form.
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
  });

  it("[AC-005] records the self-attestation and proceeds when the age box is confirmed", async () => {
    const onSubmit = vi.fn();
    render(<AuthForm requireMfa={false} onSubmit={onSubmit} />);
    openRegister();

    fillRequired({ withAge: true });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("heading", { name: "You are in" })).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith(
      "register",
      expect.objectContaining({ ageConfirmed: true }),
    );
  });
});

describe("AuthForm: email verification link", () => {
  it("[AC-007] marks the account verified and offers to continue to sign in", async () => {
    render(<AuthForm requireMfa={false} verificationToken={crypto.randomUUID()} />);

    expect(await screen.findByRole("heading", { name: "Email verified" })).toBeInTheDocument();
    expect(screen.getByText("Your email is verified. You can sign in now.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Continue to sign in" }));
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("[AC-008] tells the user an expired link is no longer valid and offers a resend", async () => {
    const onSubmit = vi.fn();
    render(
      <AuthForm
        requireMfa={false}
        onSubmit={onSubmit}
        verificationToken={`expired-${crypto.randomUUID()}`}
      />,
    );

    expect(
      await screen.findByRole("heading", { name: "That link no longer works" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "That verification link has expired or was already used. Give us the address you registered with and we will send a fresh one.",
      ),
    ).toBeInTheDocument();

    const email = `again.${crypto.randomUUID()}@example.com`;
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
    fireEvent.click(screen.getByRole("button", { name: "Resend verification email" }));

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith("reset", { email });
  });

  it("[AC-008] tells the user an already-used link is no longer valid", async () => {
    render(<AuthForm requireMfa={false} verificationToken={`used-${crypto.randomUUID()}`} />);

    expect(
      await screen.findByRole("heading", { name: "That link no longer works" }),
    ).toBeInTheDocument();
  });
});
