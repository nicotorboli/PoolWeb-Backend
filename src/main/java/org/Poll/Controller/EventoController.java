package org.Poll.Controller;

import org.Poll.Model.Evento;
import org.Poll.Security.SecurityUtils;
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
        Long adminId = SecurityUtils.getAdminId();
        return eventoService.crear(request.nombre(), request.fechaCierre(), adminId);
    }

    @GetMapping("/mis-eventos")
    public List<Evento> misEventos() {
        Long adminId = SecurityUtils.getAdminId();
        return eventoService.listarDeAdmin(adminId);
    }

    @PostMapping("/{eventoId}/cerrar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cerrar(@PathVariable Long eventoId) {
        Long adminId = SecurityUtils.getAdminId();
        eventoService.cerrarVotacion(eventoId, adminId);
    }

    @PostMapping("/{eventoId}/co-admins")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void agregarCoAdmin(@PathVariable Long eventoId, @RequestBody CoAdminRequest request) {
        Long adminId = SecurityUtils.getAdminId();
        eventoService.agregarCoAdmin(eventoId, request.email(), adminId);
    }

    public record CrearEventoRequest(String nombre, LocalDateTime fechaCierre) {}
    public record CoAdminRequest(String email) {}
}
