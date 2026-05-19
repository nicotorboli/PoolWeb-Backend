package org.Poll.Persistence;

import org.Poll.Model.Evento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventoRepository extends JpaRepository<Evento, Long> {

    @Query("SELECT e FROM Evento e WHERE e.admin.id = :adminId OR :adminId IN (SELECT a.id FROM e.coAdmins a)")
    List<Evento> findByAdminId(Long adminId);

    long countByAdminIdAndActivoTrue(Long adminId);
}
