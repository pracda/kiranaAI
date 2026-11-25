# kiranaAI Backend

Java 21 + Spring Boot modular monolith. **Phase 1** implements identity, business
creation/switching, business membership, tenant-aware access control, and
subscription scaffolding.

## Modules

```
com.kiranaai
├── auth          # User, registration, login, JWT sessions, /me
├── business      # Business, BusinessMembership, tenant context filter, APIs
├── subscription  # Plan + Subscription scaffolding (per business)
├── security      # JWT issuing/parsing, auth filter, principal
├── config        # Security, JWT props, defaults, OpenAPI
└── common        # BaseEntity, tenant context, error handling
```

## Run

Prerequisites: JDK 21, Maven 3.9+, and Postgres+Redis (via `infra/docker-compose.yml`).

```bash
# from repo root
cd infra && docker compose up -d && cd ../backend
mvn spring-boot:run
```

- API base: `http://localhost:8080/api/v1`
- OpenAPI UI: `http://localhost:8080/swagger-ui.html`
- Health: `http://localhost:8080/actuator/health`

### Configuration (env vars)

| Variable      | Default                                | Notes                               |
| ------------- | -------------------------------------- | ----------------------------------- |
| `DB_URL`      | `jdbc:postgresql://localhost:5432/kiranaai` | Postgres JDBC URL              |
| `DB_USER`     | `kiranaai`                             |                                     |
| `DB_PASSWORD` | `kiranaai`                             |                                     |
| `JWT_SECRET`  | dev placeholder                        | **Must** be set (≥32 bytes) in prod |
| `SERVER_PORT` | `8080`                                 |                                     |

## Test

Tests run on in-memory H2 with a JPA-generated schema (Flyway disabled), so no
Docker or database is required:

```bash
mvn test
```

Coverage includes the auth flow (register/login/refresh/me, token-type enforcement)
and tenant isolation (a user cannot reach another business by id or by supplying a
foreign `X-Business-Id`).

## API quick reference

| Method | Path                          | Auth        | Purpose                              |
| ------ | ----------------------------- | ----------- | ------------------------------------ |
| POST   | `/api/v1/auth/register`       | public      | Create an account                    |
| POST   | `/api/v1/auth/login`          | public      | Get access + refresh tokens          |
| POST   | `/api/v1/auth/refresh`        | public      | Exchange a refresh token             |
| GET    | `/api/v1/auth/me`             | bearer      | Current user                         |
| POST   | `/api/v1/businesses`          | bearer      | Create a business (creator = OWNER)  |
| GET    | `/api/v1/businesses`          | bearer      | Business switcher list               |
| GET    | `/api/v1/businesses/{id}`     | bearer      | One business (members only, else 404)|
| GET    | `/api/v1/businesses/current`  | bearer + `X-Business-Id` | Selected business (validated) |

### Selecting the active business

Authentication identifies the **user**; the active **business** is chosen per
request with the `X-Business-Id` header. The server validates membership before
honoring it — a foreign or unknown business id is rejected (403), never trusted.
```
