package org.Poll.Model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.ResponseEntity;

@Entity
@Data
@NoArgsConstructor
public class OptionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String cuerpo;
    @Column(name = "material_adicional")
    private String materialAdicional;

    @Column(name = "accion_ganadora", columnDefinition = "TEXT")
    private String accionGanadora;

    @Column(name = "votos_totales")
    private Integer votosTotales = 0;

    public OptionItem(String cuerpo,String materialAdicional,String accionGanadora){
        this.cuerpo = cuerpo;
        this.materialAdicional = materialAdicional;
        this.accionGanadora = accionGanadora;
    }

    public void updateBody(String newBody) {
        this.cuerpo=newBody;
    }

    public void sumVote() {
        this.votosTotales +=1 ;
    }


}