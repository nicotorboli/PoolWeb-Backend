CREATE TABLE admin_usuario (
    id         BIGSERIAL    PRIMARY KEY,
    email      VARCHAR(255) NOT NULL UNIQUE,
    nombre     VARCHAR(255),
    password   VARCHAR(255),
    google_id  VARCHAR(255) UNIQUE,
    plan       VARCHAR(10)  NOT NULL DEFAULT 'FREE'
);

CREATE TABLE evento (
    id           BIGSERIAL    PRIMARY KEY,
    nombre       VARCHAR(255) NOT NULL,
    fecha_cierre TIMESTAMP,
    activo       BOOLEAN      NOT NULL DEFAULT TRUE,
    admin_id     BIGINT       NOT NULL REFERENCES admin_usuario(id)
);

-- tabla intermedia para co-admins (solo plan PRO)
CREATE TABLE evento_admin (
    evento_id BIGINT NOT NULL REFERENCES evento(id) ON DELETE CASCADE,
    admin_id  BIGINT NOT NULL REFERENCES admin_usuario(id) ON DELETE CASCADE,
    PRIMARY KEY (evento_id, admin_id)
);

ALTER TABLE poll ADD COLUMN evento_id BIGINT REFERENCES evento(id) ON DELETE CASCADE;

CREATE TABLE votante (
    id             BIGSERIAL    PRIMARY KEY,
    identificador  VARCHAR(255) NOT NULL,
    evento_id      BIGINT       NOT NULL REFERENCES evento(id) ON DELETE CASCADE,
    UNIQUE (identificador, evento_id)
);

CREATE TABLE voto (
    id             BIGSERIAL PRIMARY KEY,
    votante_id     BIGINT    NOT NULL REFERENCES votante(id) ON DELETE CASCADE,
    option_item_id BIGINT    NOT NULL REFERENCES option_item(id) ON DELETE CASCADE,
    UNIQUE (votante_id, option_item_id)
);
