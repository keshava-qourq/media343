<!-- sdlc:auto:start adr -->
# ADR-0001: Use React for Frontend

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React
- Vue
- Svelte

## Decision Outcome

Chosen option: React, because Reference SPA framework; serves the UI from its own origin and manages the bearer token in client storage.

## Consequences

Requires a build pipeline and client-side state management.
<!-- sdlc:auto:end adr -->