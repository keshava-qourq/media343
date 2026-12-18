# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Accounts & Authentication: self-registration with email/password, email verification, 13+ age self-attestation, and secure sign-in/session management.

Covers the assumption that registration uses email + password with email verification, and that under-13 users and COPPA parental-consent flows are out of scope (13+ minimum enforced only by self-attestation).

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

User Profiles: each user has an editable, public-by-default profile (@handle, display name, bio, avatar); others can view any public profile.

Avatar images are stored in Amazon S3.

**Related:** US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Posts & Hashtags: creating short text posts with optional images, editing and deleting your own posts, and tagging posts with hashtags.

Uploaded images are stored in Amazon S3. Video posting and hosting are out of scope for this version.

**Related:** US-008, US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

Follow Graph & Feeds: one-way follow/unfollow, a reverse-chronological home feed, and an explore/search view for discovering content and people.

The home feed uses no algorithmic ranking in v1 (open assumption surfaced here).

**Related:** US-012, US-013, US-014

### EPIC-005 · approved · source: planning:EPIC-005

Post Interactions: social interactions on posts -- liking, threaded comments and replies, and reposts/shares.

**Related:** US-015, US-016, US-017

### EPIC-006 · approved · source: planning:EPIC-006

Notifications: in-app notifications for new followers, likes and replies, with email notifications optional.

Mobile push notifications are out of scope (open assumption surfaced here).

**Related:** US-018, US-019

### EPIC-007 · approved · source: planning:EPIC-007

Safety & Moderation: user-driven blocking and reporting, plus an admin role with a review interface to remove content and suspend/ban users.

Suspension/ban ends the affected user's sessions. Automated/AI content filtering is out of scope for this version.

**Related:** US-020, US-021, US-022, US-023

### EPIC-008 · approved · source: planning:EPIC-008

Platform, Delivery & Access: a responsive mobile-friendly web application that is free to use, with no payments, subscriptions or ads in v1.

Native mobile apps are out of scope (open assumption surfaced here). The audience is broadly global and English-first.

**Related:** US-024, US-025

### SPR-1 · approved · source: plan:Sprint 1

Sprint 1 goal: account creation, email verification, secure sign-in/out and password hashing.

Capacity 20. Items: US-001 Self-register with email and password (5 pts, backend-agent); US-002 Confirm I am 13 or older at sign-up (2 pts, frontend-agent); US-003 Verify my email address (5 pts, backend-agent); US-004 Sign in and sign out securely (5 pts, backend-agent); US-005 Keep my password protected (2 pts, security-agent).

**Related:** EPIC-001, US-001, US-002, US-003, US-004, US-005

### SPR-2 · approved · source: plan:Sprint 2

Sprint 2 goal: public profiles with avatar storage and core post create/edit/delete.

Capacity 20. Items: US-006 Edit my public profile (5 pts, integration-agent); US-007 View another user's public profile (3 pts, frontend-agent); US-008 Create a short text post with an optional image (5 pts, backend-agent); US-009 Edit my own post (3 pts, backend-agent); US-010 Delete my own post (3 pts, backend-agent).

**Related:** EPIC-002, EPIC-003, US-006, US-007, US-008, US-009, US-010

### SPR-3 · approved · source: plan:Sprint 3

Sprint 3 goal: hashtags, follow graph, cached home feed and explore/search.

Capacity 20. Items: US-011 Tag posts with hashtags (3 pts, backend-agent); US-012 Follow and unfollow any account (3 pts, backend-agent); US-013 View my reverse-chronological home feed (5 pts, backend-agent); US-014 Explore and search recent posts and people (5 pts, integration-agent).

**Related:** EPIC-003, EPIC-004, US-011, US-012, US-013, US-014

### SPR-4 · approved · source: plan:Sprint 4

Sprint 4 goal: likes, threaded comments, reposts and notifications (in-app + email).

Capacity 20. Items: US-015 Like and unlike a post (3 pts, backend-agent); US-016 Comment and reply in threads (5 pts, backend-agent); US-017 Repost/share a post (3 pts, backend-agent); US-018 Receive in-app notifications for key activity (5 pts, backend-agent); US-019 Control optional email notifications (3 pts, integration-agent).

**Related:** EPIC-005, EPIC-006, US-015, US-016, US-017, US-018, US-019

### SPR-5 · approved · source: plan:Sprint 5

Sprint 5 goal: blocking, reporting, admin moderation and platform-wide responsiveness/free-use checks.

Capacity 20. Items: US-020 Block and unblock a user (3 pts, backend-agent); US-021 Report a post or account (3 pts, backend-agent); US-022 Review reports in an admin interface (5 pts, security-agent); US-023 Remove content and suspend or ban users (5 pts, security-agent); US-024 Use the app on any device via a responsive web browser (5 pts, frontend-agent); US-025 Use the app free of charge (1 pt, qa-agent).

**Related:** EPIC-007, EPIC-008, US-020, US-021, US-022, US-023, US-024, US-025
<!-- sdlc:auto:end narrative -->
