CREATE TABLE poll (
    id        BIGSERIAL    PRIMARY KEY,
    title     VARCHAR(255) NOT NULL,
    is_active BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE option_item (
    id                 BIGSERIAL    PRIMARY KEY,
    cuerpo             VARCHAR(255) NOT NULL,
    material_adicional VARCHAR(255),
    accion_ganadora    TEXT,
    votos_totales      INTEGER      NOT NULL DEFAULT 0,
    poll_id            BIGINT       REFERENCES poll(id) ON DELETE CASCADE
);
