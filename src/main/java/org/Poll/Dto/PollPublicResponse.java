package org.Poll.Dto;

import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;

import java.util.List;

// Vista pública de una categoría: nominados SIN exponer la cantidad de votos
// (evita spoilers durante la votación abierta).
public record PollPublicResponse(Long id, String title, String imagenUrl, List<OpcionPublica> options) {

    public static PollPublicResponse desdeModelo(Poll poll) {
        List<OpcionPublica> opciones = poll.getOptions().stream()
                .map(OpcionPublica::desdeModelo)
                .toList();
        return new PollPublicResponse(poll.getId(), poll.getTitle(), poll.getImagenUrl(), opciones);
    }

    public record OpcionPublica(Long id, String cuerpo, String materialAdicional, String imagenUrl) {
        public static OpcionPublica desdeModelo(OptionItem op) {
            return new OpcionPublica(op.getId(), op.getCuerpo(), op.getMaterialAdicional(), op.getImagenUrl());
        }
    }
}
