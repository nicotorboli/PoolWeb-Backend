package org.Poll.Controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import org.Poll.Services.VotacionService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/eventos/{eventoId}/votar")
public class VotacionController {

    private final VotacionService votacionService;

    public VotacionController(VotacionService votacionService) {
        this.votacionService = votacionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void votar(@PathVariable Long eventoId, @Valid @RequestBody VotarRequest request) {
        // El service ya trimea y valida; sanitizamos el identificador acá también.
        votacionService.votar(eventoId, request.identificador().trim(), request.opcionIds());
    }

    @GetMapping("/estado")
    public EstadoVotoResponse estado(@PathVariable Long eventoId,
                                     @RequestParam String identificador,
                                     @RequestParam Long pollId) {
        boolean yaVoto = votacionService.yaVotoEnCategoria(identificador.trim(), eventoId, pollId);
        return new EstadoVotoResponse(yaVoto);
    }

    public record VotarRequest(
            @NotBlank @Size(max = 120) String identificador,
            @NotEmpty List<Long> opcionIds) { }

    public record EstadoVotoResponse(boolean yaVoto) { }
}
