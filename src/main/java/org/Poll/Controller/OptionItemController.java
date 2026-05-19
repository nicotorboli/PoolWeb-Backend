package org.Poll.Controller;

import org.Poll.Services.OptionItemService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/options")
public class OptionItemController {

    private final OptionItemService optionItemService;

    public OptionItemController(OptionItemService optionItemService) {
        this.optionItemService = optionItemService;
    }

    @PostMapping("/{optionId}/vote")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void vote(@PathVariable Long optionId) {
        optionItemService.vote(optionId);
    }
}
