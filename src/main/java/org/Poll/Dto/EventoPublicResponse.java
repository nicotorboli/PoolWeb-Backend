package org.Poll.Dto;

import org.Poll.Model.Evento;

import java.time.LocalDateTime;

// Vista pública del evento (sin email del admin ni datos internos).
// Devuelto por GET /eventos/por-codigo/{shortCode}.
public record EventoPublicResponse(
        Long id,
        String nombre,
        String shortCode,
        LocalDateTime fechaCierre,
        Boolean votacionCerrada,
        String imagenUrl
) {
    public static EventoPublicResponse desdeModelo(Evento evento) {
        return new EventoPublicResponse(
                evento.getId(),
                evento.getNombre(),
                evento.getShortCode(),
                evento.getFechaCierre(),
                evento.votacionCerrada(),
                evento.getImagenUrl()
        );
    }
}
