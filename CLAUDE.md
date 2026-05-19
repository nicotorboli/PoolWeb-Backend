# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Spring Boot 3.2 REST backend for a polling/voting web app. Java 17, Gradle, JPA/Hibernate on PostgreSQL, with Spring Data Redis on the classpath. Code identifiers and comments are in Spanish; preserve that convention.

## Commands

```bash
./gradlew build                                   # compile + test + checkstyle
./gradlew test                                    # run tests + generate JaCoCo report
./gradlew test --tests "org.Poll.PollServiceTest" # single test class
./gradlew test --tests "org.Poll.PollServiceTest.crearYRecuperarPoll"  # single test method
./gradlew jacocoTestReport                        # coverage report → build/reports/jacoco/
./gradlew jacocoTestCoverageVerification          # fail if coverage < 50%
./gradlew checkstyleMain                          # lint main sources
./gradlew bootRun                                 # start the app on :8080
```

On Windows use `gradlew.bat` instead of `./gradlew`.

## Local infrastructure

Levantá Postgres y Redis con:
```bash
docker compose up -d
```
Esto inicia Postgres 16 (`pollWeb`, user `postgres`, pass `root`, port 5432) y Redis 7 (port 6379), que son los valores que espera `application-local.properties`.

## Test infrastructure requirement

Tests are annotated `@SpringBootTest` and load the full context against a **real PostgreSQL database** (no embedded/in-memory DB, no mocking). A running Postgres matching `application-local.properties` (db `pollWeb`, user `postgres`, port 5432) and a Redis instance on `localhost:6379` are required for the test suite to pass. Tests mutate and `deleteAll()` real tables in `@AfterEach`.

## Configuration

- `application.properties` is the active config and selects `spring.profiles.active=local`, which layers in `application-local.properties` for datasource and Redis settings.
- Cloudinary keys in `application.properties` are placeholders (`tu_nombre`, etc.); image hosting is configured but not yet wired into code.
- `M src/main/resources/application.properties` is the expected dirty state — local credentials are intentionally kept out of commits (see commit `c3c4d73`).

## Database migrations (Flyway)

Migrations live in `src/main/resources/db/migration/` with the naming convention `V{n}__{description}.sql`. `ddl-auto` is set to `validate` — Hibernate checks the schema but never modifies it; all DDL changes must go through a new migration file. If you add or modify a JPA entity, create a new `V{n+1}__...sql` alongside it.

## Architecture

Standard layered Spring structure under `src/main/java/org/Poll/`:

- **Model** — `Poll` and `OptionItem` JPA entities, Lombok `@Data`. `Poll` owns its `OptionItem` list via `@OneToMany(cascade = ALL, orphanRemoval = true)` with a `poll_id` `@JoinColumn` (unidirectional). Consequence relied on by tests: persisting/deleting a `Poll` cascades to its options; no separate save of child options is needed.
- **Dto** — request/response objects with conversion methods on the DTO itself: `PollCreationRequest.aModelo()` builds the entity graph, `OptionItemResponse.desdeModelo()` builds the response. Controllers convert at the boundary; entities are never exposed directly.
- **Persistence** — `JpaRepository` interfaces (`PollRepository`, `OptionItemRepository`), no custom queries.
- **Services** — `@Service @Transactional`. Lookups by id use `.orElseThrow(NoSuchElementException)` with Spanish messages. Domain logic lives on the entities (`Poll.getOptionMoreVoted()`, `OptionItem.sumVote()`), services orchestrate persistence.
- **Controller** — `PollController` (`POST /poll`, `GET /poll`, `GET /poll/{id}`, `GET /poll/{id}/results`) and `OptionItemController` (`POST /options/{optionId}/vote`). Missing results return `204 NO_CONTENT`.
- **Exception** — `GlobalExceptionHandler` (`@RestControllerAdvice`) maps `NoSuchElementException` → 404 and unhandled exceptions → 500 with a JSON `{ "mensaje": "..." }` body.
- **Config** — `CacheConfig` configures Redis as cache backend with 5-minute TTL and JSON serialization.

Domain flow: a `Poll` has many `OptionItem`s; voting increments `OptionItem.votosTotales`; results return the most-voted option (ties resolve to the first encountered). `GET /poll/{id}/results` is cached in Redis (`resultados` cache, key=pollId); the cache is evicted on any vote via `@CacheEvict(allEntries=true)` since optionId alone doesn't expose pollId without an extra query.
