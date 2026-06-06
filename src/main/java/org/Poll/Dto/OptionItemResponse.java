package org.Poll.Dto;

import lombok.Getter;
import lombok.Setter;
import org.Poll.Model.OptionItem;

@Getter
@Setter
public class OptionItemResponse {
    private Long id;
    private String cuerpo;
    private String accionGanadora;
    private Integer votosTotales;
    private String imagenUrl;

    public OptionItemResponse() {}

    public static OptionItemResponse desdeModelo(OptionItem optionItem) {
        OptionItemResponse dto = new OptionItemResponse();
        dto.setId(optionItem.getId());
        dto.setCuerpo(optionItem.getCuerpo());
        dto.setAccionGanadora(optionItem.getAccionGanadora());
        dto.setVotosTotales(optionItem.getVotosTotales());
        dto.setImagenUrl(optionItem.getImagenUrl());
        return dto;
    }
}
