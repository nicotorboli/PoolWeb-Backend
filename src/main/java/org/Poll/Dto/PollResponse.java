package org.Poll.Dto;

import lombok.Getter;
import lombok.Setter;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;

import java.util.List;

@Getter
@Setter
public class PollResponse {
    private Long id;
    private String title;
    private Boolean isActive;
    private Integer topResultados;
    private String imagenUrl;
    private List<OptionItemResponse> options;

    public PollResponse() {}

    public static PollResponse desdeModelo(Poll poll) {
        return desdeModelo(poll, true);
    }

    // exponerVotos=false: oculta los votos (para anti-spoiler post-cierre)
    public static PollResponse desdeModelo(Poll poll, boolean exponerVotos) {
        PollResponse dto = new PollResponse();
        dto.setId(poll.getId());
        dto.setTitle(poll.getTitle());
        dto.setIsActive(poll.getIsActive());
        dto.setTopResultados(poll.getTopResultados());
        dto.setImagenUrl(poll.getImagenUrl());
        dto.setOptions(poll.getOptions().stream()
                .map(o -> mapOption(o, exponerVotos))
                .toList());
        return dto;
    }

    private static OptionItemResponse mapOption(OptionItem o, boolean exponerVotos) {
        OptionItemResponse r = OptionItemResponse.desdeModelo(o);
        if (!exponerVotos) {
            r.setVotosTotales(null);
        }
        return r;
    }
}
