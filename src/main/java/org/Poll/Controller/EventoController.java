package org.Poll.Controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import org.Poll.Dto.EventoPublicResponse;
import org.Poll.Dto.EventoResponse;
import org.Poll.Dto.OptionItemRequest;
import org.Poll.Dto.PollPublicResponse;
import org.Poll.Dto.PollResponse;
import org.Poll.Dto.SlideResponse;
import org.Poll.Model.OptionItem;
import org.Poll.Security.SecurityUtils;
import org.Poll.Services.EventoService;
import org.Poll.Services.ImagenService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/eventos")
public class EventoController {

    private final EventoService eventoService;
    private final ImagenService imagenService;

    public EventoController(EventoService eventoService, ImagenService imagenService) {
        this.eventoService = eventoService;
        this.imagenService = imagenService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EventoResponse crear(@Valid @RequestBody CrearEventoRequest request) {
        Long adminId = SecurityUtils.getAdminId();
        return EventoResponse.desdeModelo(
                eventoService.crear(request.nombre(), request.fechaCierre(), adminId));
    }

    @GetMapping("/mis-eventos")
    public List<EventoResponse> misEventos() {
        Long adminId = SecurityUtils.getAdminId();
        return eventoService.listarDeAdmin(adminId).stream()
                .map(EventoResponse::desdeModelo)
                .toList();
    }

    // Endpoint privado para el admin — valida que sea dueño o co-admin
    @GetMapping("/{eventoId}")
    public EventoResponse getEvento(@PathVariable Long eventoId) {
        Long adminId = SecurityUtils.getAdminId();
        return EventoResponse.desdeModelo(eventoService.recuperarComoAdmin(eventoId, adminId));
    }

    // Endpoint público para resolver shortCode → metadata mínima del evento (sin email admin)
    @GetMapping("/por-codigo/{shortCode}")
    public EventoPublicResponse getPorCodigo(@PathVariable String shortCode) {
        return EventoPublicResponse.desdeModelo(eventoService.recuperarPorShortCode(shortCode));
    }

    @PostMapping("/{eventoId}/cerrar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cerrar(@PathVariable Long eventoId) {
        Long adminId = SecurityUtils.getAdminId();
        eventoService.cerrarVotacion(eventoId, adminId);
    }

    @PostMapping("/{eventoId}/co-admins")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void agregarCoAdmin(@PathVariable Long eventoId, @Valid @RequestBody CoAdminRequest request) {
        Long adminId = SecurityUtils.getAdminId();
        eventoService.agregarCoAdmin(eventoId, request.email(), adminId);
    }

    @PostMapping("/{eventoId}/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    public PollResponse agregarCategoria(@PathVariable Long eventoId,
                                         @Valid @RequestBody CategoriaRequest request) {
        Long adminId = SecurityUtils.getAdminId();
        List<OptionItem> opciones = request.opciones().stream()
                .map(OptionItemRequest::aModelo)
                .toList();
        return PollResponse.desdeModelo(
                eventoService.agregarCategoria(eventoId, request.titulo(), opciones, adminId));
    }

    // Endpoint público: oculta votosTotales para evitar spoilers durante la votación
    @GetMapping("/{eventoId}/categorias")
    public List<PollPublicResponse> listarCategorias(@PathVariable Long eventoId) {
        return eventoService.listarCategorias(eventoId).stream()
                .map(PollPublicResponse::desdeModelo)
                .toList();
    }

    // Versión admin. Solo expone votosTotales si verResultados=true (default false
     // cuando la votación está cerrada, para evitar spoilers al admin antes de la ceremonia).
    @GetMapping("/{eventoId}/categorias/admin")
    public List<PollResponse> listarCategoriasAdmin(
            @PathVariable Long eventoId,
            @RequestParam(defaultValue = "false") boolean verResultados) {
        Long adminId = SecurityUtils.getAdminId();
        var evento = eventoService.recuperarComoAdmin(eventoId, adminId);
        // Si la votación está abierta, siempre se ven los votos (es el panel en vivo).
        // Si está cerrada, se ven solo si el admin pide explícitamente "ver resultados".
        boolean exponerVotos = !evento.votacionCerrada() || verResultados;
        return eventoService.listarCategorias(eventoId).stream()
                .map(p -> PollResponse.desdeModelo(p, exponerVotos))
                .toList();
    }

    @PostMapping("/{eventoId}/categorias/{pollId}/top")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void actualizarTopResultados(
            @PathVariable Long eventoId,
            @PathVariable Long pollId,
            @RequestBody TopRequest request) {
        Long adminId = SecurityUtils.getAdminId();
        eventoService.actualizarTopResultados(pollId, request.topResultados(), adminId);
    }

    @GetMapping("/{eventoId}/presentacion")
    public List<SlideResponse> presentacion(@PathVariable Long eventoId) {
        return eventoService.getPresentacion(eventoId).stream()
                .map(SlideResponse::desdeSlide)
                .toList();
    }

    // Subida de imágenes (proxy por el backend → Cloudinary). Solo admin/co-admin.
    @PostMapping("/{eventoId}/imagen")
    public ImagenResponse subirImagenEvento(@PathVariable Long eventoId,
                                            @RequestParam("file") MultipartFile file) {
        Long adminId = SecurityUtils.getAdminId();
        String url = imagenService.subir(file);
        eventoService.actualizarImagenEvento(eventoId, url, adminId);
        return new ImagenResponse(url);
    }

    @PostMapping("/{eventoId}/categorias/{pollId}/imagen")
    public ImagenResponse subirImagenCategoria(@PathVariable Long eventoId,
                                               @PathVariable Long pollId,
                                               @RequestParam("file") MultipartFile file) {
        Long adminId = SecurityUtils.getAdminId();
        String url = imagenService.subir(file);
        eventoService.actualizarImagenCategoria(pollId, url, adminId);
        return new ImagenResponse(url);
    }

    @PostMapping("/{eventoId}/opciones/{opcionId}/imagen")
    public ImagenResponse subirImagenOpcion(@PathVariable Long eventoId,
                                            @PathVariable Long opcionId,
                                            @RequestParam("file") MultipartFile file) {
        Long adminId = SecurityUtils.getAdminId();
        String url = imagenService.subir(file);
        eventoService.actualizarImagenOpcion(opcionId, url, adminId);
        return new ImagenResponse(url);
    }

    public record ImagenResponse(String imagenUrl) { }

    public record CrearEventoRequest(
            @NotBlank @Size(max = 100) String nombre,
            LocalDateTime fechaCierre) { }

    public record CoAdminRequest(
            @NotBlank @Email @Size(max = 120) String email) { }

    public record CategoriaRequest(
            @NotBlank @Size(max = 100) String titulo,
            @NotEmpty List<@Valid OptionItemRequest> opciones) { }

    public record TopRequest(int topResultados) { }
}
