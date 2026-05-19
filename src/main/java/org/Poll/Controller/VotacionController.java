package org.Poll.Controller;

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
    public void votar(@PathVariable Long eventoId, @RequestBody VotarRequest request) {
        votacionService.votar(eventoId, request.identificador(), request.opcionIds());
    }

    @GetMapping("/estado")
    public EstadoVotoResponse estado(@PathVariable Long eventoId,
                                     @RequestParam String identificador,
                                     @RequestParam Long pollId) {
        boolean yaVoto = votacionService.yaVotoEnCategoria(identificador, eventoId, pollId);
        return new EstadoVotoResponse(yaVoto);
    }

    public record VotarRequest(String identificador, List<Long> opcionIds) {}
    public record EstadoVotoResponse(boolean yaVoto) {}
}
