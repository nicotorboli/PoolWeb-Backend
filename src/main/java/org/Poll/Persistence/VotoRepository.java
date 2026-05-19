package org.Poll.Persistence;

import org.Poll.Model.Voto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VotoRepository extends JpaRepository<Voto, Long> {

    boolean existsByVotanteIdAndOpcionPollId(Long votanteId, Long pollId);

    @Query("SELECT v FROM Voto v WHERE v.opcion.id IN (SELECT o.id FROM Poll p JOIN p.options o WHERE p.id = :pollId)")
    List<Voto> findByPollId(Long pollId);
}
