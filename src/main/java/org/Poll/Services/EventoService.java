package org.Poll.Services;

import org.Poll.Model.AdminUsuario;
import org.Poll.Model.Evento;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Persistence.AdminUsuarioRepository;
import org.Poll.Persistence.EventoRepository;
import org.Poll.Persistence.PollRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class EventoService {

    private static final int MAX_EVENTOS_FREE = 1;

    private final EventoRepository eventoRepository;
    private final AdminUsuarioRepository adminRepository;
    private final PollRepository pollRepository;

    public EventoService(EventoRepository eventoRepository,
                         AdminUsuarioRepository adminRepository,
                         PollRepository pollRepository) {
        this.eventoRepository = eventoRepository;
        this.adminRepository = adminRepository;
        this.pollRepository = pollRepository;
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

    public Poll agregarCategoria(Long eventoId, String titulo, List<OptionItem> opciones, Long adminId) {
        Evento evento = getEventoOrThrow(eventoId);
        validarAdmin(evento, adminId);

        if (evento.votacionCerrada()) {
            throw new IllegalStateException("No se pueden agregar categorías a un evento cerrado.");
        }

        Poll poll = new Poll(titulo, evento, new ArrayList<>(opciones));
        evento.getCategorias().add(poll);
        return pollRepository.save(poll);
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

    // Para endpoints de admin: valida que el solicitante sea dueño o co-admin
    @Transactional(readOnly = true)
    public Evento recuperarComoAdmin(Long eventoId, Long adminId) {
        Evento evento = getEventoOrThrow(eventoId);
        validarAdmin(evento, adminId);
        return evento;
    }

    @Transactional(readOnly = true)
    public Evento recuperarPorShortCode(String shortCode) {
        return eventoRepository.findByShortCode(shortCode)
                .orElseThrow(() -> new NoSuchElementException("Evento " + shortCode + " no encontrado."));
    }

    @Transactional(readOnly = true)
    public List<Evento> listarDeAdmin(Long adminId) {
        return eventoRepository.findByAdminId(adminId);
    }

    @Transactional(readOnly = true)
    public List<Poll> listarCategorias(Long eventoId) {
        getEventoOrThrow(eventoId);
        return pollRepository.findByEventoIdWithOptions(eventoId);
    }

    @Transactional(readOnly = true)
    public List<Slide> getPresentacion(Long eventoId) {
        Evento evento = getEventoOrThrow(eventoId);
        if (!evento.votacionCerrada()) {
            throw new IllegalStateException("La presentación solo está disponible una vez cerrada la votación.");
        }
        return pollRepository.findByEventoIdWithOptions(eventoId).stream()
                .map(p -> new Slide(p.getId(), p.getTitle(), p.calcularTopResultados()))
                .toList();
    }

    // Permite al admin editar el top N de una categoría existente
    public void actualizarTopResultados(Long pollId, int topResultados, Long adminId) {
        if (topResultados < 1 || topResultados > 10) {
            throw new IllegalStateException("El top debe estar entre 1 y 10.");
        }
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new NoSuchElementException("Categoría no encontrada."));
        validarAdmin(poll.getEvento(), adminId);
        poll.setTopResultados(topResultados);
    }

    public void actualizarImagenEvento(Long eventoId, String imagenUrl, Long adminId) {
        Evento evento = getEventoOrThrow(eventoId);
        validarAdmin(evento, adminId);
        evento.setImagenUrl(imagenUrl);
    }

    public void actualizarImagenCategoria(Long pollId, String imagenUrl, Long adminId) {
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new NoSuchElementException("Categoría no encontrada."));
        validarAdmin(poll.getEvento(), adminId);
        poll.setImagenUrl(imagenUrl);
    }

    public void actualizarImagenOpcion(Long opcionId, String imagenUrl, Long adminId) {
        Poll poll = pollRepository.findByOpcionId(opcionId)
                .orElseThrow(() -> new NoSuchElementException("Opción con ID " + opcionId + " no encontrada."));
        validarAdmin(poll.getEvento(), adminId);
        OptionItem opcion = poll.getOptions().stream()
                .filter(o -> o.getId().equals(opcionId))
                .findFirst()
                .orElseThrow(() -> new NoSuchElementException("Opción con ID " + opcionId + " no encontrada."));
        opcion.setImagenUrl(imagenUrl);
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

    // ganadores: lista ordenada por votos desc, con todos los empatados incluidos
    public record Slide(Long pollId, String titulo, List<OptionItem> ganadores) { }
}
