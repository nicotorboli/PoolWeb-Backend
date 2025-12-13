package org.Poll.Controller;

import org.Poll.Services.OptionItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/options")
public class OptionItemController {

    @Autowired
    private OptionItemService optionItemService;

    @PostMapping("/{optionId}/vote")
    public void vote(@PathVariable Long optionId){
        optionItemService.vote(optionId);
    }
}
