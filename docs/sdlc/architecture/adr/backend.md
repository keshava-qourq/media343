<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI for Backend

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI
- Django REST Framework
- Flask

## Decision Outcome

Chosen option: FastAPI, because Reference async Python API framework with Pydantic validation and automatic OpenAPI.

## Consequences

Async model needs care with blocking libraries.
<!-- sdlc:auto:end adr -->