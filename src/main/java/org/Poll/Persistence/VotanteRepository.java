package org.Poll.Persistence;

import org.Poll.Model.Votante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VotanteRepository extends JpaRepository<Votante, Long> {
    Optional<Votante> findByIdentificadorAndEventoId(String identificador, Long eventoId);
    boolean existsByIdentificadorAndEventoId(String identificador, Long eventoId);
}
