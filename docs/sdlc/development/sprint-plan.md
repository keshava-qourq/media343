# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Account creation, email verification, secure sign-in/out and password hashing

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Self-register with email and password | 5 | backend-agent | — |
| US-002 | Story | Confirm I am 13 or older at sign-up | 2 | frontend-agent | US-001 |
| US-003 | Story | Verify my email address | 5 | backend-agent | US-001 |
| US-004 | Story | Sign in and sign out securely | 5 | backend-agent | US-001, US-003 |
| US-005 | Story | Keep my password protected | 2 | security-agent | US-001 |

## Sprint 2: Sprint 2

Public profiles with avatar storage and core post create/edit/delete

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-006 | Story | Edit my public profile | 5 | integration-agent | US-004 |
| US-007 | Story | View another user's public profile | 3 | frontend-agent | US-006 |
| US-008 | Story | Create a short text post with an optional image | 5 | backend-agent | US-004 |
| US-009 | Story | Edit my own post | 3 | backend-agent | US-008 |
| US-010 | Story | Delete my own post | 3 | backend-agent | US-008 |

## Sprint 3: Sprint 3

Hashtags, follow graph, cached home feed and explore/search

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-011 | Story | Tag posts with hashtags | 3 | backend-agent | US-008 |
| US-012 | Story | Follow and unfollow any account | 3 | backend-agent | US-004 |
| US-013 | Story | View my reverse-chronological home feed | 5 | backend-agent | US-012, US-008 |
| US-014 | Story | Explore and search recent posts and people | 5 | integration-agent | US-008, US-011 |
| US-015 | Story | Like and unlike a post | 3 | backend-agent | US-008 |

## Sprint 4: Sprint 4

Likes, threaded comments, reposts and notifications (in-app + email)

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-016 | Story | Comment and reply in threads | 5 | backend-agent | US-008 |
| US-017 | Story | Repost/share a post | 3 | backend-agent | US-008, US-013 |
| US-018 | Story | Receive in-app notifications for key activity | 5 | backend-agent | US-012, US-015, US-016 |
| US-019 | Story | Control optional email notifications | 3 | integration-agent | US-018 |
| US-020 | Story | Block and unblock a user | 3 | backend-agent | US-012 |

## Sprint 5: Sprint 5

Blocking, reporting, admin moderation and platform-wide responsiveness/free-use checks

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-021 | Story | Report a post or account | 3 | backend-agent | US-008, US-007 |
| US-022 | Story | Review reports in an admin interface | 5 | security-agent | US-021 |
| US-023 | Story | Remove content and suspend or ban users | 5 | security-agent | US-022 |
| US-024 | Story | Use the app on any device via a responsive web browser | 5 | frontend-agent | US-008, US-013 |
| US-025 | Story | Use the app free of charge | 1 | qa-agent | — |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
