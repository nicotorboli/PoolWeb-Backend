package org.Poll.Persistence;

import org.Poll.Model.Voto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VotoRepository extends JpaRepository<Voto, Long> {

    // OptionItem no tiene un campo poll (relación unidireccional desde Poll), así que
    // usamos JPQL en vez de un método derivado para llegar al poll.id
    @Query("""
        SELECT COUNT(v) > 0 FROM Voto v
        WHERE v.votante.id = :votanteId
          AND v.opcion.id IN (SELECT o.id FROM Poll p JOIN p.options o WHERE p.id = :pollId)
    """)
    boolean existsByVotanteIdAndPollId(Long votanteId, Long pollId);

    @Query("SELECT v FROM Voto v WHERE v.opcion.id IN (SELECT o.id FROM Poll p JOIN p.options o WHERE p.id = :pollId)")
    List<Voto> findByPollId(Long pollId);
}
