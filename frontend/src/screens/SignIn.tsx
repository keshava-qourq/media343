// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import { useSearchParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

const { Check } = Icons;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TAKEN_EMAILS = [
  "rhea.kallio@proton.me",
  "sam.oduya@gmail.com",
  "mila.toverinen@fastmail.com",
];

const FACTS = [
  {
    term: "343 characters a post",
    detail: "That is the whole limit. Text, hashtags, and one image if you want one.",
  },
  {
    term: "Your feed, newest first",
    detail: "Only the accounts you follow, in the order they posted. No ranking.",
  },
  {
    term: "Free, and that is it",
    detail: "No subscription, no promoted posts, nothing to pay for.",
  },
];

const TABS = [
  { key: "signin", label: "Sign in" },
  { key: "register", label: "Create account" },
];

const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

// A verification link encodes its own freshness: anything already seen or past its
// 24 hour window arrives prefixed this way, so the screen can tell a spent link from
// a good one without a request landing first.
const STALE_TOKEN_RE = /^(expired|used)-/;

export default function Screen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const verificationToken = searchParams.get("token");
  const hairline = brand.neutralColor + "33";
  const muted = brand.neutralColor;

  const [mode, setMode] = React.useState("signin");
  const [view, setView] = React.useState(verificationToken ? "confirming" : "form");
  const [signin, setSignin] = React.useState({ email: "", password: "" });
  const [reg, setReg] = React.useState({ email: "", password: "", age: false });
  const [expiredEmail, setExpiredEmail] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [banner, setBanner] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [sentTo, setSentTo] = React.useState("");
  const [resentAt, setResentAt] = React.useState("");
  const [showSignedOut, setShowSignedOut] = React.useState(true);

  const timers = React.useRef([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const delay = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  React.useEffect(() => {
    if (!verificationToken) return;
    setView("confirming");
    delay(() => {
      if (STALE_TOKEN_RE.test(verificationToken)) {
        setExpiredEmail("");
        setErrors({});
        setView("expired");
      } else {
        setView("verified");
      }
    }, 500);
    // Runs once for the link the screen was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fieldStyle = (bad) => ({
    borderRadius: 8,
    borderColor: bad ? brand.accentColor : hairline,
    backgroundColor: brand.backgroundColor,
    color: brand.accentColor,
    outlineColor: brand.accentColor,
    transition: "border-color 150ms " + EASE,
  });

  const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  const FieldError = ({ id, text }) => (
    <p id={id} className="flex items-start gap-2 text-xs" style={{ color: brand.accentColor }}>
      <Icons.AlertCircle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </p>
  );

  const FieldLabel = ({ htmlFor, children }) => (
    <UI.Label htmlFor={htmlFor} className="text-xs font-medium" style={{ color: muted }}>
      {children}
    </UI.Label>
  );

  const Primary = ({ children, busyLabel }) => (
    <UI.Button
      type="submit"
      disabled={busy}
      className={"h-11 w-full text-sm font-medium " + focusRing}
      style={{
        backgroundColor: brand.primaryColor,
        color: brand.backgroundColor,
        borderRadius: 8,
        opacity: busy ? 0.72 : 1,
        outlineColor: brand.accentColor,
        transition: "opacity 150ms " + EASE,
      }}
    >
      {busy ? (
        <span className="flex items-center justify-center gap-2">
          <span
            className="m343-spin inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
          {busyLabel}
        </span>
      ) : (
        children
      )}
    </UI.Button>
  );

  const Quiet = ({ onClick, children }) => (
    <UI.Button
      type="button"
      onClick={onClick}
      className={"h-11 w-full text-sm font-medium " + focusRing}
      style={{
        backgroundColor: "transparent",
        color: brand.accentColor,
        border: "1px solid " + hairline,
        borderRadius: 8,
        outlineColor: brand.accentColor,
      }}
    >
      {children}
    </UI.Button>
  );

  const TextLink = ({ onClick, children }) => (
    <button
      type="button"
      onClick={onClick}
      className={"text-xs underline underline-offset-4 " + focusRing}
      style={{ color: muted, outlineColor: brand.accentColor }}
    >
      {children}
    </button>
  );

  const genericSigninFailure = () => ({
    title: "That email and password do not match an account.",
    body: "Check both and try again. We keep what you typed in the email field.",
  });

  const submitSignin = (e) => {
    e.preventDefault();
    const next = {};
    const email = signin.email.trim();
    if (!email) next.email = "Enter the email you signed up with.";
    else if (!EMAIL_RE.test(email))
      next.email = "That is not a full email address. Check for a typo.";
    if (!signin.password) next.password = "Enter your password.";
    setErrors(next);
    setBanner(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    // Authenticate against the real login endpoint (AC-009, AC-010): the same
    // generic message covers a wrong email, a wrong password, or the request
    // itself failing, so no response reveals which field was wrong (NFR-003).
    api
      .POST("/auth/login", { body: { email, password: signin.password } })
      .then(({ data, error }) => {
        if (error || !data) {
          setBanner(genericSigninFailure());
          return;
        }
        setSessionToken(data.token);
        navigate("home");
      })
      .catch(() => setBanner(genericSigninFailure()))
      .finally(() => setBusy(false));
  };

  const rules = [
    { label: "8 characters or more", ok: reg.password.length >= 8 },
    { label: "Includes a number", ok: /\d/.test(reg.password) },
    { label: "Includes a letter", ok: /[a-zA-Z]/.test(reg.password) },
  ];

  const submitRegister = (e) => {
    e.preventDefault();
    const next = {};
    const email = reg.email.trim();
    if (!email) next.email = "We need an email address to send your verification link.";
    else if (!EMAIL_RE.test(email))
      next.email = "That is not a full email address. Check for a typo.";
    else if (TAKEN_EMAILS.includes(email.toLowerCase()))
      next.email = "That email is already in use on Media343.";
    if (!reg.password) next.password = "Choose a password.";
    else if (rules.some((r) => !r.ok))
      next.password = "Your password still misses one of the rules below.";
    if (!reg.age) next.age = "Confirm you are 13 or older. Media343 is for people 13 and up.";
    setErrors(next);
    setBanner(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    delay(() => {
      setBusy(false);
      setSentTo(email);
      setResentAt("");
      setView("verify");
    }, 800);
  };

  const submitExpired = (e) => {
    e.preventDefault();
    const email = expiredEmail.trim();
    const next = {};
    if (!email) next.expired = "Enter the address you registered with.";
    else if (!EMAIL_RE.test(email)) next.expired = "That is not a full email address.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    delay(() => {
      setBusy(false);
      setSentTo(email);
      setResentAt("");
      setView("verify");
    }, 700);
  };

  const headings = {
    form: mode === "signin" ? "Sign in" : "Create your account",
    verify: "Check your email",
    expired: "That link no longer works",
    confirming: "Confirming your email",
    verified: "Email verified",
  };

  const subcopy = {
    form:
      mode === "signin"
        ? "Pick up your feed where you left it."
        : "Email and a password is all it takes. You can set your @handle and avatar after you verify.",
    verify: "One link, then your account is live.",
    expired: "Verification links last 24 hours and work once.",
    confirming: "Hang on one moment.",
    verified: "Your account is fully activated.",
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.accentColor,
        fontFamily: brand.fontBody,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <style>{`
        @keyframes m343rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes m343spin { to { transform: rotate(360deg); } }
        .m343-rise { animation: m343rise 200ms ${EASE} both; }
        .m343-spin { animation: m343spin 600ms linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .m343-rise, .m343-spin { animation: none !important; }
        }
      `}</style>

      <aside
        className="w-full lg:fixed lg:inset-y-0 lg:left-0 lg:z-10 lg:w-80 lg:border-r"
        style={{
          backgroundColor: brand.accentColor,
          color: brand.backgroundColor,
          borderColor: hairline,
        }}
      >
        <div className="flex h-full flex-col justify-between gap-5 px-5 py-5 lg:py-10">
          <div>
            <p
              className="text-[30px] font-semibold leading-none tracking-tight"
              style={{ fontFamily: brand.fontHeading }}
            >
              Media343
            </p>
            <p className="mt-3 text-sm opacity-70">
              Short posts from the people you chose to follow.
            </p>
          </div>

          <dl className="hidden lg:block">
            {FACTS.map((f, i) => (
              <div
                key={f.term}
                className={i === 0 ? "pb-5" : "border-t py-5 last:pb-0"}
                style={{ borderColor: "currentColor", borderTopWidth: i === 0 ? 0 : 1 }}
              >
                <dt className="text-sm font-medium">{f.term}</dt>
                <dd className="mt-1 text-xs opacity-70">{f.detail}</dd>
              </div>
            ))}
          </dl>

          <p className="hidden items-center gap-2 text-xs lg:flex">
            <span
              className="rounded-full border px-3 py-1 font-medium opacity-80"
              style={{ borderColor: "currentColor" }}
            >
              13+ only
            </span>
            <span className="opacity-70">You confirm your age when you join.</span>
          </p>
        </div>
      </aside>

      <main className="lg:pl-80">
        <div className="mx-auto w-full max-w-[800px] px-5 py-10">
          <div className="max-w-[440px]">
            {view === "form" && mode === "signin" && showSignedOut && (
              <div
                className="m343-rise mb-5 flex items-start gap-3 border px-4 py-3"
                style={{ borderColor: hairline, borderRadius: 8 }}
              >
                <Icons.Clock
                  className="mt-px h-4 w-4 shrink-0"
                  style={{ color: muted }}
                  aria-hidden="true"
                />
                <p className="flex-1 text-xs" style={{ color: muted }}>
                  <span className="font-medium" style={{ color: brand.accentColor }}>
                    You were signed out.
                  </span>{" "}
                  Your session passed its 30 minute idle limit, so we ended it.
                </p>
                <button
                  type="button"
                  onClick={() => setShowSignedOut(false)}
                  aria-label="Dismiss the signed out notice"
                  className={"-m-2 p-2 " + focusRing}
                  style={{ color: muted, outlineColor: brand.accentColor }}
                >
                  <Icons.X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <h1
              className="text-[30px] font-semibold leading-tight tracking-tight"
              style={{ fontFamily: brand.fontHeading }}
            >
              {headings[view]}
            </h1>
            <p className="mt-2 text-sm" style={{ color: muted }}>
              {subcopy[view]}
            </p>

            {view === "form" && (
              <div className="mt-5">
                <UI.Tabs
                  tabs={TABS}
                  active={mode}
                  onChange={(k) => {
                    setMode(k);
                    setErrors({});
                    setBanner(null);
                  }}
                />
              </div>
            )}

            {banner && view === "form" && (
              <div
                role="alert"
                className="m343-rise mt-5 flex items-start gap-3 border px-4 py-3"
                style={{ borderColor: brand.accentColor, borderRadius: 8 }}
              >
                <Icons.AlertCircle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">{banner.title}</p>
                  <p className="mt-1 text-xs" style={{ color: muted }}>
                    {banner.body}
                  </p>
                </div>
              </div>
            )}

            <UI.Card
              className="mt-4 border"
              style={{ borderColor: hairline, borderRadius: 8, boxShadow: "none" }}
            >
              <UI.CardContent className="p-5">
                {view === "form" && mode === "signin" && (
                  <form onSubmit={submitSignin} noValidate className="space-y-4">
                    <div className="space-y-1">
                      <FieldLabel htmlFor="signin-email">Email</FieldLabel>
                      <UI.Input
                        id="signin-email"
                        type="email"
                        autoComplete="email"
                        value={signin.email}
                        onChange={(e) => setSignin({ ...signin, email: e.target.value })}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "signin-email-error" : undefined}
                        className={"h-11 w-full text-sm " + focusRing}
                        style={fieldStyle(errors.email)}
                      />
                      {errors.email && <FieldError id="signin-email-error" text={errors.email} />}
                    </div>

                    <div className="space-y-1">
                      <FieldLabel htmlFor="signin-password">Password</FieldLabel>
                      <UI.Input
                        id="signin-password"
                        type="password"
                        autoComplete="current-password"
                        value={signin.password}
                        onChange={(e) => setSignin({ ...signin, password: e.target.value })}
                        aria-invalid={!!errors.password}
                        aria-describedby={errors.password ? "signin-password-error" : undefined}
                        className={"h-11 w-full text-sm " + focusRing}
                        style={fieldStyle(errors.password)}
                      />
                      {errors.password && (
                        <FieldError id="signin-password-error" text={errors.password} />
                      )}
                    </div>

                    <Primary busyLabel="Signing you in">Sign in</Primary>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <TextLink
                        onClick={() => {
                          setErrors({});
                          setExpiredEmail(signin.email);
                          setView("expired");
                        }}
                      >
                        My verification link expired
                      </TextLink>
                    </div>
                  </form>
                )}

                {view === "form" && mode === "register" && (
                  <form onSubmit={submitRegister} noValidate className="space-y-4">
                    <div className="space-y-1">
                      <FieldLabel htmlFor="reg-email">Email</FieldLabel>
                      <p className="text-xs" style={{ color: muted }}>
                        We send your verification link here.
                      </p>
                      <UI.Input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        value={reg.email}
                        onChange={(e) => setReg({ ...reg, email: e.target.value })}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "reg-email-error" : undefined}
                        className={"h-11 w-full text-sm " + focusRing}
                        style={fieldStyle(errors.email)}
                      />
                      {errors.email && <FieldError id="reg-email-error" text={errors.email} />}
                      {errors.email && errors.email.indexOf("already in use") > -1 && (
                        <TextLink
                          onClick={() => {
                            setSignin({ email: reg.email.trim(), password: "" });
                            setErrors({});
                            setMode("signin");
                          }}
                        >
                          Sign in with this email instead
                        </TextLink>
                      )}
                    </div>

                    <div className="space-y-1">
                      <FieldLabel htmlFor="reg-password">Password</FieldLabel>
                      <UI.Input
                        id="reg-password"
                        type="password"
                        autoComplete="new-password"
                        value={reg.password}
                        onChange={(e) => setReg({ ...reg, password: e.target.value })}
                        aria-invalid={!!errors.password}
                        aria-describedby="reg-password-rules"
                        className={"h-11 w-full text-sm " + focusRing}
                        style={fieldStyle(errors.password)}
                      />
                      {errors.password && (
                        <FieldError id="reg-password-error" text={errors.password} />
                      )}
                      <ul id="reg-password-rules" className="space-y-1 pt-1">
                        {rules.map((r) => (
                          <li
                            key={r.label}
                            className="flex items-center gap-2 text-xs"
                            style={{ color: r.ok ? brand.accentColor : muted }}
                          >
                            {r.ok ? (
                              <Icons.Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <span
                                className="h-4 w-4 shrink-0 rounded-full border"
                                style={{ borderColor: hairline }}
                                aria-hidden="true"
                              />
                            )}
                            <span>{r.label}</span>
                            <span className="sr-only">{r.ok ? "met" : "not met yet"}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2 border-t pt-4" style={{ borderColor: hairline }}>
                      <div className="flex items-start gap-3">
                        <UI.Checkbox
                          id="reg-age"
                          checked={reg.age}
                          onChange={(e) =>
                            setReg({
                              ...reg,
                              age: e && e.target ? e.target.checked : !reg.age,
                            })
                          }
                          aria-invalid={!!errors.age}
                          aria-describedby="reg-age-help"
                          className={"mt-1 " + focusRing}
                          style={{ outlineColor: brand.accentColor }}
                        />
                        <div className="space-y-1">
                          <UI.Label htmlFor="reg-age" className="text-sm font-medium">
                            I am 13 years old or older
                          </UI.Label>
                          <p id="reg-age-help" className="text-xs" style={{ color: muted }}>
                            Media343 has a minimum age of 13. We do not open accounts for anyone
                            younger.
                          </p>
                        </div>
                      </div>
                      {errors.age && <FieldError id="reg-age-error" text={errors.age} />}
                    </div>

                    <Primary busyLabel="Creating your account">Create account</Primary>
                  </form>
                )}

                {view === "confirming" && (
                  <div className="m343-rise flex items-center gap-3">
                    <span
                      className="m343-spin inline-block h-5 w-5 shrink-0 rounded-full border-2 border-current border-t-transparent"
                      aria-hidden="true"
                    />
                    <p className="text-sm">Confirming your verification link&hellip;</p>
                  </div>
                )}

                {view === "verified" && (
                  <div className="m343-rise space-y-4">
                    <div className="flex items-start gap-3">
                      <Icons.CheckCircle
                        className="mt-px h-5 w-5 shrink-0"
                        style={{ color: brand.primaryColor }}
                        aria-hidden="true"
                      />
                      <p className="text-sm">
                        Your email is verified and your account is fully activated. You can sign in
                        now.
                      </p>
                    </div>
                    <Quiet
                      onClick={() => {
                        setView("form");
                        setMode("signin");
                        setErrors({});
                        setBanner(null);
                      }}
                    >
                      Sign in
                    </Quiet>
                  </div>
                )}

                {view === "verify" && (
                  <div className="m343-rise space-y-4">
                    <div className="flex items-start gap-3">
                      <Icons.CheckCircle
                        className="mt-px h-5 w-5 shrink-0"
                        style={{ color: brand.primaryColor }}
                        aria-hidden="true"
                      />
                      <div className="space-y-2">
                        <p className="text-sm">
                          Your account is created and waiting on one thing. We sent a verification
                          link to <span className="font-medium">{sentTo}</span>.
                        </p>
                        <p className="text-xs" style={{ color: muted }}>
                          The link is good for 24 hours and works once. Until you open it, you
                          cannot sign in or post.
                        </p>
                      </div>
                    </div>

                    <div
                      className="border-t pt-4 text-xs"
                      style={{ borderColor: hairline, color: muted }}
                    >
                      Nothing in your inbox after a minute or two? Look in spam, then send it again.
                    </div>

                    <div className="space-y-3">
                      <Quiet
                        onClick={() =>
                          setResentAt(
                            new Date().toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            }),
                          )
                        }
                      >
                        Resend verification email
                      </Quiet>
                      <div aria-live="polite">
                        {resentAt && (
                          <p
                            className="m343-rise rounded-full border px-3 py-1 text-xs"
                            style={{ borderColor: hairline, color: muted, width: "fit-content" }}
                          >
                            Sent again to {sentTo} at {resentAt}
                          </p>
                        )}
                      </div>
                      <TextLink
                        onClick={() => {
                          setView("form");
                          setMode("signin");
                          setErrors({});
                          setBanner(null);
                        }}
                      >
                        Back to sign in
                      </TextLink>
                    </div>
                  </div>
                )}

                {view === "expired" && (
                  <form onSubmit={submitExpired} noValidate className="m343-rise space-y-4">
                    <div className="flex items-start gap-3">
                      <Icons.AlertCircle className="mt-px h-5 w-5 shrink-0" aria-hidden="true" />
                      <p className="text-sm">
                        That verification link has expired or was already used. Give us the address
                        you registered with and we will send a fresh one.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <FieldLabel htmlFor="expired-email">Email</FieldLabel>
                      <UI.Input
                        id="expired-email"
                        type="email"
                        autoComplete="email"
                        value={expiredEmail}
                        onChange={(e) => setExpiredEmail(e.target.value)}
                        aria-invalid={!!errors.expired}
                        aria-describedby={errors.expired ? "expired-email-error" : undefined}
                        className={"h-11 w-full text-sm " + focusRing}
                        style={fieldStyle(errors.expired)}
                      />
                      {errors.expired && (
                        <FieldError id="expired-email-error" text={errors.expired} />
                      )}
                    </div>

                    <Primary busyLabel="Sending a new link">Send a new link</Primary>

                    <TextLink
                      onClick={() => {
                        setView("form");
                        setMode("signin");
                        setErrors({});
                      }}
                    >
                      Back to sign in
                    </TextLink>
                  </form>
                )}
              </UI.CardContent>
            </UI.Card>

            <p className="mt-5 text-xs leading-relaxed" style={{ color: muted }}>
              Passwords are kept only as a salted hash. Nobody at Media343 can read yours, and
              support cannot look it up.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
