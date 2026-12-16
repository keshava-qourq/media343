# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Self-registration with email and password, email verification, 13+ age self-attestation, and secure sign-in/session management.

Covers the assumption that registration uses email + password with email verification, and that under-13 users and COPPA parental-consent flows are out of scope (13+ minimum enforced only by self-attestation).

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Each user has an editable, public-by-default profile with an @handle, display name, bio and avatar; other users can view any public profile.

Avatar images are stored in Amazon S3.

**Related:** US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Creating short text posts with optional images, editing and deleting your own posts, and tagging posts with hashtags.

Uploaded images are stored in Amazon S3. Video posting and hosting are out of scope for this version.

**Related:** US-008, US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

One-way follow/unfollow of any account, a reverse-chronological home feed from followed accounts, and an explore/search view.

The home feed uses no algorithmic ranking in v1 (open assumption surfaced in the epic).

**Related:** US-012, US-013, US-014

### EPIC-005 · approved · source: planning:EPIC-005

Social interactions on posts: liking, threaded comments and replies, and reposts/shares.

**Related:** US-015, US-016, US-017

### EPIC-006 · approved · source: planning:EPIC-006

In-app notifications for new followers, likes and replies, with email notifications optional.

Mobile push notifications are out of scope (open assumption surfaced in the epic).

**Related:** US-018, US-019

### EPIC-007 · approved · source: planning:EPIC-007

User-driven safety through blocking and reporting, plus an admin role with a review interface to remove content and suspend or ban users.

Suspension/ban ends the affected user's sessions. Automated/AI content filtering is out of scope for this version.

**Related:** US-020, US-021, US-022, US-023

### EPIC-008 · approved · source: planning:EPIC-008

Cross-cutting delivery expectations: a responsive mobile-friendly web application, free to use with no payments, subscriptions or ads.

Native mobile apps are out of scope (open assumption surfaced in the epic). The audience is broadly global and English-first.

**Related:** US-024, US-025

### SPRINT-1 · approved · source: planning:plan:Sprint 1

First sprint targets account creation, email verification, secure sign-in/out and password hashing. Capacity 20 points.

Goal: 'Account creation, email verification, secure sign-in/out and password hashing'. Goal text maps thematically to EPIC-001 (US-001 to US-005); the plan input does not give an explicit item-to-sprint assignment table, so this mapping is inferred from the sprint goal wording rather than stated directly.

**Related:** EPIC-001

### SPRINT-2 · approved · source: planning:plan:Sprint 2

Second sprint targets public profiles with avatar storage and core post create/edit/delete. Capacity 20 points.

Goal: 'Public profiles with avatar storage and core post create/edit/delete'. Goal text maps thematically to EPIC-002 (US-006, US-007) and the non-hashtag parts of EPIC-003 (US-008, US-009, US-010); US-011 (hashtags) is addressed later per the Sprint 3 goal. The plan input does not give an explicit item-to-sprint assignment table, so this mapping is inferred from the sprint goal wording.

**Related:** EPIC-002, US-008, US-009, US-010

### SPRINT-3 · approved · source: planning:plan:Sprint 3

Third sprint targets hashtags, the follow graph, a cached home feed, and explore/search. Capacity 20 points.

Goal: 'Hashtags, follow graph, cached home feed and explore/search'. Goal text maps thematically to US-011 (hashtags) and EPIC-004 (US-012, US-013, US-014). The plan input does not give an explicit item-to-sprint assignment table, so this mapping is inferred from the sprint goal wording.

**Related:** US-011, EPIC-004

### SPRINT-4 · approved · source: planning:plan:Sprint 4

Fourth sprint targets likes, threaded comments, reposts, and notifications (in-app and email). Capacity 20 points.

Goal: 'Likes, threaded comments, reposts and notifications (in-app + email)'. Goal text maps thematically to EPIC-005 (US-015, US-016, US-017) and EPIC-006 (US-018, US-019). The plan input does not give an explicit item-to-sprint assignment table, so this mapping is inferred from the sprint goal wording.

**Related:** EPIC-005, EPIC-006

### SPRINT-5 · approved · source: planning:plan:Sprint 5

Fifth sprint targets blocking, reporting, admin moderation, and platform-wide responsiveness/free-use checks. Capacity 20 points.

Goal: 'Blocking, reporting, admin moderation and platform-wide responsiveness/free-use checks'. Goal text maps thematically to EPIC-007 (US-020 to US-023) and EPIC-008 (US-024, US-025). The plan input does not give an explicit item-to-sprint assignment table, so this mapping is inferred from the sprint goal wording.

**Related:** EPIC-007, EPIC-008
<!-- sdlc:auto:end narrative -->
