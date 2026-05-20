package org.Poll.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.Poll.Model.OptionItem;

@Data
@NoArgsConstructor
public class OptionItemRequest {

    @NotBlank
    @Size(max = 200)
    private String cuerpo;

    @Size(max = 500)
    private String materialAdicional;

    @Size(max = 1000)
    private String accionGanadora;

    public OptionItem aModelo() {
        return new OptionItem(this.cuerpo, this.materialAdicional, this.accionGanadora);
    }
}
