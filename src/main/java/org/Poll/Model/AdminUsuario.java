package org.Poll.Model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "admin_usuario")
@Data
@NoArgsConstructor
public class AdminUsuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    private String nombre;
    private String password;

    @Column(name = "google_id", unique = true)
    private String googleId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Plan plan = Plan.FREE;

    public AdminUsuario(String email, String nombre) {
        this.email = email;
        this.nombre = nombre;
    }

    public AdminUsuario(String email, String nombre, String googleId) {
        this.email = email;
        this.nombre = nombre;
        this.googleId = googleId;
    }

    public boolean esPro() {
        return plan == Plan.PRO;
    }

    public enum Plan {
        FREE, PRO
    }
}
