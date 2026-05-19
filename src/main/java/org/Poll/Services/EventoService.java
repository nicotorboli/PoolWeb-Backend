package org.Poll.Services;

import org.Poll.Model.AdminUsuario;
import org.Poll.Model.Evento;
import org.Poll.Persistence.AdminUsuarioRepository;
import org.Poll.Persistence.EventoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class EventoService {

    private static final int MAX_EVENTOS_FREE = 1;

    private final EventoRepository eventoRepository;
    private final AdminUsuarioRepository adminRepository;

    public EventoService(EventoRepository eventoRepository, AdminUsuarioRepository adminRepository) {
        this.eventoRepository = eventoRepository;
        this.adminRepository = adminRepository;
    }

    public Evento crear(String nombre, LocalDateTime fechaCierre, Long adminId) {
        AdminUsuario admin = adminRepository.findById(adminId)
                .orElseThrow(() -> new NoSuchElementException("Admin con ID " + adminId + " no encontrado."));

        if (!admin.esPro() && eventoRepository.countByAdminIdAndActivoTrue(adminId) >= MAX_EVENTOS_FREE) {
            throw new IllegalStateException("El plan FREE solo permite 1 evento activo. Upgradea a PRO para crear más.");
        }

        Evento evento = new Evento(nombre, fechaCierre, admin);
        return eventoRepository.save(evento);
    }

    public void agregarCoAdmin(Long eventoId, String emailCoAdmin, Long adminId) {
        Evento evento = getEventoOrThrow(eventoId);
        validarAdmin(evento, adminId);

        if (!evento.getAdmin().esPro()) {
            throw new IllegalStateException("Agregar co-admins requiere plan PRO.");
        }

        AdminUsuario coAdmin = adminRepository.findByEmail(emailCoAdmin)
                .orElseThrow(() -> new NoSuchElementException("No existe un admin con email " + emailCoAdmin));

        evento.getCoAdmins().add(coAdmin);
    }

    public void cerrarVotacion(Long eventoId, Long adminId) {
        Evento evento = getEventoOrThrow(eventoId);
        validarAdmin(evento, adminId);
        evento.cerrar();
    }

    @Transactional(readOnly = true)
    public Evento recuperar(Long eventoId) {
        return getEventoOrThrow(eventoId);
    }

    @Transactional(readOnly = true)
    public List<Evento> listarDeAdmin(Long adminId) {
        return eventoRepository.findByAdminId(adminId);
    }

    private Evento getEventoOrThrow(Long eventoId) {
        return eventoRepository.findById(eventoId)
                .orElseThrow(() -> new NoSuchElementException("Evento con ID " + eventoId + " no encontrado."));
    }

    private void validarAdmin(Evento evento, Long adminId) {
        boolean esAdmin = evento.getAdmin().getId().equals(adminId);
        boolean esCoAdmin = evento.getCoAdmins().stream().anyMatch(a -> a.getId().equals(adminId));
        if (!esAdmin && !esCoAdmin) {
            throw new IllegalStateException("No tenés permiso para modificar este evento.");
        }
    }
}
