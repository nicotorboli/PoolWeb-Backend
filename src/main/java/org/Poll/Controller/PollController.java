package org.Poll.Controller;


import org.Poll.Dto.PollCreationRequest;
import org.Poll.Model.Poll;
import org.Poll.Services.PollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/poll")
public class PollController {

    @Autowired
    private PollService pollService;

    @PostMapping
    public void createPoll(@RequestBody PollCreationRequest request){
        pollService.createPoll(request.aModelo());
    }

}
