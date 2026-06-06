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

    // Cuántos puestos del podio mostrar (1 = solo ganador, 3 = podio clásico, etc.)
    @Column(name = "top_resultados", nullable = false)
    private Integer topResultados = 1;

    @Column(name = "imagen_url", length = 500)
    private String imagenUrl;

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
        this.topResultados = 1;
    }

    public Poll(String title, List<OptionItem> options) {
        this(title, null, options);
    }

    public void add(OptionItem op1) {
        options.add(op1);
    }

    public Optional<OptionItem> getOptionMoreVoted() {
        return this.options.stream().max(Comparator.comparing(OptionItem::getVotosTotales));
    }

    /**
     * Calcula el top N resultados ordenados por votos DESC. Si hay empate en el último
     * puesto, incluye a todos los empatados (no corta arbitrariamente).
     * Ignora opciones con 0 votos para evitar mostrar "ganadores" sin votos reales.
     */
    public List<OptionItem> calcularTopResultados() {
        int n = topResultados != null ? topResultados : 1;

        List<OptionItem> ordenados = this.options.stream()
                .filter(o -> o.getVotosTotales() != null && o.getVotosTotales() > 0)
                .sorted(Comparator.comparing(OptionItem::getVotosTotales).reversed())
                .toList();

        if (ordenados.size() <= n) {
            return ordenados;
        }

        // Si la posición n y n+1 tienen los mismos votos, incluir hasta donde no se rompa el empate
        int cutoff = n;
        int votosCutoff = ordenados.get(n - 1).getVotosTotales();
        while (cutoff < ordenados.size()
                && ordenados.get(cutoff).getVotosTotales() == votosCutoff) {
            cutoff++;
        }
        return ordenados.subList(0, cutoff);
    }
}
