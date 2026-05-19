# PollBackend

Backend REST para una aplicación de encuestas con votación en tiempo real.

## Idea del proyecto

Permite crear **encuestas** (polls) con múltiples **opciones** (option items). Los usuarios votan por una opción y pueden consultar cuál es la más votada. El resultado ganador se cachea en Redis para no golpear la base de datos en cada consulta.

---

## Stack

| Tecnología | Rol |
|---|---|
| Spring Boot 3.2 | Framework principal |
| PostgreSQL 16 | Persistencia |
| Flyway | Migraciones de schema |
| Redis 7 | Caché de resultados |
| JaCoCo | Cobertura de tests |
| Checkstyle | Análisis estático |
| GitHub Actions | CI/CD |
| Docker | Contenerización |

---

## Flujos principales

### 1. Crear una encuesta

```
POST /poll
Body: {
  "title": "¿Cuál es el mejor lenguaje?",
  "options": [
    { "cuerpo": "Java", "materialAdicional": "", "accionGanadora": "..." },
    { "cuerpo": "Python", "materialAdicional": "", "accionGanadora": "..." }
  ]
}
→ 201 Created
```

La request se convierte a modelo via `PollCreationRequest.aModelo()`, que construye el grafo completo `Poll + List<OptionItem>`. JPA persiste todo en cascada.

### 2. Listar encuestas

```
GET /poll
→ 200 [ { id, title, isActive, options: [...] } ]
```

Usa `LEFT JOIN FETCH` para cargar las opciones en una sola query (evita N+1).

### 3. Votar

```
POST /options/{optionId}/vote
→ 204 No Content
```

Incrementa `votosTotales` en la entidad `OptionItem`. Al ser `@Transactional`, el dirty checking de JPA persiste el cambio automáticamente. Invalida el caché de resultados.

### 4. Consultar resultado ganador

```
GET /poll/{id}/results
→ 200 { id, cuerpo, accionGanadora, votosTotales }  (la opción más votada)
→ 204 No Content  (si la poll no tiene opciones o ningún voto)
→ 404             (si la poll no existe)
```

El resultado se cachea en Redis por 5 minutos. Cada voto invalida el caché completo de `resultados`.

---

## Arquitectura en capas

```
Controller  →  Service  →  Repository  →  PostgreSQL
                  ↕
               Redis (caché)
```

- **DTOs** tienen los métodos de conversión: `aModelo()` para entrada, `desdeModelo()` para salida.
- **Servicios** orquestan la lógica. Los métodos de lectura son `@Transactional(readOnly=true)`.
- **Entidades** contienen la lógica de dominio: `Poll.getOptionMoreVoted()`, `OptionItem.sumVote()`.
- **GlobalExceptionHandler** mapea `NoSuchElementException` → 404 y cualquier otra excepción → 500.

---

## Modelo de datos

```
poll
├── id          BIGSERIAL PK
├── title       VARCHAR(255) NOT NULL
└── is_active   BOOLEAN NOT NULL DEFAULT TRUE

option_item
├── id                 BIGSERIAL PK
├── cuerpo             VARCHAR(255) NOT NULL
├── material_adicional VARCHAR(255)
├── accion_ganadora    TEXT
├── votos_totales      INTEGER NOT NULL DEFAULT 0
└── poll_id            BIGINT FK → poll(id) ON DELETE CASCADE
```

La relación es `Poll @OneToMany OptionItem` unidireccional. Borrar una poll borra sus opciones por cascade.

---

## Desarrollo local

**1. Levantar infraestructura**
```bash
docker compose up -d
```

**2. Crear `src/main/resources/application-local.properties`** (ignorado por git)
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/pollWeb
spring.datasource.username=postgres
spring.datasource.password=root
spring.data.redis.host=localhost
spring.data.redis.port=6379
```

**3. Correr la app**
```bash
./gradlew bootRun
```

**4. Correr tests**
```bash
./gradlew test          # integración (requiere Postgres + Redis)
./gradlew checkstyleMain
```

---

## CI/CD

Cada push y PR a `master` ejecuta en GitHub Actions:
1. Levanta Postgres 16 y Redis 7 como service containers
2. Compila, corre Checkstyle, tests e informe de cobertura JaCoCo
3. Sube el reporte HTML como artifact descargable

Para deployar con Docker:
```bash
docker build -t pollbackend .
docker run -p 8080:8080 pollbackend
```
