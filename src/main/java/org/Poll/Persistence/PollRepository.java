package org.Poll.Persistence;

import org.Poll.Model.Poll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PollRepository extends JpaRepository<Poll, Long> {

    @Query("SELECT p FROM Poll p LEFT JOIN FETCH p.options")
    List<Poll> findAllWithOptions();

    @Query("SELECT p FROM Poll p LEFT JOIN FETCH p.options WHERE p.id = :id")
    Optional<Poll> findByIdWithOptions(Long id);

    @Query("SELECT p FROM Poll p JOIN p.options o WHERE o.id = :opcionId")
    Optional<Poll> findByOpcionId(Long opcionId);

    @Query("SELECT p FROM Poll p LEFT JOIN FETCH p.options WHERE p.evento.id = :eventoId ORDER BY p.id")
    List<Poll> findByEventoIdWithOptions(Long eventoId);
}
