package org.Poll.Model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
public class Evento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Column(name = "fecha_cierre")
    private LocalDateTime fechaCierre;

    @Column(nullable = false)
    private Boolean activo = true;

    @ManyToOne(optional = false)
    @JoinColumn(name = "admin_id")
    private AdminUsuario admin;

    @ManyToMany
    @JoinTable(
        name = "evento_admin",
        joinColumns = @JoinColumn(name = "evento_id"),
        inverseJoinColumns = @JoinColumn(name = "admin_id")
    )
    private List<AdminUsuario> coAdmins = new ArrayList<>();

    @OneToMany(mappedBy = "evento", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Poll> categorias = new ArrayList<>();

    public Evento(String nombre, LocalDateTime fechaCierre, AdminUsuario admin) {
        this.nombre = nombre;
        this.fechaCierre = fechaCierre;
        this.admin = admin;
    }

    public boolean votacionCerrada() {
        if (!activo) {
            return true;
        }
        if (fechaCierre == null) {
            return false;
        }
        return LocalDateTime.now().isAfter(fechaCierre);
    }

    public void cerrar() {
        this.activo = false;
    }
}
