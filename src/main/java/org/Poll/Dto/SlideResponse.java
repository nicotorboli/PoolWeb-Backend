package org.Poll.Dto;

import org.Poll.Services.EventoService;

public record SlideResponse(Long pollId, String titulo, OptionItemResponse ganador) {

    public static SlideResponse desdeSlide(EventoService.Slide slide) {
        OptionItemResponse ganador = slide.ganador() == null
                ? null
                : OptionItemResponse.desdeModelo(slide.ganador());
        return new SlideResponse(slide.pollId(), slide.titulo(), ganador);
    }
}
