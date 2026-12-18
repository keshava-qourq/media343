// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";

const {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Textarea,
  Label,
  Badge,
  Avatar,
  Tabs,
  Stat,
  Empty,
} = UI;

const { ChevronRight, Clock, Trash, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const VIEWER = { name: "Amara Kehinde", handle: "amara.kehinde", role: "admin" };

const BORDER = "rgba(31,41,55,0.12)";
const TINT = "rgba(31,41,55,0.04)";

const REPORTS = [
  {
    id: "MOD-4821",
    kind: "post",
    status: "open",
    reason: "Targeted harassment",
    user: {
      name: "Nadia Oyelaran",
      handle: "nadia.oyelaran",
      since: "Mar 2025",
      followers: "1,842",
      history: "1 comment removed in the last 30 days",
    },
    content:
      "Everyone pile on @kyra.mbeki until she deletes. I have her work address if anyone wants it. #cleanup",
    posted: "15 Dec, 11:04",
    stats: "61 likes, 12 reposts",
    count: 3,
    reporter: "kyra.mbeki",
    note: "They are organising people to turn up where I work. I have asked them to stop twice.",
    age: "2 hours ago",
  },
  {
    id: "MOD-4817",
    kind: "comment",
    status: "open",
    reason: "Spam or scam",
    user: {
      name: "Link Farm Deals",
      handle: "linkfarm_deals",
      since: "Dec 2026",
      followers: "27",
      history: "No prior action",
    },
    content:
      "Free gift cards for the first 50 people who reply. DM me your sign-in details to claim. #giveaway",
    posted: "15 Dec, 08:17",
    stats: "0 likes, 0 reposts",
    count: 11,
    reporter: "ines.ferreira",
    note: "This exact comment is under four of my posts this morning.",
    age: "5 hours ago",
  },
  {
    id: "MOD-4809",
    kind: "post",
    status: "open",
    reason: "Graphic content",
    user: {
      name: "Ruarigh Quinn",
      handle: "ruarigh.quinn",
      since: "Jul 2026",
      followers: "604",
      history: "No prior action",
    },
    content: "Photos straight from the A9 crash site, nothing blurred out. #breaking",
    posted: "15 Dec, 03:40",
    stats: "9 likes, 2 reposts",
    count: 4,
    reporter: "sam.odhiambo",
    note: "Image attached to the post shows injured people. It came up in my feed with no warning.",
    age: "9 hours ago",
  },
  {
    id: "MOD-4802",
    kind: "account",
    status: "open",
    reason: "Impersonation",
    user: {
      name: "Media343 Support",
      handle: "media343.help",
      since: "Dec 2026",
      followers: "318",
      history: "No prior action",
    },
    content:
      "Bio: Official Media343 support desk. Reply here with your email and password and we will restore your account.",
    posted: "14 Dec, 19:22",
    stats: "Profile reported, not a single post",
    count: 7,
    reporter: "tomasz.wiatr",
    note: "This is not your support team. They replied to my post asking for my password.",
    age: "Yesterday",
  },
  {
    id: "MOD-4796",
    kind: "comment",
    status: "open",
    reason: "Harassment",
    user: {
      name: "Devon Achterberg",
      handle: "devon.achterberg",
      since: "Jan 2026",
      followers: "2,117",
      history: "Suspended 7 days in Aug 2026",
    },
    content: "Keep crying about the scoreboard. Nobody asked, nobody cares, delete the account.",
    posted: "14 Dec, 16:55",
    stats: "3 likes, 0 reposts",
    count: 1,
    reporter: "jules.bramante",
    note: "One rude reply. Posting it so someone else can judge it.",
    age: "Yesterday",
  },
  {
    id: "MOD-4788",
    kind: "post",
    status: "removed",
    reason: "Spam or scam",
    today: true,
    user: {
      name: "Bexley Frame",
      handle: "bexley.frame",
      since: "Nov 2026",
      followers: "89",
      history: "1 post removed today",
    },
    content:
      "Doubling every transfer sent to my wallet today only. Screenshots in the replies. #crypto",
    posted: "15 Dec, 07:02",
    stats: "4 likes, 1 repost",
    count: 6,
    reporter: "ines.ferreira",
    note: "Classic doubling scam, two of my followers replied to it.",
    age: "8 hours ago",
    outcome: "Removed at 09:12 by @amara.kehinde",
  },
  {
    id: "MOD-4771",
    kind: "account",
    status: "banned",
    reason: "Scam account",
    today: true,
    user: {
      name: "Coin Doubler Pro",
      handle: "coin.doubler.pro",
      since: "Dec 2026",
      followers: "12",
      history: "3 posts removed",
    },
    content:
      "Bio: Send 0.1 and receive 0.2 back within the hour. Verified by nobody, trusted by everyone.",
    posted: "13 Dec, 22:10",
    stats: "Profile reported, not a single post",
    count: 9,
    reporter: "hollis.arran",
    note: "Whole account exists to run the same scam.",
    age: "2 days ago",
    outcome: "Banned at 08:40 by @amara.kehinde, sessions ended",
  },
];

const INCOMING = [
  {
    id: "MOD-4826",
    kind: "comment",
    status: "open",
    reason: "Spam or scam",
    user: {
      name: "Jory van Helden",
      handle: "jory.vanhelden",
      since: "Oct 2026",
      followers: "441",
      history: "No prior action",
    },
    content:
      "Follow back circle, drop your handle below and I follow everyone in the thread #follow4follow",
    posted: "15 Dec, 14:28",
    stats: "2 likes, 0 reposts",
    count: 2,
    reporter: "ines.ferreira",
    note: "Same comment pasted under six posts in a row.",
    age: "4 minutes ago",
  },
  {
    id: "MOD-4825",
    kind: "post",
    status: "open",
    reason: "Targeted harassment",
    user: {
      name: "Teodora Lund",
      handle: "teodora.lund",
      since: "Feb 2026",
      followers: "7,320",
      history: "1 warning in Sep 2026",
    },
    content:
      "If anyone spots @hollis.arran in Lisbon this week, tell me exactly where. I want a word. #findhim",
    posted: "15 Dec, 14:20",
    stats: "212 likes, 31 reposts",
    count: 6,
    reporter: "hollis.arran",
    note: "Their followers are now messaging me about my location.",
    age: "12 minutes ago",
  },
];

const STATUS_WORD = {
  open: "Awaiting review",
  removed: "Content removed",
  suspended: "Suspended 7 days",
  banned: "Banned",
  dismissed: "Kept up",
};

const TAB_OF = {
  open: "open",
  removed: "actioned",
  suspended: "actioned",
  banned: "actioned",
  dismissed: "dismissed",
};

function actionCopy(key, r) {
  const who = "@" + r.user.handle;
  if (key === "remove")
    return {
      heading: "Remove this " + r.kind + "?",
      body:
        "It comes out of every feed, profile and search result, together with its likes and reposts. " +
        r.user.name +
        " keeps account access and this case closes as actioned.",
      confirm: "Remove " + r.kind,
      note: false,
      status: "removed",
      done: "Content removed",
    };
  if (key === "suspend")
    return {
      heading: "Suspend " + who + " for 7 days?",
      body: "They cannot sign in until 22 December. Every active session ends the moment you confirm, and their posts stay published.",
      confirm: "Suspend for 7 days",
      note: true,
      status: "suspended",
      done: "Account suspended",
    };
  if (key === "ban")
    return {
      heading: "Ban " + who + " permanently?",
      body: "Account access ends now, every active session is revoked, and they cannot sign in again. Use this when a suspension will not fix the behaviour.",
      confirm: "Ban account",
      note: true,
      status: "banned",
      done: "Account banned",
    };
  return {
    heading: "Keep this " + r.kind + " up?",
    body:
      "The content stays exactly where it is and the case closes with no action against " +
      who +
      ". The reporter is told the review is finished.",
    confirm: "Keep up and close",
    note: false,
    status: "dismissed",
    done: "Report dismissed",
  };
}

export default function Screen() {
  const navigate = useNavigate();
  const [reports, setReports] = React.useState(REPORTS);
  const [tab, setTab] = React.useState("open");
  const [selectedId, setSelectedId] = React.useState(null);
  const [pending, setPending] = React.useState(null);
  const [note, setNote] = React.useState("");
  const [noteError, setNoteError] = React.useState("");
  const [result, setResult] = React.useState(null);
  const [listState, setListState] = React.useState("ready");
  const [incoming, setIncoming] = React.useState(true);
  const [synced, setSynced] = React.useState("14:32");
  const timer = React.useRef(null);
  const confirmRef = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (pending && confirmRef.current) confirmRef.current.focus();
  }, [pending]);

  const clock = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const sync = (add) => {
    setListState("loading");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (add) {
        setReports((prev) => [...INCOMING, ...prev]);
        setIncoming(false);
      }
      setSynced(clock());
      setListState("ready");
    }, 700);
  };

  if (VIEWER.role !== "admin") {
    return (
      <main
        className="mx-auto w-full max-w-[800px] p-5"
        style={{ fontFamily: brand.fontBody, color: brand.accentColor }}
      >
        <h1 className="text-[30px] font-semibold tracking-tight">Moderation queue</h1>
        <Card className="mt-4" style={{ borderColor: BORDER }}>
          <CardContent className="space-y-3 p-5">
            <AlertCircle size={20} aria-hidden="true" />
            <h2 className="text-[16px] font-semibold">Reports are for administrators only</h2>
            <p className="text-[14px]" style={{ color: brand.neutralColor }}>
              Your account {"@" + VIEWER.handle} is a member account, so the queue stays closed to
              it. Ask an administrator to grant the moderation role, then sign in again.
            </p>
            <Button onClick={() => navigate("home")}>Back to home feed</Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const selected = reports.find((r) => r.id === selectedId) || null;
  const rows = reports.filter((r) => TAB_OF[r.status] === tab);
  const openRows = reports.filter((r) => r.status === "open");
  const decided = reports.filter((r) => r.today).length;

  const tabs = [
    { key: "open", label: "Open (" + openRows.length + ")" },
    {
      key: "actioned",
      label: "Actioned (" + reports.filter((r) => TAB_OF[r.status] === "actioned").length + ")",
    },
    {
      key: "dismissed",
      label: "Dismissed (" + reports.filter((r) => r.status === "dismissed").length + ")",
    },
  ];

  const items = rows.map((r) => ({
    id: r.id,
    title: r.content,
    subtitle: "@" + r.user.handle + " reported for " + r.reason.toLowerCase(),
    meta: r.id + ", " + r.count + " reports, " + r.age,
    badge: STATUS_WORD[r.status],
  }));

  const open = (id) => {
    setSelectedId(id);
    setPending(null);
    setResult(null);
    setNote("");
    setNoteError("");
  };

  const decide = () => {
    const copy = actionCopy(pending, selected);
    if (copy.note && note.trim().length < 4) {
      setNoteError("Write a short note so the next moderator can see why this was decided.");
      return;
    }
    setReports((prev) =>
      prev.map((r) =>
        r.id === selected.id
          ? {
              ...r,
              status: copy.status,
              today: true,
              outcome: copy.done + " at " + clock() + " by @" + VIEWER.handle,
            }
          : r,
      ),
    );
    setResult({
      id: selected.id,
      title: copy.done,
      handle: selected.user.handle,
      name: selected.user.name,
      status: copy.status,
      note: note.trim(),
    });
    setPending(null);
    setNote("");
    setNoteError("");
  };

  const nextOpen = openRows.find((r) => r.id !== (selected && selected.id));

  const text = (t) =>
    t.split(/(#[A-Za-z0-9_]+)/g).map((p, i) =>
      p.charAt(0) === "#" ? (
        <span key={i} style={{ color: brand.primaryColor, fontWeight: 600 }}>
          {p}
        </span>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      ),
    );

  const ghost = {
    borderColor: BORDER,
    backgroundColor: "transparent",
    color: brand.accentColor,
  };

  return (
    <main
      className="mx-auto w-full max-w-[800px] px-4 py-5"
      style={{ fontFamily: brand.fontBody, color: brand.accentColor }}
    >
      <style>{`
        @keyframes m343-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        .m343-in { animation: m343-in 200ms cubic-bezier(0.4,0,0.2,1); }
        .m343-focus:focus-visible { outline: 2px solid ${brand.accentColor}; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) { .m343-in { animation: none; } }
      `}</style>

      <header className="mb-5">
        <h1
          className="text-[30px] font-semibold tracking-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          Moderation queue
        </h1>
        <p className="mt-1 text-[14px]" style={{ color: brand.neutralColor }}>
          Reports from Media343 members, oldest decision first. Signed in as {"@" + VIEWER.handle},
          administrator.
        </p>
      </header>

      {!selected ? (
        <div className="space-y-4">
          <div
            className="flex rounded-[8px] border"
            style={{ borderColor: BORDER, fontVariantNumeric: "tabular-nums" }}
          >
            {[
              {
                l: "Open reports",
                v: String(openRows.length),
                h: "Across posts, comments and accounts",
              },
              { l: "Oldest waiting", v: "22h", h: "Case MOD-4796" },
              { l: "Decisions today", v: String(decided), h: "By you, since 08:00" },
            ].map((s, i) => (
              <div
                key={s.l}
                className="flex-1"
                style={{ borderLeft: i ? "1px solid " + BORDER : "none" }}
              >
                <Stat className="p-4" label={s.l} value={s.v} hint={s.h} />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
            <span
              className="flex items-center gap-2 text-[12px]"
              style={{ color: brand.neutralColor }}
            >
              <Clock size={12} aria-hidden="true" />
              Queue synced {synced}
              <button
                type="button"
                onClick={() => sync(false)}
                className="m343-focus rounded-full px-3 py-1 underline underline-offset-2 transition-colors duration-150"
                style={{ color: brand.primaryColor }}
              >
                Refresh
              </button>
            </span>
          </div>

          {incoming && tab === "open" ? (
            <div
              className="m343-in flex flex-wrap items-center justify-between gap-3 rounded-[8px] border p-4"
              style={{ borderColor: BORDER, backgroundColor: TINT }}
            >
              <p className="text-[14px]">
                2 reports arrived while this queue was open. They are not in the list below yet.
              </p>
              <Button
                onClick={() => sync(true)}
                style={{ backgroundColor: brand.primaryColor, color: "#ffffff" }}
              >
                Load the 2 new reports
              </Button>
            </div>
          ) : null}

          {rows.length === 0 && listState === "ready" ? (
            <Empty
              title={
                tab === "dismissed" ? "No reports kept up yet today" : "Nothing actioned yet today"
              }
              description={
                tab === "dismissed"
                  ? "When you decide a reported post breaks no rule, the case lands here with your note attached."
                  : "Removals, suspensions and bans you make today will be listed here with the time and your handle."
              }
              action={
                <Button variant="secondary" style={ghost} onClick={() => setTab("open")}>
                  Go to open reports
                </Button>
              }
            />
          ) : (
            <DataList
              items={items}
              layout="rows"
              searchable
              state={listState}
              emptyText="No report matches that handle or wording. Try a shorter search."
              actions={[{ key: "review", label: "Review" }]}
              onAction={(k, item) => open(item.id)}
              onItemClick={(item) => open(item.id)}
            />
          )}
        </div>
      ) : (
        <div
          className="m343-in space-y-4"
          onKeyDown={(e) => {
            if (e.key === "Escape" && pending) setPending(null);
          }}
        >
          <Button
            variant="secondary"
            style={ghost}
            onClick={() => {
              setSelectedId(null);
              setResult(null);
              setPending(null);
            }}
          >
            <ArrowLeft size={14} aria-hidden="true" /> Back to queue
          </Button>

          {result ? (
            <Card style={{ borderColor: BORDER }}>
              <CardContent className="space-y-3 p-5" aria-live="polite">
                <CheckCircle size={24} aria-hidden="true" />
                <h2 className="text-[16px] font-semibold">{result.title}</h2>
                <p className="text-[14px]" style={{ color: brand.neutralColor }}>
                  Case <span style={{ fontVariantNumeric: "tabular-nums" }}>{result.id}</span>{" "}
                  closed at {clock()} by {"@" + VIEWER.handle}.
                  {result.status === "removed"
                    ? " The content is gone from feeds, profiles and search."
                    : null}
                  {result.status === "suspended"
                    ? " " + result.name + " is signed out of every device until 22 December."
                    : null}
                  {result.status === "banned"
                    ? " " + result.name + " is signed out of every device and cannot sign in again."
                    : null}
                  {result.status === "dismissed"
                    ? " The content stays published and the reporter has been told."
                    : null}
                </p>
                {result.note ? (
                  <p
                    className="rounded-[8px] border p-4 text-[14px]"
                    style={{ borderColor: BORDER, backgroundColor: TINT }}
                  >
                    Audit note: {result.note}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2 pt-1">
                  {nextOpen ? (
                    <Button
                      onClick={() => open(nextOpen.id)}
                      style={{ backgroundColor: brand.primaryColor, color: "#ffffff" }}
                    >
                      Review next report
                    </Button>
                  ) : null}
                  <Button
                    variant="secondary"
                    style={ghost}
                    onClick={() => {
                      setSelectedId(null);
                      setResult(null);
                    }}
                  >
                    Back to queue
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card style={{ borderColor: BORDER }}>
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-[16px]" style={{ fontVariantNumeric: "tabular-nums" }}>
                    Case {selected.id}
                  </CardTitle>
                  <Badge
                    className="rounded-full"
                    style={{ backgroundColor: TINT, color: brand.accentColor, borderColor: BORDER }}
                  >
                    {STATUS_WORD[selected.status]}
                  </Badge>
                </div>
                <CardDescription className="text-[14px]">
                  Reported {selected.kind}, {selected.count} separate reports, first one{" "}
                  {selected.age.toLowerCase()}.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5 p-5 pt-0">
                <section className="space-y-2">
                  <h3
                    className="text-[12px] font-semibold uppercase tracking-wide"
                    style={{ color: brand.neutralColor }}
                  >
                    Reported {selected.kind}
                  </h3>
                  <figure
                    className="rounded-[8px] border p-4"
                    style={{ borderColor: BORDER, backgroundColor: TINT }}
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <Avatar name={selected.user.name} />
                      <span className="text-[14px] font-medium">{selected.user.name}</span>
                      <span className="text-[12px]" style={{ color: brand.neutralColor }}>
                        {"@" + selected.user.handle}
                      </span>
                    </div>
                    <blockquote className="text-[16px] leading-relaxed">
                      {text(selected.content)}
                    </blockquote>
                    <figcaption
                      className="mt-3 text-[12px]"
                      style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
                    >
                      Posted {selected.posted}. {selected.stats}.
                    </figcaption>
                  </figure>
                  {selected.kind !== "account" ? (
                    <Button
                      variant="secondary"
                      style={ghost}
                      onClick={() => navigate("post-detail")}
                    >
                      Open the {selected.kind} in context{" "}
                      <ChevronRight size={14} aria-hidden="true" />
                    </Button>
                  ) : null}
                </section>

                <div style={{ borderTop: "1px solid " + BORDER }} />

                <section className="space-y-2">
                  <h3
                    className="text-[12px] font-semibold uppercase tracking-wide"
                    style={{ color: brand.neutralColor }}
                  >
                    Why it was reported
                  </h3>
                  <p className="text-[14px] font-medium">{selected.reason}</p>
                  <p className="text-[14px] leading-relaxed">&ldquo;{selected.note}&rdquo;</p>
                  <p className="text-[12px]" style={{ color: brand.neutralColor }}>
                    Reported by {"@" + selected.reporter} and {selected.count - 1} others. Repeat
                    reports from the same member are folded into this case.
                  </p>
                </section>

                <div style={{ borderTop: "1px solid " + BORDER }} />

                <section className="space-y-2">
                  <h3
                    className="text-[12px] font-semibold uppercase tracking-wide"
                    style={{ color: brand.neutralColor }}
                  >
                    Reported account
                  </h3>
                  <dl
                    className="grid grid-cols-3 gap-y-2 text-[14px]"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    <dt style={{ color: brand.neutralColor }}>Handle</dt>
                    <dd className="col-span-2">{"@" + selected.user.handle}</dd>
                    <dt style={{ color: brand.neutralColor }}>Member since</dt>
                    <dd className="col-span-2">{selected.user.since}</dd>
                    <dt style={{ color: brand.neutralColor }}>Followers</dt>
                    <dd className="col-span-2">{selected.user.followers}</dd>
                    <dt style={{ color: brand.neutralColor }}>Earlier action</dt>
                    <dd className="col-span-2">{selected.user.history}</dd>
                  </dl>
                  <Button variant="secondary" style={ghost} onClick={() => navigate("profile")}>
                    View public profile
                  </Button>
                </section>

                <div style={{ borderTop: "1px solid " + BORDER }} />

                <section className="space-y-3">
                  <h3 className="text-[16px] font-semibold">Your decision</h3>
                  {selected.status !== "open" ? (
                    <p className="text-[14px]" style={{ color: brand.neutralColor }}>
                      This case is already closed. {selected.outcome}.
                    </p>
                  ) : pending ? (
                    <div
                      className="m343-in space-y-3 rounded-[8px] border p-4"
                      style={{ borderColor: brand.accentColor }}
                      role="group"
                      aria-label="Confirm decision"
                    >
                      <h4 className="text-[16px] font-semibold">
                        {actionCopy(pending, selected).heading}
                      </h4>
                      <p
                        className="text-[14px] leading-relaxed"
                        style={{ color: brand.neutralColor }}
                      >
                        {actionCopy(pending, selected).body}
                      </p>
                      {actionCopy(pending, selected).note ? (
                        <div className="space-y-1">
                          <Label htmlFor="mod-note">Note for the audit log</Label>
                          <Textarea
                            id="mod-note"
                            rows={2}
                            value={note}
                            onChange={(e) => {
                              setNote(e.target.value);
                              if (noteError) setNoteError("");
                            }}
                            aria-invalid={noteError ? "true" : undefined}
                            aria-describedby={noteError ? "mod-note-error" : undefined}
                            style={{ borderColor: noteError ? brand.accentColor : BORDER }}
                          />
                          {noteError ? (
                            <p
                              id="mod-note-error"
                              className="flex items-center gap-2 text-[12px] font-medium"
                            >
                              <AlertCircle size={12} aria-hidden="true" /> {noteError}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          ref={confirmRef}
                          onClick={decide}
                          style={{ backgroundColor: brand.accentColor, color: "#ffffff" }}
                        >
                          {actionCopy(pending, selected).confirm}
                        </Button>
                        <Button
                          variant="secondary"
                          style={ghost}
                          onClick={() => {
                            setPending(null);
                            setNoteError("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selected.kind !== "account" ? (
                        <Button
                          className="w-full sm:w-auto"
                          onClick={() => setPending("remove")}
                          style={{ backgroundColor: brand.primaryColor, color: "#ffffff" }}
                        >
                          <Trash size={14} aria-hidden="true" /> Remove this {selected.kind}
                        </Button>
                      ) : null}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          style={ghost}
                          onClick={() => setPending("suspend")}
                        >
                          Suspend for 7 days
                        </Button>
                        <Button variant="secondary" style={ghost} onClick={() => setPending("ban")}>
                          Ban account
                        </Button>
                        <Button
                          variant="secondary"
                          style={ghost}
                          onClick={() => setPending("dismiss")}
                        >
                          Keep up, no rule broken
                        </Button>
                      </div>
                      <p className="text-[12px]" style={{ color: brand.neutralColor }}>
                        Suspending or banning ends every active session for that account straight
                        away.
                      </p>
                    </div>
                  )}
                </section>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </main>
  );
}
