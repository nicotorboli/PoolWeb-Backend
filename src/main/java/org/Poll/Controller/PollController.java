package org.Poll.Controller;


import org.Poll.Dto.OptionItemRequest;
import org.Poll.Dto.OptionItemResponse;
import org.Poll.Dto.PollCreationRequest;
import org.Poll.Model.Poll;
import org.Poll.Services.PollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/poll")
public class PollController {

    @Autowired
    private PollService pollService;

    @PostMapping
    public void createPoll(@RequestBody PollCreationRequest request){
        pollService.createPoll(request.aModelo());
    }

    // tal vez convenga hacer un OptionItemDTO que tenga ambos mensajes
    @GetMapping("/{id}/results")
    public ResponseEntity<OptionItemResponse>  getResult(@PathVariable Long id){
        return pollService.getOptionMoreVoted(id).map(OptionItemResponse::desdeModelo).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.status(HttpStatus.NO_CONTENT).build());
    }

}
