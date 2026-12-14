# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Accounts & Authentication: self-registration with email/password, email verification, 13+ age self-attestation, and secure sign-in/session management.

Covers the assumption that registration uses email + password with email verification, and that under-13/COPPA parental-consent flows are out of scope, with 13+ enforced only by self-attestation.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

User Profiles: each user has an editable, public-by-default profile (@handle, display name, bio, avatar); other users can view any public profile.

Avatar images are stored in Amazon S3.

**Related:** US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Posts & Hashtags: creating short text posts with optional images, editing/deleting own posts, and tagging posts with hashtags.

Uploaded images are stored in Amazon S3. Video posting and hosting are out of scope for this version.

**Related:** US-008, US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

Follow Graph & Feeds: one-way follow/unfollow, a reverse-chronological home feed, and an explore/search view for discovery.

The home feed uses no algorithmic ranking in v1 (open assumption surfaced in the epic).

**Related:** US-012, US-013, US-014

### EPIC-005 · approved · source: planning:EPIC-005

Post Interactions: liking, threaded comments and replies, and reposts/shares.

**Related:** US-015, US-016, US-017

### EPIC-006 · approved · source: planning:EPIC-006

Notifications: in-app notifications for new followers, likes and replies, with optional email notifications.

Mobile push notifications are out of scope (open assumption surfaced in the epic).

**Related:** US-018, US-019

### EPIC-007 · approved · source: planning:EPIC-007

Safety & Moderation: user-driven blocking and reporting, plus an admin role with a review interface to remove content and suspend/ban users.

Suspension/ban ends the affected user's sessions. Automated/AI content filtering is out of scope for this version.

**Related:** US-020, US-021, US-022, US-023

### EPIC-008 · approved · source: planning:EPIC-008

Platform, Delivery & Access: a responsive, mobile-friendly web app that is free to use with no payments, subscriptions or ads in v1.

Native mobile apps are out of scope (open assumption surfaced in the epic). The audience is broadly global and English-first.

**Related:** US-024, US-025
<!-- sdlc:auto:end narrative -->
