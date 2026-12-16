// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataForm, DataList } from "@/blocks";

const { Button, Switch, Badge, Avatar, Separator, Tabs, Empty } = UI;

const { Check, X, User, Users, FileText, Clock, AlertCircle, CheckCircle, MoreHorizontal } = Icons;

const FG = brand.accentColor; // #1f2937 ink for text
const MUTED = brand.neutralColor; // #6b7280 secondary
const PRIMARY = brand.primaryColor; // #374151 the one accent
const LINE = "rgba(31,41,55,0.12)"; // hairline
const TINT = "rgba(55,65,81,0.045)"; // one surface level up

const INITIAL_NOTIFS = [
  {
    id: 11,
    type: "reply",
    name: "Priya Raghavan",
    handle: "priyar",
    time: "12 min",
    unread: true,
    quote: "The 7:40 ferry is the only one that still has deck seating. Worth the early start.",
    target: "post-detail",
  },
  {
    id: 10,
    type: "like",
    name: "Tomás Herrera",
    handle: "tomasherrera",
    time: "40 min",
    unread: true,
    quote: "Three months in and the #sourdough finally holds its shape.",
    target: "post-detail",
  },
  {
    id: 9,
    type: "follow",
    name: "Lena Brandt",
    handle: "lenabrandt",
    time: "1 hr",
    unread: true,
    target: "profile",
  },
  {
    id: 8,
    type: "reply",
    name: "Kwame Mensah",
    handle: "kwamemensah",
    time: "3 hr",
    unread: false,
    quote: "Same here. The 2019 edition fixes the index, the first print does not.",
    target: "post-detail",
  },
  {
    id: 7,
    type: "like",
    name: "Yuki Tanaka",
    handle: "yukitanaka",
    time: "5 hr",
    unread: false,
    quote: "Harbour notes, 2am, nobody around but the gulls. #latenight",
    target: "post-detail",
  },
  {
    id: 6,
    type: "follow",
    name: "Marta Nowak",
    handle: "martanowak",
    time: "Yesterday",
    unread: false,
    target: "profile",
  },
  {
    id: 5,
    type: "reply",
    name: "Ewan Fraser",
    handle: "ewanfraser",
    time: "Yesterday",
    unread: false,
    quote: "Did you ever get the lens cap back from the tram depot?",
    target: "post-detail",
  },
  {
    id: 4,
    type: "like",
    name: "Aisha Noor",
    handle: "aishanoor",
    time: "13 Dec",
    unread: false,
    quote: "You reposted: four years of harbour rebuild in one photo set.",
    target: "post-detail",
  },
];

const INCOMING = [
  {
    type: "follow",
    name: "Daniel Oyelaran",
    handle: "danieloye",
    time: "Just now",
    target: "profile",
  },
  {
    type: "like",
    name: "Sofia Lindqvist",
    handle: "sofialind",
    time: "Just now",
    target: "post-detail",
    quote: "Three months in and the #sourdough finally holds its shape.",
  },
];

const INITIAL_BLOCKED = [
  { id: "b1", name: "Rhys Patel", handle: "rhyspatel", since: "Blocked 2 Dec 2026" },
  { id: "b2", name: "Noon Deals", handle: "noondeals", since: "Blocked 18 Nov 2026" },
  { id: "b3", name: "Greta Vos", handle: "gretavos", since: "Blocked 4 Oct 2026" },
];

const EMAIL_FIELDS = [
  { key: "email_enabled", label: "Email me about activity", type: "switch" },
  { key: "on_follow", label: "New followers", type: "switch" },
  { key: "on_like", label: "Likes on my posts", type: "switch" },
  { key: "on_reply", label: "Replies to my posts and comments", type: "switch" },
  {
    key: "cadence",
    label: "How often",
    type: "select",
    options: ["As it happens", "Once a day", "Once a week"],
  },
];

const VERB = { follow: "followed you", like: "liked your post", reply: "replied to you" };

export default function Screen() {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState("activity");
  const [filter, setFilter] = React.useState("all");
  const [notifs, setNotifs] = React.useState(INITIAL_NOTIFS);
  const [blocked, setBlocked] = React.useState(INITIAL_BLOCKED);
  const [status, setStatus] = React.useState("ready");
  const [attempts, setAttempts] = React.useState(0);
  const [menuId, setMenuId] = React.useState(null);
  const [confirmId, setConfirmId] = React.useState(null);
  const [notice, setNotice] = React.useState("");
  const [sync, setSync] = React.useState({ stale: true, at: "14:32" });

  React.useEffect(() => {
    if (status !== "loading") return;
    const t = setTimeout(() => {
      if (attempts % 2 === 1) {
        const src = INCOMING[Math.floor(attempts / 2) % INCOMING.length];
        setNotifs((cur) => [{ ...src, id: 100 + attempts, unread: true, isNew: true }, ...cur]);
        setSync({ stale: false, at: "now" });
        setStatus("ready");
      } else {
        setStatus("error");
      }
    }, 700);
    return () => clearTimeout(t);
  }, [status, attempts]);

  const refresh = () => {
    setAttempts((a) => a + 1);
    setStatus("loading");
  };
  const unread = notifs.filter((n) => n.unread).length;
  const counts = {
    all: notifs.length,
    follow: notifs.filter((n) => n.type === "follow").length,
    like: notifs.filter((n) => n.type === "like").length,
    reply: notifs.filter((n) => n.type === "reply").length,
    unread,
  };
  const shown = notifs.filter(
    (n) => filter === "all" || (filter === "unread" ? n.unread : n.type === filter),
  );

  const open = (n) => {
    setNotifs((cur) => cur.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
    navigate(n.target);
  };
  const markAll = () => {
    setNotifs((cur) => cur.map((x) => ({ ...x, unread: false })));
    setNotice("All activity marked as read.");
  };
  const block = (n) => {
    setBlocked((cur) => [
      { id: "b" + n.id, name: n.name, handle: n.handle, since: "Blocked just now" },
      ...cur,
    ]);
    setNotifs((cur) => cur.filter((x) => x.handle !== n.handle));
    setMenuId(null);
    setConfirmId(null);
    setNotice("@" + n.handle + " is blocked. Their activity no longer reaches you.");
  };
  const unblock = (item) => {
    setBlocked((cur) => cur.filter((b) => b.id !== item.id));
    setNotice(
      "@" + item.subtitle.replace("@", "") + " is unblocked. You will see their posts again.",
    );
  };

  const ring = { "--tw-ring-color": PRIMARY };
  const focus = "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const pill = (key, label, n) => {
    const on = filter === key;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={on}
        onClick={() => setFilter(key)}
        style={{
          ...ring,
          backgroundColor: on ? PRIMARY : "transparent",
          color: on ? brand.backgroundColor : FG,
          borderColor: on ? PRIMARY : LINE,
          transition: "background-color 150ms cubic-bezier(0.4,0,0.2,1)",
        }}
        className={"h-11 rounded-full border px-4 text-sm " + focus}
      >
        {label} <span style={{ color: on ? "rgba(255,255,255,0.75)" : MUTED }}>{n}</span>
      </button>
    );
  };

  return (
    <div
      className="mx-auto w-full max-w-[800px] px-4 py-5"
      style={{
        fontFamily: brand.fontBody,
        color: FG,
        backgroundColor: brand.backgroundColor,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <style>{`@keyframes rowIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
      @media (prefers-reduced-motion: reduce){*{animation:none !important;transition:none !important}}`}</style>

      <header className="mb-5">
        <h1
          className="text-[30px] font-semibold leading-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          Notifications
        </h1>
        <p className="mt-2 text-base" style={{ color: MUTED }}>
          {unread > 0
            ? unread + " unread from people on Media343."
            : "Nothing unread. You are caught up."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs" style={{ color: MUTED }}>
          <span>
            {sync.stale
              ? "Showing activity cached at " + sync.at + "."
              : "Updated " + sync.at + "."}
          </span>
          <button
            type="button"
            onClick={refresh}
            disabled={status === "loading"}
            style={ring}
            className={"h-11 rounded-full border px-4 text-sm disabled:opacity-60 " + focus}
            aria-label="Check for new activity"
          >
            {status === "loading" ? "Checking." : "Check for new activity"}
          </button>
        </div>
      </header>

      <Tabs
        tabs={[
          { key: "activity", label: "Activity" },
          { key: "email", label: "Email" },
          { key: "blocked", label: "Blocked accounts" },
        ]}
        active={tab}
        onChange={setTab}
      />

      <div aria-live="polite" className="mt-4">
        {notice && (
          <div
            className="flex items-start gap-3 rounded-[8px] border p-3 text-sm"
            style={{
              borderColor: LINE,
              backgroundColor: TINT,
              animation: "rowIn 200ms cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            <CheckCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
              style={{ color: PRIMARY }}
            />
            <p className="flex-1">{notice}</p>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss message"
              style={ring}
              className={"rounded-full p-1 " + focus}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {tab === "activity" && (
        <section className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Recent activity</h2>
            <button
              type="button"
              onClick={markAll}
              disabled={unread === 0}
              style={ring}
              className={"h-11 rounded-full px-4 text-sm disabled:opacity-50 " + focus}
            >
              Mark all as read
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {pill("all", "All", counts.all)}
            {pill("unread", "Unread", counts.unread)}
            {pill("follow", "Follows", counts.follow)}
            {pill("like", "Likes", counts.like)}
            {pill("reply", "Replies", counts.reply)}
          </div>

          {status === "error" && (
            <div className="mt-4 rounded-[12px] border p-5" style={{ borderColor: FG }}>
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-semibold">New activity did not load</h3>
                  <p className="mt-2 text-sm" style={{ color: MUTED }}>
                    The connection dropped while Media343 was fetching your notifications.
                    Everything below is still the activity from {sync.at}.
                  </p>
                  <button
                    type="button"
                    onClick={refresh}
                    style={{ ...ring, backgroundColor: PRIMARY, color: brand.backgroundColor }}
                    className={"mt-3 h-11 rounded-full px-4 text-sm " + focus}
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {status === "loading" && (
            <ol className="mt-4" aria-label="Loading activity">
              {[0, 1, 2].map((i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 border-b py-4"
                  style={{ borderColor: LINE }}
                >
                  <div
                    className="h-10 w-10 animate-pulse rounded-full"
                    style={{ backgroundColor: TINT }}
                  />
                  <div className="flex-1 space-y-2">
                    <div
                      className="h-3 w-1/2 animate-pulse rounded-full"
                      style={{ backgroundColor: TINT }}
                    />
                    <div
                      className="h-3 w-3/4 animate-pulse rounded-full"
                      style={{ backgroundColor: TINT }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          )}

          {status !== "loading" && shown.length === 0 && (
            <div className="mt-4">
              <Empty
                title={notifs.length === 0 ? "No activity yet" : "Nothing under this filter"}
                description={
                  notifs.length === 0
                    ? "Follows, likes and replies land here. Follow a few accounts and your first notification will not be far off."
                    : "Nothing matches " +
                      filter +
                      " right now. Switch back to all activity to see everything."
                }
                action={
                  notifs.length === 0 ? (
                    <Button onClick={() => navigate("home")}>Go to home feed</Button>
                  ) : (
                    <Button variant="secondary" onClick={() => setFilter("all")}>
                      Show all activity
                    </Button>
                  )
                }
              />
            </div>
          )}

          {status !== "loading" && shown.length > 0 && (
            <ol className="relative mt-4">
              <span
                aria-hidden="true"
                className="absolute left-5 top-4 bottom-4 w-px"
                style={{ backgroundColor: LINE }}
              />
              {shown.map((n) => {
                const Icon = n.type === "follow" ? Users : n.type === "like" ? Check : FileText;
                return (
                  <li
                    key={n.id}
                    className="relative border-b"
                    style={{
                      borderColor: LINE,
                      animation: n.isNew ? "rowIn 300ms cubic-bezier(0.4,0,0.2,1)" : undefined,
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setMenuId(null);
                        setConfirmId(null);
                      }
                    }}
                  >
                    <div
                      className="flex items-start gap-3 py-4"
                      style={{ backgroundColor: n.unread ? TINT : "transparent" }}
                    >
                      <span
                        className="relative shrink-0 rounded-full"
                        style={{ backgroundColor: brand.backgroundColor }}
                      >
                        <Avatar name={n.name} className="h-10 w-10" />
                        <span
                          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border"
                          style={{ borderColor: LINE, backgroundColor: brand.backgroundColor }}
                        >
                          <Icon className="h-3 w-3" aria-hidden="true" style={{ color: PRIMARY }} />
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => open(n)}
                        style={ring}
                        className={"flex-1 rounded-[8px] px-2 py-1 text-left " + focus}
                      >
                        <span className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-semibold">{n.name}</span>
                          <span className="text-xs" style={{ color: MUTED }}>
                            @{n.handle}
                          </span>
                          <span className="text-sm">{VERB[n.type]}</span>
                        </span>
                        {n.quote && (
                          <span
                            className="mt-2 block border-l pl-3 text-sm"
                            style={{ borderColor: LINE, color: MUTED }}
                          >
                            {n.quote}
                          </span>
                        )}
                        <span
                          className="mt-2 flex items-center gap-2 text-xs"
                          style={{ color: MUTED }}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {n.time}
                          {n.unread && <Badge>New</Badge>}
                        </span>
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          aria-label={"Options for " + n.name}
                          aria-expanded={menuId === n.id}
                          onClick={() => {
                            setMenuId(menuId === n.id ? null : n.id);
                            setConfirmId(null);
                          }}
                          style={ring}
                          className={
                            "flex h-11 w-11 items-center justify-center rounded-full " + focus
                          }
                        >
                          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                        </button>
                        {menuId === n.id && (
                          <div
                            className="absolute right-0 top-12 z-10 w-64 rounded-[12px] border p-2.5 shadow-lg"
                            style={{ borderColor: LINE, backgroundColor: brand.backgroundColor }}
                          >
                            {confirmId === n.id ? (
                              <div className="space-y-3">
                                <p className="text-sm">
                                  Block @{n.handle}? They cannot follow you or interact with your
                                  posts, and neither of you sees the other.
                                </p>
                                <div className="flex gap-2">
                                  <Button size="sm" onClick={() => block(n)}>
                                    Block @{n.handle}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setConfirmId(null)}
                                  >
                                    Keep following
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <ul className="text-sm">
                                <li>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setMenuId(null);
                                      navigate("profile");
                                    }}
                                    style={ring}
                                    className={
                                      "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2.5 text-left " +
                                      focus
                                    }
                                  >
                                    <User className="h-4 w-4" aria-hidden="true" />
                                    View profile
                                  </button>
                                </li>
                                <li>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmId(n.id)}
                                    style={ring}
                                    className={
                                      "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2.5 text-left " +
                                      focus
                                    }
                                  >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                    Block @{n.handle}
                                  </button>
                                </li>
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}

      {tab === "email" && (
        <section className="mt-4">
          <h2 className="text-base font-semibold">Email notifications</h2>
          <p className="mt-2 text-sm" style={{ color: MUTED }}>
            In-app notifications always arrive. Email is yours to switch off. Media343 has no mobile
            push in this version.
          </p>
          <div className="mt-4 rounded-[12px] border p-5" style={{ borderColor: LINE }}>
            <DataForm
              fields={EMAIL_FIELDS}
              defaultValues={{
                email_enabled: true,
                on_follow: true,
                on_like: false,
                on_reply: true,
                cadence: "Once a day",
              }}
              submitLabel="Save email preferences"
              successMessage="Saved. New follows and replies will reach your inbox once a day."
              onSubmit={() => setNotice("Email preferences saved.")}
            />
          </div>
        </section>
      )}

      {tab === "blocked" && (
        <section className="mt-4">
          <h2 className="text-base font-semibold">Blocked accounts</h2>
          <p className="mt-2 text-sm" style={{ color: MUTED }}>
            {blocked.length} blocked. They cannot follow you or interact with your posts, and their
            activity stays out of this list.
          </p>
          <div className="mt-4">
            <DataList
              items={blocked.map((b) => ({
                id: b.id,
                title: b.name,
                subtitle: "@" + b.handle,
                meta: b.since,
                badge: "Blocked",
              }))}
              searchable
              state={blocked.length ? "ready" : "empty"}
              emptyText="You have not blocked anyone. Block an account from the options menu on any notification or profile."
              actions={[{ key: "unblock", label: "Unblock" }]}
              onAction={(key, item) => {
                if (key === "unblock") unblock(item);
              }}
              onItemClick={() => navigate("profile")}
            />
          </div>
          <div className="mt-5">
            <Separator />
          </div>
          <p className="mt-4 text-xs" style={{ color: MUTED }}>
            Blocking only changes what you see. Reports are handled by administrators in the
            moderation queue.
          </p>
          <button
            type="button"
            onClick={() => navigate("moderation")}
            style={ring}
            className={"mt-2 h-11 rounded-full border px-4 text-sm " + focus}
          >
            Open moderation queue
          </button>
        </section>
      )}
    </div>
  );
}
