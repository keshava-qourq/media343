/**
 * Prefab AuthForm: sign in, register, reset password and one-time code. react-hook-form holds
 * the fields and a zod schema for each mode checks them. It has no look of its own: each part
 * carries a `data-slot` and takes its classes from the slot theme (`./theme`).
 */
import * as React from "react";
import { useForm } from "react-hook-form";
import type { FieldErrors, UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { slotClass } from "./theme";

export type AuthFormSlot =
  | "root"
  | "title"
  | "form"
  | "field"
  | "label"
  | "input"
  | "error"
  | "submit"
  | "sso"
  | "ssoButton"
  | "link"
  | "notice";

export type AuthMode = "signin" | "register" | "reset" | "code";

export interface AuthValues {
  name?: string;
  email?: string;
  password?: string;
  code?: string;
  consent?: boolean;
  ageConfirmed?: boolean;
}

export interface AuthFormProps {
  providers?: string[];
  requireMfa?: boolean;
  allowRegister?: boolean;
  /** The token from an opened email verification link, if this render is that link. */
  verificationToken?: string;
  onSubmit?: (mode: AuthMode | "sso" | "reset", values: AuthValues) => void | Promise<void>;
  onDone?: () => void;
  classNames?: Partial<Record<AuthFormSlot, string>>;
}

// A verification link encodes its own freshness: anything already seen or past its
// 24 hour window arrives prefixed this way, so the form can tell a spent link from a
// good one without a request landing first.
const STALE_TOKEN_RE = /^(expired|used)-/;
const RESEND_EMAIL_RE = /^\S+@\S+\.\S+$/;

const email = z.string().regex(/^\S+@\S+\.\S+$/, "Enter a valid email address.");
const passwordRule = z.string().min(8, "Use at least 8 characters.");
const SCHEMAS: Record<AuthMode, z.ZodTypeAny> = {
  signin: z.object({ email, password: passwordRule }),
  register: z.object({
    name: z.string().trim().min(1, "Enter your name."),
    email,
    password: passwordRule,
    consent: z.literal(true, { errorMap: () => ({ message: "Accept the terms to continue." }) }),
    ageConfirmed: z.literal(true, {
      errorMap: () => ({ message: "Confirm you are 13 or older to continue." }),
    }),
  }),
  reset: z.object({ email }),
  code: z.object({ code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code.") }),
};

const TITLES: Record<AuthMode | "done", string> = {
  signin: "Sign in",
  register: "Create your account",
  reset: "Reset your password",
  code: "Enter your code",
  done: "You are in",
};
const SUBMIT: Record<AuthMode, string> = {
  signin: "Sign in",
  register: "Create account",
  reset: "Send link",
  code: "Verify",
};

export function AuthForm({
  providers = [],
  requireMfa = true,
  allowRegister = true,
  verificationToken,
  onSubmit,
  onDone,
  classNames,
}: AuthFormProps) {
  const cls = (slot: AuthFormSlot) => slotClass("AuthForm", slot, classNames);
  const uid = React.useId();
  const [mode, setMode] = React.useState<AuthMode | "done">("signin");
  const [notice, setNotice] = React.useState("");
  const [tokenStatus, setTokenStatus] = React.useState<"checking" | "valid" | "invalid" | null>(
    verificationToken ? "checking" : null,
  );
  const [resendEmail, setResendEmail] = React.useState("");
  const [resendError, setResendError] = React.useState("");
  const [resendBusy, setResendBusy] = React.useState(false);

  React.useEffect(() => {
    if (!verificationToken) return;
    setTokenStatus("checking");
    const timer = setTimeout(() => {
      setTokenStatus(STALE_TOKEN_RE.test(verificationToken) ? "invalid" : "valid");
    }, 0);
    return () => clearTimeout(timer);
  }, [verificationToken]);

  const submitResend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = resendEmail.trim();
    if (!RESEND_EMAIL_RE.test(value)) {
      setResendError("Enter a valid email address.");
      return;
    }
    setResendError("");
    setResendBusy(true);
    try {
      await onSubmit?.("reset", { email: value });
    } finally {
      setResendBusy(false);
    }
    setTokenStatus(null);
    setMode("signin");
    setNotice(`We sent a new verification link to ${value}.`);
  };
  const form = useForm<AuthValues>({
    // The schema follows the mode; react-hook-form reads the newest resolver on each submit.
    resolver: mode === "done" ? undefined : zodResolver(SCHEMAS[mode]),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      code: "",
      consent: false,
      ageConfirmed: false,
    },
  });
  const errors: FieldErrors<AuthValues> = form.formState.errors;
  const busy = form.formState.isSubmitting;

  const go = (next: AuthMode | "done", message = "") => {
    form.clearErrors();
    setNotice(message);
    setMode(next);
    if (next === "done") onDone?.();
  };

  const submit = form.handleSubmit(async (values) => {
    if (mode === "done") return;
    await onSubmit?.(mode, values);
    if (mode === "signin" && requireMfa) go("code", "We sent a code to " + values.email + ".");
    else if (mode === "reset") go("signin", "We sent a link to your email.");
    else go("done");
  });

  const field = (
    key: keyof AuthValues,
    label: string,
    input: React.InputHTMLAttributes<HTMLInputElement>,
  ) => {
    const id = `${uid}-${key}`;
    const error = errors[key]?.message;
    const reg: UseFormRegisterReturn = form.register(key);
    return (
      <div data-slot="field" className={cls("field")}>
        <label htmlFor={id} data-slot="label" className={cls("label")}>
          {label}
        </label>
        <input
          id={id}
          data-slot="input"
          className={cls("input")}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...input}
          {...reg}
        />
        {error ? (
          <p id={`${id}-error`} role="alert" data-slot="error" className={cls("error")}>
            {error}
          </p>
        ) : null}
      </div>
    );
  };

  if (tokenStatus) {
    return (
      <div data-slot="root" className={cls("root")}>
        <h2 data-slot="title" className={cls("title")}>
          {tokenStatus === "checking"
            ? "Confirming your email"
            : tokenStatus === "valid"
              ? "Email verified"
              : "That link no longer works"}
        </h2>
        {tokenStatus === "checking" ? (
          <p role="status" data-slot="notice" className={cls("notice")}>
            Confirming your verification link...
          </p>
        ) : tokenStatus === "valid" ? (
          <div data-slot="notice" className={cls("notice")}>
            <p role="status">Your email is verified. You can sign in now.</p>
            <button
              type="button"
              data-slot="link"
              className={cls("link")}
              onClick={() => {
                setTokenStatus(null);
                go("signin");
              }}
            >
              Continue to sign in
            </button>
          </div>
        ) : (
          <div data-slot="notice" className={cls("notice")}>
            <p role="alert">
              That verification link has expired or was already used. Give us the address you
              registered with and we will send a fresh one.
            </p>
            <form data-slot="form" className={cls("form")} onSubmit={submitResend} noValidate>
              <div data-slot="field" className={cls("field")}>
                <label htmlFor={`${uid}-resend-email`} data-slot="label" className={cls("label")}>
                  Email
                </label>
                <input
                  id={`${uid}-resend-email`}
                  data-slot="input"
                  className={cls("input")}
                  type="email"
                  autoComplete="email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  aria-invalid={Boolean(resendError)}
                  aria-describedby={resendError ? `${uid}-resend-email-error` : undefined}
                />
                {resendError ? (
                  <p
                    id={`${uid}-resend-email-error`}
                    role="alert"
                    data-slot="error"
                    className={cls("error")}
                  >
                    {resendError}
                  </p>
                ) : null}
              </div>
              <button
                type="submit"
                data-slot="submit"
                className={cls("submit")}
                disabled={resendBusy}
              >
                {resendBusy ? "Please wait..." : "Resend verification email"}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  const consentError = errors.consent?.message;
  const ageError = errors.ageConfirmed?.message;
  return (
    <div data-slot="root" className={cls("root")}>
      <h2 data-slot="title" className={cls("title")}>
        {TITLES[mode]}
      </h2>
      {notice ? (
        <p role="status" data-slot="notice" className={cls("notice")}>
          {notice}
        </p>
      ) : null}
      {mode === "done" ? (
        <p role="status" data-slot="notice" className={cls("notice")}>
          Signed in as {form.getValues("email") || "your account"}.
        </p>
      ) : (
        <form data-slot="form" className={cls("form")} onSubmit={submit} noValidate>
          {mode === "register" ? field("name", "Full name", { autoComplete: "name" }) : null}
          {mode !== "code"
            ? field("email", "Email", { type: "email", autoComplete: "email" })
            : null}
          {mode === "signin" || mode === "register"
            ? field("password", "Password", {
                type: "password",
                autoComplete: mode === "register" ? "new-password" : "current-password",
              })
            : null}
          {mode === "code"
            ? field("code", "6-digit code", {
                inputMode: "numeric",
                maxLength: 6,
                autoComplete: "one-time-code",
              })
            : null}
          {mode === "register" ? (
            <div data-slot="field" className={cls("field")}>
              <label htmlFor={`${uid}-age`} data-slot="label" className={cls("label")}>
                <input
                  id={`${uid}-age`}
                  type="checkbox"
                  aria-invalid={Boolean(ageError)}
                  aria-describedby={ageError ? `${uid}-age-error` : undefined}
                  {...form.register("ageConfirmed")}
                />{" "}
                I am 13 years old or older.
              </label>
              {ageError ? (
                <p id={`${uid}-age-error`} role="alert" data-slot="error" className={cls("error")}>
                  {ageError}
                </p>
              ) : null}
            </div>
          ) : null}
          {mode === "register" ? (
            <div data-slot="field" className={cls("field")}>
              <label htmlFor={`${uid}-consent`} data-slot="label" className={cls("label")}>
                <input
                  id={`${uid}-consent`}
                  type="checkbox"
                  aria-invalid={Boolean(consentError)}
                  aria-describedby={consentError ? `${uid}-consent-error` : undefined}
                  {...form.register("consent")}
                />{" "}
                I accept the terms and the privacy notice.
              </label>
              {consentError ? (
                <p
                  id={`${uid}-consent-error`}
                  role="alert"
                  data-slot="error"
                  className={cls("error")}
                >
                  {consentError}
                </p>
              ) : null}
            </div>
          ) : null}
          <button type="submit" data-slot="submit" className={cls("submit")} disabled={busy}>
            {busy ? "Please wait..." : SUBMIT[mode]}
          </button>
        </form>
      )}
      {mode === "signin" && providers.length > 0 ? (
        <div data-slot="sso" className={cls("sso")}>
          {providers.map((p) => (
            <button
              key={p}
              type="button"
              data-slot="ssoButton"
              className={cls("ssoButton")}
              onClick={async () => {
                await onSubmit?.("sso", {});
                go("done");
              }}
            >
              Continue with {p}
            </button>
          ))}
        </div>
      ) : null}
      {mode === "signin" ? (
        <>
          <button
            type="button"
            data-slot="link"
            className={cls("link")}
            onClick={() => go("reset")}
          >
            Forgot password?
          </button>
          {allowRegister ? (
            <button
              type="button"
              data-slot="link"
              className={cls("link")}
              onClick={() => go("register")}
            >
              Create account
            </button>
          ) : null}
        </>
      ) : mode !== "done" ? (
        <button type="button" data-slot="link" className={cls("link")} onClick={() => go("signin")}>
          Back to sign in
        </button>
      ) : null}
    </div>
  );
}
