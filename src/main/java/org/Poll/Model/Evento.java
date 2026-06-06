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

    @Column(name = "short_code", nullable = false, unique = true, length = 12)
    private String shortCode;

    @Column(name = "fecha_cierre")
    private LocalDateTime fechaCierre;

    @Column(nullable = false)
    private Boolean activo = true;

    @Column(name = "imagen_url", length = 500)
    private String imagenUrl;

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
        this.shortCode = generarShortCode();
    }

    private static String generarShortCode() {
        // 8 caracteres alfanuméricos (sin 0/O/1/l para evitar confusión visual)
        String chars = "abcdefghjkmnpqrstuvwxyz23456789";
        StringBuilder sb = new StringBuilder(8);
        java.util.Random r = new java.security.SecureRandom();
        for (int i = 0; i < 8; i++) {
            sb.append(chars.charAt(r.nextInt(chars.length())));
        }
        return sb.toString();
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
