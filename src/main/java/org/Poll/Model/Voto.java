package org.Poll.Model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"votante_id", "option_item_id"}))
public class Voto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "votante_id")
    private Votante votante;

    @ManyToOne(optional = false)
    @JoinColumn(name = "option_item_id")
    private OptionItem opcion;

    public Voto(Votante votante, OptionItem opcion) {
        this.votante = votante;
        this.opcion = opcion;
    }
}
