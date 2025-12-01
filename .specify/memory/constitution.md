<!--
Sync Impact Report

Version change: template → 1.0.0
Modified principles: (new) Clean Code, Hexagonal Architecture, Explicit Boundaries, Test-First Contracts, Small PRs & Clear Naming
Added sections: Additional Constraints, Development Workflow
Templates requiring updates: /Users/victorfreitas/Projects/opensearch/.specify/templates/plan-template.md ✅ updated
Other templates scanned: /Users/victorfreitas/Projects/opensearch/.specify/templates/spec-template.md ⚠ pending (no required edits)
Files flagged for manual follow-up: none
Deferred placeholders: none
-->

# OpenSearch Constitution

## Core Principles

### I. Hexagonal Architecture (Ports & Adapters)
All business logic MUST live in the inward-facing domain layer. Application services orchestrate use-cases and depend only on domain interfaces (ports). Adapters (outbound/inbound) implement those interfaces and are the only layer that references frameworks, databases, or I/O. Any direct infra/framework imports into domain code MUST be removed or replaced with an interface.

Rationale: Keeps the domain portable, testable, and independent from delivery mechanisms. This is the primary structural rule for the repository.

### II. Single Responsibility & Simplicity
Modules, classes, and functions MUST do one thing and do it well. Prefer small, cohesive packages over large utility-heavy modules. If a component grows beyond one responsibility, split it into a pure domain part and an adapter.

Rationale: Easier reasoning, review, and refactoring. Simplicity reduces cognitive load and lowers the cost of change.

### III. Explicit Boundaries & Dependency Inversion
Define explicit interfaces at layer boundaries. Dependencies MUST point inward: higher-level modules (domain/application) declare interfaces; lower-level modules (adapters/infrastructure) implement them. Use dependency injection at composition roots; avoid service locators or global singletons.

Rationale: Makes substitution, testing, and incremental replacement straightforward. It enforces hexagonal separation in code.

### IV. Test-First & Contract Testing (NON-NEGOTIABLE)
Write unit tests for domain logic first. For integrations between adapters and external systems, write contract tests that validate adapter behavior against the expected contract. CI MUST run unit, contract, and critical integration tests on every PR.

Rationale: Tests document intent, prevent regressions, and ensure adapter contracts remain stable across teams.

### V. Readable Code, Small PRs & Clear Naming
Prioritize readability over cleverness. Names MUST be descriptive and consistent across the codebase. Pull requests SHOULD be small (preferably scoped to a single responsibility or user story) and include a short explanation mapping code changes to the affected principle(s).

Rationale: Small PRs speed review and reduce risk. Clear naming shortens onboarding time and improves long-term maintainability.

## Additional Constraints
- Language-agnostic principles: The constitution is implementation-agnostic; follow these rules whether the code is Python, Go, Rust, Java, etc.
- Minimal, well-documented external dependencies. Prefer standard libraries and small, actively maintained packages.
- Deterministic builds and reproducible test environments are REQUIRED where practical (lockfiles, pinned toolchain versions).

## Development Workflow
- Build and test commands: Repository-level scripts and CI will be added to `scripts/` and documented in `README.md`. If a language/toolchain is present, add build/test commands to `README.md` and the `/speckit.plan` outputs.
- Debugging: Debug sessions MUST focus on the adapter boundaries — validate domain logic with unit tests and reproduce integration issues with local contract tests.
- PR requirements: Each PR MUST include: description of intent, tests (or a linked task to add tests), changelog entry if public behavior changes, and a short note describing which constitution principles are impacted.

## Governance
- Amendments: Changes to this constitution MUST be proposed in a PR against `.specify/memory/constitution.md` and include a migration plan for any breaking governance changes.
- Versioning: Semantic versioning for the constitution itself. MAJOR for incompatible governance changes; MINOR for adding new principles; PATCH for wording/clarifications.
- Compliance: Every feature plan (`/specify/templates/plan-template.md`) MUST include a Constitution Check section that lists required gates. Reviewers are expected to verify gates during PR review.

**Version**: 1.0.0 | **Ratified**: 2025-11-08 | **Last Amended**: 2025-11-08
