package org.Poll.Dto;

import org.Poll.Services.EventoService;

import java.util.List;

public record SlideResponse(Long pollId, String titulo, List<OptionItemResponse> ganadores) {

    public static SlideResponse desdeSlide(EventoService.Slide slide) {
        List<OptionItemResponse> ganadores = slide.ganadores().stream()
                .map(OptionItemResponse::desdeModelo)
                .toList();
        return new SlideResponse(slide.pollId(), slide.titulo(), ganadores);
    }
}
