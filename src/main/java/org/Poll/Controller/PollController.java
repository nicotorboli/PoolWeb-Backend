package org.Poll.Controller;

import org.Poll.Dto.OptionItemResponse;
import org.Poll.Dto.PollCreationRequest;
import org.Poll.Dto.PollResponse;
import org.Poll.Model.OptionItem;
import org.Poll.Services.PollService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/poll")
public class PollController {

    private final PollService pollService;

    public PollController(PollService pollService) {
        this.pollService = pollService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void createPoll(@RequestBody PollCreationRequest request) {
        pollService.createPoll(request.aModelo());
    }

    @GetMapping
    public List<PollResponse> listarTodas() {
        return pollService.listarTodas().stream()
                .map(PollResponse::desdeModelo)
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PollResponse> getPoll(@PathVariable Long id) {
        return pollService.recuperar(id)
                .map(PollResponse::desdeModelo)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/results")
    public ResponseEntity<OptionItemResponse> getResult(@PathVariable Long id) {
        OptionItem opcion = pollService.getOptionMoreVoted(id);
        if (opcion == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(OptionItemResponse.desdeModelo(opcion));
    }
}
