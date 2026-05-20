package org.Poll.Persistence;

import org.Poll.Model.Evento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EventoRepository extends JpaRepository<Evento, Long> {

    @Query("SELECT DISTINCT e FROM Evento e LEFT JOIN e.coAdmins a WHERE e.admin.id = :adminId OR a.id = :adminId")
    List<Evento> findByAdminId(Long adminId);

    long countByAdminIdAndActivoTrue(Long adminId);

    Optional<Evento> findByShortCode(String shortCode);
}
