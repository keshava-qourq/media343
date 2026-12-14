# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK · approved · source: requirements:technology-stack

Product-owner-approved stack: FastAPI backend, PostgreSQL database, React frontend, hosted on AWS.

Backend: FastAPI 0.115 — async Python framework suited to standard CRUD web requests (register, post, follow, like, reply, report, admin actions) and to fanning out notifications and talking to email/image storage without stalling; leaves room for future AI content filtering. Cloud: AWS — hosts the app and provides S3 object storage for images plus global data centres and a CDN for fast worldwide image delivery, pay-for-what-you-use. Database: PostgreSQL 16 — relational model fits users/follows/likes/replies/reports/blocks, keeps counts and bans consistent, supports native hashtag/keyword search, scales to small-to-moderate audience. Frontend: React 19 — handles a busy, constantly-updating UI (feed, likes, threaded replies, reposts, notification tray), responsive across mobile and desktop browsers (web-only delivery), widest developer pool.

### REQ-SERVICES · approved · source: requirements:services

Five approved runtime services back file storage, email, search, caching and background queueing.

File storage: Amazon S3 (saas; env AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, S3_BUCKET) for post images and avatars, served globally and cheaply. Email: SendGrid (saas; env SENDGRID_API_KEY) for verification links and optional follower/like/reply alerts, for inbox deliverability at global sign-up scale. Search: Meilisearch (container getmeili/meilisearch:v1.10.3) for fast, typo-tolerant post/hashtag and people search beyond what the database search could match as content grows. Cache: Redis (container redis:7-alpine) to keep home/explore feeds fast and to back rate-limiting against spam/abuse. Queue: Redis-as-queue (container redis:7-alpine) to process verification/notification emails and follower/like/reply fan-out in the background, off the request path. Full API key/env list: AWS_ACCESS_KEY_ID, AWS_REGION, AWS_SECRET_ACCESS_KEY, REDIS_URL, S3_BUCKET, SENDGRID_API_KEY.

### REQ-SCOPE · approved · source: requirements:scope

V1 is a lightweight, free, web-only social app covering registration, posting, following, feeds, interactions, notifications and basic moderation.

In scope: email & password self-registration; editable public profile (@handle, display name, bio, avatar); short text posts with optional images; editing/deleting own posts; one-way follow/unfollow; reverse-chronological home feed; liking; threaded comments/replies; reposts/shares; hashtags; viewing public profiles; Amazon S3 image storage; 13+ self-attestation at sign-up. Out of scope — explicitly not to be designed or built: short video posting/hosting; direct 1:1 messaging; automatic AI content filtering/scanning; under-13/parental-consent (COPPA) flows; native mobile apps and mobile push notifications.

### REQ-FEAT-SIGNIN · approved · source: requirements:functional:sign-in-accounts

Covers account creation, age self-attestation, email verification, and secure sign-in/sign-out.

Register with email and password: unique well-formed email + password meeting strength rules creates an unverified account; duplicate email, blank field, malformed email or weak password rejected with clear validation. Confirm minimum age at sign-up: visitor must confirm 13+ to complete registration; attestation recorded when confirmed. Verify email address: unique verification link emailed on registration; valid unexpired link marks account verified; expired/used link rejected with resend option. Sign in and sign out: verified users sign in to reach home feed and can sign out; incorrect credentials refused with a generic message that does not reveal which field was wrong.

**Related:** NFR-001, NFR-002, NFR-003

### REQ-FEAT-PROFILE · approved · source: requirements:functional:your-profile

Covers editing one's own public profile and viewing others' public profiles.

Edit my public profile: users set/edit @handle, display name, bio and avatar within limits; changes visible to all viewers; handles must be unique with allowed characters; avatar stored in Amazon S3. View a public profile: anyone can view @handle, display name, bio, avatar, follower/following counts and posts newest-first; posts/interactions hidden where a block exists between viewer and profile owner.

### REQ-FEAT-POSTS · approved · source: requirements:functional:posts-hashtags

Covers creating, editing, deleting posts with optional images, and hashtag tagging/discovery.

Create a short text post: signed-in users publish text within character limit, optional image (allowed type/size) stored in S3; author and timestamp attached; appears on profile and followers' feeds; empty/over-limit posts rejected; no video attachments. Edit my own post: author can edit text/image within creation limits, update reflected everywhere and marked edited; no edit option shown for others' posts. Delete my own post: author deletes own post after confirmation, removing it plus its likes/reposts from profile, feeds and search; no delete option for others' posts (reserved to admins). Tag posts with hashtags: hashtags become clickable links; hashtag page lists matching public posts reverse-chronologically.

### REQ-FEAT-FEEDS · approved · source: requirements:functional:following-feeds

Covers follow/unfollow, the reverse-chronological home feed, and explore/search.

Follow and unfollow accounts: users follow any public, non-blocked account, updating follow lists/counts and bringing future posts into the home feed; unfollowing removes the account's posts from the feed. Reverse-chronological home feed: shows followed accounts' posts/reposts strictly newest first, no algorithmic ranking; empty-state prompt when nothing to show; blocked accounts excluded. Explore and search: browse recent public posts independent of follows; search matching posts by text/hashtag and people by @handle/display name; clear no-results message when nothing matches.

### REQ-FEAT-INTERACTIONS · approved · source: requirements:functional:post-interactions

Covers liking, threaded comments/replies, and reposting.

Like and unlike a post: liking increases count and records the like; author may be notified; unliking decreases count. Comment and reply in threads: users comment and reply as nested threaded replies within length limits; relevant author may be notified; authors can delete their own comments/replies, removing them from the thread. Repost and undo repost: reposting shows the post in the reposter's followers' feeds attributed as reposted-by, increasing original's repost count; undoing removes it from feeds and decreases the count.

### REQ-FEAT-NOTIFICATIONS · approved · source: requirements:functional:notifications

Covers in-app activity notifications and optional email notification preferences.

In-app activity notifications: notify on new follow, like, or reply to post/comment; list shows who caused each notification and what it relates to, marks read, and excludes notifications from blocked users. Control email notifications: users opt in/out in settings, preference applies to future events; when enabled, a notifiable event also sends an email; no mobile push notifications offered.

### REQ-FEAT-MODERATION · approved · source: requirements:functional:safety-moderation

Covers user blocking, reporting, the admin review queue, and content removal/account suspension or bans.

Block and unblock a user: blocking stops following/interaction and hides both users' posts/notifications from each other; unblocking restores normal visibility/interaction. Report a post or account: users submit a reason-based report, recorded and queued for admin review with confirmation; duplicate reports on the same target acknowledged without creating a new open report. Admin review queue: administrators see reports with reported content, reporter's reason and reported user; non-admins denied access. Remove content and suspend or ban: administrators remove reported posts/comments from all feeds/profiles/search and resolve the report; can suspend or ban a user, restricting access, ending active sessions, and preventing sign-in while restricted.

**Related:** NFR-005, NFR-006

### REQ-FEAT-PLATFORM · approved · source: requirements:functional:using-the-app

Covers delivery as a responsive, mobile/desktop web app that is free to use with no payments, subscriptions or ads.

Responsive web app: delivered as a responsive, mobile-friendly web application usable on mobile and desktop browsers; all core actions work without a native app. Free to use: all features available without payment; users are never asked to pay, subscribe, or shown ads while completing core actions such as posting, following and interacting.

**Related:** NFR-011, NFR-012

### NFR-001 · approved · source: requirements:NFR-001

Security — passwords stored only as a salted hash, never in plain text or reversible form.

Passwords are never displayed or retrievable in readable form, including in admin or support views.

**Related:** REQ-FEAT-SIGNIN

### NFR-002 · approved · source: requirements:NFR-002

Security — sessions end when expected: idle expiry, explicit sign-out, and suspension/ban all end active sessions.

A signed-in session expires after a configured idle period and requires re-authentication; signing out immediately ends the session; suspending or banning an account ends its active sessions and blocks sign-in while the restriction applies.

**Related:** REQ-FEAT-SIGNIN

### NFR-003 · approved · source: requirements:NFR-003

Security — failed sign-in returns a generic message that does not reveal whether the email or password was wrong.

Applies to all sign-in failures regardless of which credential was incorrect.

**Related:** REQ-FEAT-SIGNIN

### NFR-004 · approved · source: requirements:NFR-004

Security — rate limiting on open endpoints to blunt spam and abuse.

Registration, posting and interaction requests are rate-limited because sign-up is free and open to the public.

### NFR-005 · approved · source: requirements:NFR-005

Security — moderation tools (review interface, remove/suspend/ban actions) restricted to administrators.

Any non-admin attempt to reach the moderation interface or its actions is denied.

**Related:** REQ-FEAT-MODERATION

### NFR-006 · approved · source: requirements:NFR-006

Privacy — blocks hide users from each other everywhere in the app.

Applies to profiles, the home feed, explore and the notifications list — neither blocked party sees the other's posts, interactions or notifications anywhere.

**Related:** REQ-FEAT-PROFILE, REQ-FEAT-FEEDS, REQ-FEAT-MODERATION

### NFR-007 · approved · source: requirements:NFR-007

Performance — home and explore feeds stay fast under load via cached results.

Feeds are read far more often than they change; caching keeps scrolling fast and reduces load on the database as the audience grows.

**Related:** REQ-FEAT-FEEDS

### NFR-008 · approved · source: requirements:NFR-008

Performance — emails and notification fan-out are processed in the background, off the request path.

Verification/notification emails and new-follower/like/reply alert fan-out do not block the user after an action.

**Related:** REQ-FEAT-NOTIFICATIONS

### NFR-009 · approved · source: requirements:NFR-009

Performance — post images and avatars served quickly to a global audience via a CDN.

Images are not served from the app server or database directly.

**Related:** REQ-FEAT-POSTS, REQ-FEAT-PROFILE

### NFR-010 · approved · source: requirements:NFR-010

Usability — search is fast and typo-tolerant for posts, @handles and display names.

Applies to both post/hashtag search and people search.

**Related:** REQ-FEAT-FEEDS

### NFR-011 · approved · source: requirements:NFR-011

Compatibility — all core screens adapt to mobile and desktop browsers; no native mobile app is provided.

Layout and usability are maintained across small and large screens in-browser.

**Related:** REQ-FEAT-PLATFORM

### NFR-012 · approved · source: requirements:NFR-012

Scalability — sized for a small-to-moderate, broadly global audience at launch without needing redesign.

Reflects the lightweight delivery scope chosen for v1.

**Related:** REQ-FEAT-PLATFORM

### NFR-013 · approved · source: requirements:NFR-013

Compliance (accepted risk) — minimum age of 13 enforced only by self-attestation, no real age verification.

No under-13 or parental-consent (COPPA) flows are provided in this version; this is an explicitly accepted risk, not a compliance guarantee — flagged here for human confirmation, not legal advice.

**Related:** REQ-FEAT-SIGNIN, REQ-SCOPE

### NFR-014 · approved · source: requirements:NFR-014

Security (accepted risk) — no automated/AI content scanning; safety relies on blocking, reports and manual admin review only.

Explicitly accepted risk for v1; automated content filtering is deferred to a future version.

**Related:** REQ-FEAT-MODERATION
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-14

**Capabilities in scope:** Email & password self-registration, Editable public profile (@handle, display name, bio, avatar), Creating short text posts with optional images, Editing and deleting your own posts, One-way follow and unfollow of any account, Reverse-chronological home feed from accounts you follow, Liking posts, Threaded comments and replies, Reposts / shares, Hashtags on posts, Viewing other users' public profiles, Amazon S3 storage for uploaded images, 13+ minimum age self-attestation at sign-up

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The work behind your app is mostly standard web requests: register and verify a user, post, follow, like, reply, report, and let an admin remove content or ban someone. FastAPI is a clean, fast Python framework that handles exactly this, and its async nature suits fanning out notifications to many followers and talking to email and image storage without stalling. Python also keeps the door open if you later add the AI content filtering you deliberately left out of v1. |
| cloud | AWS | You need somewhere to run the app and, specifically, cloud object storage for the image uploads your users attach to posts — AWS S3 is the standard for that and sits right next to everything else you'll run. For a free, broadly global audience, AWS gives you data centres worldwide and a content delivery network so images load quickly wherever people are, and you only pay for what the launch actually uses. |
| database | PostgreSQL | Everything in your app is connected records — users follow users, posts have likes and threaded replies, reports point at posts or accounts, blocks hide people from each other. PostgreSQL is built for exactly these relationships and keeps them consistent (a like counts once, a ban really sticks). It also handles hashtag and keyword search natively, so you can launch search without extra moving parts, and scales comfortably past a small-to-moderate audience. |
| frontend | React | Your product is a responsive, mobile-friendly web app with a lot of live, interactive surface: a scrolling feed, likes, threaded replies, reposts and an in-app notification tray that updates as people follow you or react to your posts. React handles this kind of busy, constantly-changing screen well and works the same in a phone browser as on desktop, which is exactly your delivery model (web only, no native app). It's also the most common choice of its kind, so you'll have the widest pool of developers to build and maintain it. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Accounts & Authentication

Self-registration with email and password, email verification, 13+ age self-attestation, and secure sign-in/session management for a public social web app. Covers the assumption that registration uses email + password with email verification, and that under-13 users and COPPA parental-consent flows are out of scope (13+ minimum enforced only by self-attestation).

### US-001: Self-register with email and password

**Priority:** critical

> As a new visitor, I want to create an account using my email address and a password, so that I can join the app and start using it.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the registration page and provide a unique, well-formed email address and a password meeting the stated strength rules | I submit the registration form | an account is created in an unverified state, my password is stored only in hashed form, and I am prompted to verify my email |
| AC-002 | I enter an email address that is already registered | I submit the registration form | registration is rejected and I see a message that the email is already in use |
| AC-003 | I leave a required field blank or enter a malformed email or a password that fails the strength rules | I submit the registration form | registration is rejected and I see a validation message explaining what to fix |

### US-002: Confirm I am 13 or older at sign-up

**Priority:** high

> As a new visitor, I want to confirm that I am at least 13 years old when I register, so that the app only serves users who meet its minimum age.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I am completing the registration form | I have not confirmed that I am 13 or older | I cannot complete registration and I am reminded that a minimum age of 13 applies |
| AC-005 | I am completing the registration form | I confirm that I am 13 or older and submit | my age self-attestation is recorded and registration proceeds; parental-consent/COPPA flows for under-13 users are intentionally not provided in this version |

### US-003: Verify my email address

**Priority:** high

> As a newly registered user, I want to verify my email address via a link sent to me, so that the app can confirm my address and fully activate my account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I have just registered | the account is created | an email containing a unique verification link is sent to the address I provided |
| AC-007 | I have received the verification email | I open the valid, unexpired verification link | my account is marked as verified and I can sign in and use the app |
| AC-008 | my verification link has expired or was already used | I open it | I am told it is no longer valid and I am offered the option to resend a new verification email |

### US-004: Sign in and sign out securely

**Priority:** critical

> As a registered user, I want to sign in with my credentials and sign out when finished, so that only I can act as my account and I can end my session.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I have a verified account | I sign in with the correct email and password | I am authenticated and taken to my home feed |
| AC-010 | I enter an incorrect email or password | I attempt to sign in | sign-in is refused with a generic message that does not reveal which field was wrong |
| AC-011 | I am signed in | I choose to sign out | my session is ended and I must sign in again to access account-only features |
| AC-012 | I am signed in and leave the app idle | my session reaches its configured expiry | the session is no longer valid and I am required to sign in again |

### US-005: Keep my password protected

**Priority:** high

> As a registered user, I want my password to be stored and handled securely, so that my account cannot be compromised by exposure of stored data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I set or change my password | the password is persisted | it is stored only as a salted hash and never in plain text or a reversible form |
| AC-014 | an administrator or support view displays my account | the account details are shown | my password is never displayed or retrievable in readable form |

## EPIC-002: User Profiles

Each user has an editable, public-by-default profile with an @handle, display name, bio and avatar. Other users can view any public profile. Avatar images are stored in Amazon S3.

### US-006: Edit my public profile

**Priority:** high

> As a registered user, I want to set and edit my @handle, display name, bio and avatar, so that others can recognise and learn about me.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I am on my profile settings | I save a display name, bio and avatar within the allowed limits | my profile is updated and the changes are visible to anyone viewing my profile |
| AC-016 | I choose an @handle that is already taken or uses disallowed characters | I try to save it | the change is rejected and I am told the handle is unavailable or invalid |
| AC-017 | I upload an avatar image | I save my profile | the image is stored in Amazon S3 and displayed as my avatar |

### US-007: View another user's public profile

**Priority:** high

> As a user, I want to view any user's public profile and their posts, so that I can decide whether to follow or interact with them.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | a user has a public profile | I open their profile | I see their @handle, display name, bio, avatar, follower/following counts and their posts in reverse-chronological order |
| AC-019 | I have blocked a user or been blocked by them | I open their profile | their posts and interactions are hidden in line with the blocking rules |

## EPIC-003: Posts & Hashtags

Creating short text posts with optional images, editing and deleting your own posts, and tagging posts with hashtags. Uploaded images are stored in Amazon S3. Video posting and hosting are out of scope for this version.

### US-008: Create a short text post with an optional image

**Priority:** critical

> As a registered user, I want to publish a short text post, optionally attaching an image, so that I can share my thoughts and moments with followers.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I am signed in and compose text within the maximum character limit | I publish the post | the post is created with my authorship and timestamp and appears at the top of my profile and in my followers' home feeds |
| AC-021 | I attach an image of an allowed type and size | I publish the post | the image is uploaded to Amazon S3 and displayed with the post |
| AC-022 | I try to publish empty text with no image, or exceed the character or image limits | I submit the post | publishing is rejected and I see a message explaining the limit; video attachments are not offered in this version |

### US-009: Edit my own post

**Priority:** medium

> As a author of a post, I want to edit the text and image of a post I created, so that I can correct mistakes after publishing.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I am viewing a post I authored | I edit its content and save within the same limits as creation | the post is updated everywhere it appears and is marked as edited |
| AC-024 | I am viewing a post authored by someone else | I view its options | no edit option is available to me |

### US-010: Delete my own post

**Priority:** high

> As a author of a post, I want to delete a post I created, so that I can remove content I no longer want published.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | I am viewing a post I authored | I delete it and confirm | the post is removed from my profile, all feeds and search results, along with its likes and reposts |
| AC-026 | I am viewing a post authored by someone else | I view its options | no delete option is available to me (deletion of others' content is reserved to admins via moderation) |

### US-011: Tag posts with hashtags

**Priority:** medium

> As a author of a post, I want to include hashtags in my post text, so that my post can be discovered by topic.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I include one or more #hashtags in my post text | I publish the post | each hashtag becomes a clickable link that lists recent posts using that hashtag |
| AC-028 | I open a hashtag link | the hashtag page loads | I see public posts containing that hashtag in reverse-chronological order |

## EPIC-004: Follow Graph & Feeds

One-way follow/unfollow of any account, a reverse-chronological home feed from accounts you follow, and an explore/search view for discovering recent posts and people. The home feed uses no algorithmic ranking in v1 (open assumption surfaced here).

### US-012: Follow and unfollow any account

**Priority:** critical

> As a registered user, I want to follow and unfollow any public account, so that I can curate whose posts appear in my home feed.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I am viewing a user I do not follow and have not blocked | I choose to follow them | they are added to my following list, their follower count increases, and their future posts appear in my home feed |
| AC-030 | I already follow a user | I choose to unfollow them | they are removed from my following list and their posts no longer appear in my home feed |

### US-013: View my reverse-chronological home feed

**Priority:** critical

> As a registered user, I want to see posts from the accounts I follow, newest first, so that I can keep up with people I care about.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | I follow one or more accounts that have posted | I open my home feed | I see their posts and reposts in strict reverse-chronological order with no algorithmic ranking in this version |
| AC-032 | I follow no accounts or they have no posts | I open my home feed | I see an empty-state prompt encouraging me to explore and follow people |
| AC-033 | a post comes from an account I have blocked or been blocked by | my home feed loads | that post is excluded from my feed |

### US-014: Explore and search recent posts and people

**Priority:** high

> As a user, I want to browse an explore feed and search across posts and people, so that I can discover new content and accounts to follow.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | I open the explore/public view | the page loads | I see recent public posts suitable for discovery, independent of who I follow |
| AC-035 | I enter a search term | I run the search | I see matching posts (by text or hashtag) and matching people (by @handle or display name) in results I can act on |
| AC-036 | my search matches nothing | the results load | I see a clear no-results message |

## EPIC-005: Post Interactions

Social interactions on posts: liking, threaded comments and replies, and reposts/shares.

### US-015: Like and unlike a post

**Priority:** high

> As a registered user, I want to like a post and remove my like, so that I can show appreciation for content.

| ID | Given | When | Then |
|---|---|---|---|
| AC-037 | I am viewing a post I have not liked | I like it | the post's like count increases, my like is recorded, and the post author may receive a notification |
| AC-038 | I have already liked a post | I remove my like | the like count decreases and my like is removed |

### US-016: Comment and reply in threads

**Priority:** high

> As a registered user, I want to comment on a post and reply to other comments in a thread, so that I can take part in conversations.

| ID | Given | When | Then |
|---|---|---|---|
| AC-039 | I am viewing a post | I submit a comment within the allowed length | the comment appears under the post and the post author may receive a reply notification |
| AC-040 | I am viewing an existing comment | I reply to it | my reply is nested under that comment as a threaded reply and the comment's author may receive a reply notification |
| AC-041 | I authored a comment or reply | I delete it | it is removed from the thread |

### US-017: Repost/share a post

**Priority:** medium

> As a registered user, I want to repost another user's post to my followers, so that I can share content I find interesting.

| ID | Given | When | Then |
|---|---|---|---|
| AC-042 | I am viewing a post I have not reposted | I repost it | the post appears in my followers' home feeds attributed as reposted by me and the original post's repost count increases |
| AC-043 | I have already reposted a post | I undo the repost | the repost is removed from my followers' feeds and the repost count decreases |

## EPIC-006: Notifications

In-app notifications for new followers, likes on your posts, and replies to your posts/comments, with email notifications optional. Mobile push notifications are out of scope (open assumption surfaced here).

### US-018: Receive in-app notifications for key activity

**Priority:** high

> As a registered user, I want to be notified in-app when someone follows me, likes my post, or replies to me, so that I can stay aware of activity involving my account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-044 | another user follows me, likes one of my posts, or replies to my post or comment | the action occurs | a corresponding in-app notification appears in my notifications list |
| AC-045 | I have unread notifications | I open my notifications | I can see each notification, who caused it and what it relates to, and the notifications are marked as read |
| AC-046 | a notification was caused by a user I have blocked | my notifications load | that notification is not shown |

### US-019: Control optional email notifications

**Priority:** low

> As a registered user, I want to opt in or out of email notifications, so that I control how much the app contacts me.

| ID | Given | When | Then |
|---|---|---|---|
| AC-047 | I am in my notification settings | I enable or disable email notifications | my preference is saved and applied to future notifications; mobile push notifications are not offered in this version |
| AC-048 | I have email notifications enabled | a notifiable event occurs | I receive an email for it in addition to the in-app notification |

## EPIC-007: Safety & Moderation

User-driven safety through blocking and reporting, plus an admin role with a review interface to act on reports by removing content and suspending or banning users. Suspension/ban ends the affected user's sessions. Automated/AI content filtering is out of scope for this version.

### US-020: Block and unblock a user

**Priority:** high

> As a registered user, I want to block another user and later unblock them, so that I can stop unwanted interaction and avoid their content.

| ID | Given | When | Then |
|---|---|---|---|
| AC-049 | I am viewing a user I want to avoid | I block them | they can no longer follow me or interact with my posts, and neither of us sees the other's posts or notifications from the other |
| AC-050 | I have blocked a user | I unblock them | the block is removed and normal visibility and interaction resume |

### US-021: Report a post or account

**Priority:** high

> As a registered user, I want to report a post or an account for review, so that harmful content and users can be acted on.

| ID | Given | When | Then |
|---|---|---|---|
| AC-051 | I am viewing a post or profile | I submit a report with a reason | the report is recorded and queued for admin review and I receive confirmation it was submitted |
| AC-052 | I have already reported the same post or account | I attempt to report it again | the report is acknowledged without creating a duplicate open report |

### US-022: Review reports in an admin interface

**Priority:** high

> As a administrator, I want to review reported posts and accounts in a dedicated interface, so that I can decide what action to take.

| ID | Given | When | Then |
|---|---|---|---|
| AC-053 | I am signed in as an administrator | I open the moderation/review interface | I see the queue of reports with the reported content, reporter reason, and the reported user |
| AC-054 | a non-admin user | they attempt to access the moderation interface | access is denied |

### US-023: Remove content and suspend or ban users

**Priority:** high

> As a administrator, I want to remove reported content and suspend or ban offending users, so that I can enforce the app's rules.

| ID | Given | When | Then |
|---|---|---|---|
| AC-055 | I am reviewing a report in the admin interface | I remove the reported post or comment | it is removed from all feeds, profiles and search results and the report is resolved |
| AC-056 | I am reviewing a reported user | I suspend or ban them | their account access is restricted according to the action, their active sessions are ended, and they cannot sign in while banned/suspended |

## EPIC-008: Platform, Delivery & Access

Cross-cutting delivery expectations: a responsive mobile-friendly web application that is free to use with no payments, subscriptions or ads in v1. Native mobile apps are out of scope (open assumption surfaced here). The audience is broadly global and English-first.

### US-024: Use the app on any device via a responsive web browser

**Priority:** high

> As a user, I want the app to work well on both mobile and desktop browsers, so that I can use it wherever I am.

| ID | Given | When | Then |
|---|---|---|---|
| AC-057 | I open the app in a mobile browser | I navigate the feed, posting, profile and interaction screens | the layout adapts to the small screen and all core actions are usable without a native app |
| AC-058 | I open the app in a desktop browser | I use the same features | the layout adapts to the larger screen and all core actions remain usable |

### US-025: Use the app free of charge

**Priority:** medium

> As a user, I want to use all features without paying, so that I can participate without financial barriers.

| ID | Given | When | Then |
|---|---|---|---|
| AC-059 | I am using any feature in this version | I complete core actions such as posting, following and interacting | I am never asked to pay, subscribe, or shown ads, as monetisation is out of scope for v1 |
<!-- sdlc:auto:end epics -->
