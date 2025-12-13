package org.Poll.Dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.Poll.Model.OptionItem;

@Data
@NoArgsConstructor
public class OptionItemRequest {
    private String cuerpo;
    private String materialAdicional;
    private String accionGanadora;

    public OptionItem aModelo() {
        OptionItem newOption = new OptionItem(this.cuerpo,this.materialAdicional,this.accionGanadora);
        return newOption;
    }
}