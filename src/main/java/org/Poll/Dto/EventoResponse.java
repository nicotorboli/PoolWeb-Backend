package org.Poll.Dto;

import org.Poll.Model.Evento;

import java.time.LocalDateTime;

public record EventoResponse(
        Long id,
        String nombre,
        String shortCode,
        LocalDateTime fechaCierre,
        Boolean activo,
        Boolean votacionCerrada,
        String adminEmail,
        String imagenUrl
) {
    public static EventoResponse desdeModelo(Evento evento) {
        return new EventoResponse(
                evento.getId(),
                evento.getNombre(),
                evento.getShortCode(),
                evento.getFechaCierre(),
                evento.getActivo(),
                evento.votacionCerrada(),
                evento.getAdmin().getEmail(),
                evento.getImagenUrl()
        );
    }
}
