package org.Poll.Controller;

import org.Poll.Model.Evento;
import org.Poll.Services.EventoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/eventos")
public class EventoController {

    private final EventoService eventoService;

    public EventoController(EventoService eventoService) {
        this.eventoService = eventoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Evento crear(@RequestBody CrearEventoRequest request) {
        return eventoService.crear(request.nombre(), request.fechaCierre(), request.adminId());
    }

    @GetMapping("/admin/{adminId}")
    public List<Evento> listarDeAdmin(@PathVariable Long adminId) {
        return eventoService.listarDeAdmin(adminId);
    }

    @PostMapping("/{eventoId}/cerrar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cerrar(@PathVariable Long eventoId, @RequestParam Long adminId) {
        eventoService.cerrarVotacion(eventoId, adminId);
    }

    @PostMapping("/{eventoId}/co-admins")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void agregarCoAdmin(@PathVariable Long eventoId, @RequestBody CoAdminRequest request) {
        eventoService.agregarCoAdmin(eventoId, request.email(), request.adminId());
    }

    public record CrearEventoRequest(String nombre, LocalDateTime fechaCierre, Long adminId) {}
    public record CoAdminRequest(String email, Long adminId) {}
}
