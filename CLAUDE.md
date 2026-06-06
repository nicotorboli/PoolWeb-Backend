# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Spring Boot 3.2 REST backend for an **awards/event voting** web app (e.g. "Awards 2026"): an authenticated admin creates an `Evento`, adds voting categories (`Poll`s) with options, shares a public link, and the public votes by identifier; once closed, the admin runs a presentation/ceremony with the winners. Java 17, Gradle, JPA/Hibernate on PostgreSQL, optional Redis cache, Spring Security with Google OAuth2 + JWT. The Next.js frontend lives in `frontend/` (deployed on Vercel); the backend deploys on Render (`render.yaml`). Code identifiers and comments are in Spanish; preserve that convention.

> Note: `Poll`/`OptionItem` + the `/poll` and `/options` endpoints are the **original/legacy** model. The current product is built around `Evento` → `Poll` (now used as a *category*) → `OptionItem`, with `Votante`/`Voto`. Both coexist; new work goes through the `Evento`/`Votacion` layer.

## Commands

```bash
./gradlew build                                   # compile + test + checkstyle
./gradlew test                                    # run tests + generate JaCoCo report
./gradlew test --tests "org.Poll.PollServiceTest" # single test class
./gradlew test --tests "org.Poll.PollServiceTest.crearYRecuperarPoll"  # single test method
./gradlew jacocoTestReport                        # coverage report → build/reports/jacoco/
./gradlew jacocoTestCoverageVerification          # fail if covered-package coverage < 30% (on demand, not in build)
./gradlew checkstyleMain                          # lint main sources (checkstyleTest is disabled)
./gradlew bootRun                                 # start the app on :8080
```

On Windows use `gradlew.bat` instead of `./gradlew`.

Frontend (in `frontend/`): `npm install`, `npm run dev` (Next.js on :3000), `npm run build`.

## Local infrastructure

Levantá Postgres y Redis con:
```bash
docker compose up -d
```
Esto inicia Postgres 16 (`pollWeb`, user `postgres`, pass `root`, port 5432) y Redis 7 (port 6379), que son los valores que espera `application-local.properties`.

## Test infrastructure requirement

The suite is **mixed**:
- `@SpringBootTest` integration tests (`PollServiceTest`, `OptionItemTest`, `PollTopResultadosTest`) load the full context against a **real PostgreSQL database** (no embedded/in-memory DB). They mutate and `deleteAll()` real tables in `@AfterEach`.
- Plain unit tests (`*UnitTest`: `PollServiceUnitTest`, `EventoServiceUnitTest`, `VotacionServiceUnitTest`, `OptionItemServiceUnitTest`) need no infrastructure.

For the `@SpringBootTest` tests, a running Postgres matching `application-local.properties` (db `pollWeb`, user `postgres`, port 5432) is required. Redis is **optional** locally (see Caching). CI (`.github/workflows/ci.yml`) spins up Postgres 16 + Redis 7 as services and writes a throwaway `application-local.properties` with dummy JWT/OAuth2 values.

## Configuration

- `application.properties` is the active config; every value is env-var driven with a local default (`${VAR:default}`). `spring.profiles.active` defaults to `local`, which layers in `application-local.properties` (kept out of commits — see commit `c3c4d73`; `M src/main/resources/application.properties`/`application-local.properties` dirty state is expected).
- **JWT** (`jwt.secret`, `jwt.expiration-ms`): required in prod, secret must be ≥32 chars.
- **Google OAuth2** (`spring.security.oauth2.client.registration.google.*`): required in prod; scope `email,profile`.
- **`app.frontend-url`**: where OAuth2 success redirects with the token; also drives CORS allowed origins.
- **Redis is optional** (`spring.data.redis.host` empty by default → in-memory cache fallback; `spring.autoconfigure.exclude` can drop the Redis autoconfig).
- **Sentry** (`sentry.dsn`) and structured JSON logging (logback + logstash encoder) are wired; Sentry disables itself if `SENTRY_DSN` is unset.
- `server.forward-headers-strategy=framework` so Render's proxy `X-Forwarded-*` produce correct https `redirect_uri` for OAuth2.
- `spring.jpa.open-in-view=false` (no lazy loading during render — repositories use `JOIN FETCH` instead).
- **Cloudinary** (`cloudinary.*`): wired via `CloudinaryConfig` (builds a `Cloudinary` bean) + `ImagenService.subir(MultipartFile)`, which uploads to the `pollweb` folder and returns the `secure_url`. Local defaults are still placeholders (`tu_nombre`, etc.) — set real `CLOUDINARY_*` env vars for uploads to actually work. Multipart limits: `spring.servlet.multipart.max-file-size`/`max-request-size` (default 5MB).

## Security model

- **Login**: Google OAuth2 only. `OAuth2SuccessHandler` upserts an `AdminUsuario` (by `googleId`, falling back to `email`), issues a JWT via `JwtService`, and redirects to `${app.frontend-url}/auth?token=...`.
- **Auth on requests**: stateless. `JwtAuthFilter` reads `Authorization: Bearer <jwt>`, and on a valid token sets the Spring `Authentication` principal to the **`adminId` (`Long`)** — not a UserDetails. Retrieve it anywhere via `SecurityUtils.getAdminId()`.
- `SecurityConfig` lives in the **`Config`** package (not `Security`). Public endpoints: `GET /health`, `POST /eventos/*/votar`, `GET /eventos/*/votar/estado`, `GET /poll/**`, `GET /eventos/*/categorias`, `GET /eventos/*/presentacion`, `GET /eventos/por-codigo/*`. Everything else requires a JWT. CSRF disabled, CORS restricted to the frontend URL + `localhost:3000`.
- OAuth2 authorization request is stored in a **cookie** (`HttpCookieOAuth2AuthorizationRequestRepository`) because the session is STATELESS (commit `01bd43e`).
- **Authorization is enforced in the service layer**, not the security config: `EventoService.validarAdmin()` checks the caller is the owner or a co-admin and throws `IllegalStateException` otherwise. Public endpoints deliberately use spoiler-safe DTOs (see below).

## Plans (FREE / PRO)

`AdminUsuario.plan` is `FREE` or `PRO`. FREE allows **1 active event** (`MAX_EVENTOS_FREE`); creating more, or adding co-admins, requires PRO (`AdminUsuario.esPro()`). Enforced in `EventoService`.

## Database migrations (Flyway)

Migrations live in `src/main/resources/db/migration/` as `V{n}__{description}.sql` (currently `V1__init_schema` … `V4__poll_top_resultados`). `ddl-auto=validate` — Hibernate checks the schema but never modifies it; **all DDL changes must go through a new migration**. If you add or modify a JPA entity, create the matching `V{n+1}__...sql`. `baseline-on-migrate=true` for DBs that predate Flyway.

## Architecture

Layered Spring structure under `src/main/java/org/Poll/`:

### Model (JPA entities, Lombok `@Data`)
- **`AdminUsuario`** — `email`/`googleId` unique, `plan` enum (`FREE`/`PRO`).
- **`Evento`** — owns its categories: `@OneToMany(mappedBy="evento", cascade=ALL, orphanRemoval=true) List<Poll> categorias`. Has a unique `shortCode` (8 alphanumeric chars, ambiguous glyphs removed, `SecureRandom`) for public links, optional `fechaCierre`, an `activo` flag, a `@ManyToOne` owner `admin`, and a `@ManyToMany` `coAdmins` (join table `evento_admin`). `votacionCerrada()` = `!activo || (fechaCierre != null && now > fechaCierre)`; `cerrar()` sets `activo=false`.
- **`Poll`** — a **voting category** within an `Evento` (`@ManyToOne evento`). Owns `List<OptionItem>` via `@OneToMany(cascade=ALL, orphanRemoval=true)` + `poll_id` `@JoinColumn` (unidirectional — OptionItem has no back-reference). `topResultados` (1–10) controls podium size. Domain logic: `getOptionMoreVoted()` and `calcularTopResultados()` (sorts by votes desc, includes all ties at the cutoff, ignores 0-vote options).
- **`OptionItem`** — a choice; `votosTotales` counter, `sumVote()`/`updateBody()`.
- **`Votante`** — a public voter identified by a free-text `identificador`, scoped to an `Evento`.
- **`Voto`** — links a `Votante` to a chosen `OptionItem`; unique constraint on `(votante_id, option_item_id)`.

### Dto
Conversion methods live on the DTO: `aModelo()` for input (`PollCreationRequest`, `OptionItemRequest`), `desdeModelo()` for output (`EventoResponse`, `PollResponse`, `OptionItemResponse`, `SlideResponse`, …). Controllers convert at the boundary; **entities are never exposed**. **Spoiler-safe variants for public endpoints**: `PollPublicResponse`/`EventoPublicResponse` omit `votosTotales` and admin PII so the public can't see live results or the admin email. `PollResponse.desdeModelo(poll, exponerVotos)` conditionally hides vote counts even for admins until they explicitly ask to "ver resultados" on a closed event.

### Persistence (`JpaRepository`)
`AdminUsuarioRepository`, `EventoRepository`, `PollRepository`, `OptionItemRepository`, `VotanteRepository`, `VotoRepository`. Custom JPQL where needed: `PollRepository` uses `JOIN FETCH` (`findAllWithOptions`, `findByIdWithOptions`, `findByEventoIdWithOptions`, `findByOpcionId`) since `open-in-view=false`; `VotoRepository.existsByVotanteIdAndPollId` navigates Poll→options because `OptionItem` has no `poll` field (unidirectional relation).

### Services (`@Service @Transactional`, read methods `@Transactional(readOnly=true)`)
- **`EventoService`** — current core: create event (plan limit check), add category, add co-admin (PRO only), close voting, list/lookup (by id, by shortCode, by admin), `actualizarTopResultados`, and `getPresentacion` (returns `Slide` records of winners, only after voting is closed). Owner/co-admin checks via `validarAdmin`.
- **`VotacionService`** — `votar(eventoId, identificador, opcionIds)`: rejects closed events, upserts the `Votante`, and for each option enforces **one vote per category** (`existsByVotanteIdAndPollId`), saves a `Voto`, and increments the option. `yaVotoEnCategoria` for the frontend's "already voted" state.
- **`PollService`**/**`OptionItemService`** — legacy CRUD + the cached results path (see Caching).
- **`ImagenService`** — uploads a `MultipartFile` to Cloudinary (validates it's a non-empty image ≤5MB) and returns the `secure_url`. `EventoService.actualizarImagen{Evento,Categoria,Opcion}` persist the URL after the owner/co-admin check.

Lookups by id use `.orElseThrow(NoSuchElementException)` with Spanish messages; permission/state violations throw `IllegalStateException`.

### Controllers
- **`EventoController`** (`/eventos`) — CRUD for events/categories, co-admins, close, top-N, public `por-codigo/{shortCode}` and `categorias`, and `presentacion`. Image uploads (admin, `multipart/form-data`, `file` part): `POST /{eventoId}/imagen`, `POST /{eventoId}/categorias/{pollId}/imagen`, `POST /{eventoId}/opciones/{opcionId}/imagen` → `{ "imagenUrl": ... }`. Admin endpoints resolve the caller via `SecurityUtils.getAdminId()`.
- **`VotacionController`** (`/eventos/{eventoId}/votar`) — `POST` to vote (public), `GET /estado` for already-voted check (public).
- **`AdminController`** (`/admin/me`) — returns the logged-in admin profile + plan.
- **`HealthController`** (`/health`) — public health check for UptimeRobot.
- **Legacy**: `PollController` (`/poll` CRUD + `/{id}/results`) and `OptionItemController` (`/options/{optionId}/vote`); missing results → `204 NO_CONTENT`.

### Exception
`GlobalExceptionHandler` (`@RestControllerAdvice`) maps exceptions to a JSON `{ "mensaje": "..." }` body (e.g. `NoSuchElementException` → 404; validation/state errors and unhandled → appropriate codes). User-facing messages avoid leaking technical detail.

### Config
- **`SecurityConfig`** (see Security model above).
- **`CacheConfig`** + **`CacheNames`** — see Caching.
- **`RequestLoggingFilter`** — logs every HTTP request (method, path, status, duration, a `requestId` propagated to the MDC so all logs of a request correlate). See `LOGGING.md`.

## Caching

Single cache `CacheNames.RESULTADOS`. `CacheConfig` picks the backend by condition: **Redis** (`@ConditionalOnBean(RedisConnectionFactory.class)`, 5-min TTL, JSON serialization) when a Redis host is configured, otherwise an **in-memory `ConcurrentMapCacheManager`** fallback (for Render free tier / local dev without Redis). Only the **legacy** `PollService.getOptionMoreVoted` is `@Cacheable` (`key=#id`, `unless=#result==null`); it's evicted on any vote/poll mutation via `@CacheEvict(allEntries=true)` in `OptionItemService.vote`, `PollService.deletePoll`/`deleteAll` (allEntries because optionId alone doesn't expose pollId without an extra query). The `Evento`/`Votacion` flow is **not** cached.

## Coverage policy

`jacocoTestCoverageVerification` requires ≥30% (lowered from 50% during active development) and **excludes** `Config`, `Security`, `Dto`, `Model`, `Controller`, `Exception`, and the main class — so it effectively measures the **service layer**. It runs on demand only; `build` does not fail on coverage. `checkstyleTest` is disabled (tests use `underscore_names` that would violate `MethodName`).
