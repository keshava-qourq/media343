<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL for Database

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL, because Reference relational store with strong transactional guarantees and JSON/full-text support built in.

## Consequences

Operational tuning needed at scale.
<!-- sdlc:auto:end adr -->