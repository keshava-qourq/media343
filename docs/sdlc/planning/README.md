# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Self-registration with email and password, email verification, 13+ age self-attestation, and secure sign-in/session management for a public social web app.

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

One-way follow/unfollow of any account, a reverse-chronological home feed from accounts you follow, and an explore/search view for discovering recent posts and people.

The home feed uses no algorithmic ranking in v1 (open assumption surfaced here).

**Related:** US-012, US-013, US-014

### EPIC-005 · approved · source: planning:EPIC-005

Social interactions on posts: liking, threaded comments and replies, and reposts/shares.

**Related:** US-015, US-016, US-017

### EPIC-006 · approved · source: planning:EPIC-006

In-app notifications for new followers, likes on your posts, and replies to your posts/comments, with email notifications optional.

Mobile push notifications are out of scope (open assumption surfaced here).

**Related:** US-018, US-019

### EPIC-007 · approved · source: planning:EPIC-007

User-driven safety through blocking and reporting, plus an admin role with a review interface to act on reports by removing content and suspending or banning users.

Suspension/ban ends the affected user's sessions. Automated/AI content filtering is out of scope for this version.

**Related:** US-020, US-021, US-022, US-023

### EPIC-008 · approved · source: planning:EPIC-008

Cross-cutting delivery expectations: a responsive mobile-friendly web application that is free to use with no payments, subscriptions or ads in v1.

Native mobile apps are out of scope (open assumption surfaced here). The audience is broadly global and English-first.

**Related:** US-024, US-025

### PLAN-SPRINT-1 · approved · source: plan:Sprint 1

Sprint 1 goal: account creation, email verification, secure sign-in/out and password hashing. Capacity 20 points.

Plan version 1, approved.

**Related:** EPIC-001

### PLAN-SPRINT-2 · approved · source: plan:Sprint 2

Sprint 2 goal: public profiles with avatar storage and core post create/edit/delete. Capacity 20 points.

Plan version 1, approved.

**Related:** EPIC-002, EPIC-003

### PLAN-SPRINT-3 · approved · source: plan:Sprint 3

Sprint 3 goal: hashtags, follow graph, cached home feed and explore/search. Capacity 20 points.

Plan version 1, approved.

**Related:** EPIC-003, EPIC-004

### PLAN-SPRINT-4 · approved · source: plan:Sprint 4

Sprint 4 goal: likes, threaded comments, reposts and notifications (in-app + email). Capacity 20 points.

Plan version 1, approved.

**Related:** EPIC-005, EPIC-006

### PLAN-SPRINT-5 · approved · source: plan:Sprint 5

Sprint 5 goal: blocking, reporting, admin moderation and platform-wide responsiveness/free-use checks. Capacity 20 points.

Plan version 1, approved.

**Related:** EPIC-007, EPIC-008
<!-- sdlc:auto:end narrative -->
