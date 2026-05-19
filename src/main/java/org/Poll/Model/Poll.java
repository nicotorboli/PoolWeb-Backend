package org.Poll.Model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Entity
@Data
@NoArgsConstructor
public class Poll {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private Boolean isActive;

    @ManyToOne
    @JoinColumn(name = "evento_id")
    private Evento evento;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "poll_id")
    private List<OptionItem> options = new ArrayList<>();

    public Poll(String title, Evento evento, List<OptionItem> options) {
        this.title = title;
        this.evento = evento;
        this.options = options;
        this.isActive = true;
    }

    public Poll(String title, List<OptionItem> options) {
        this.title = title;
        this.options = options;
        this.isActive = true;
    }

    public void add(OptionItem op1) {
        options.add(op1);
    }

    public Optional<OptionItem> getOptionMoreVoted() {
        return this.options.stream().max(Comparator.comparing(OptionItem::getVotosTotales));
    }
}