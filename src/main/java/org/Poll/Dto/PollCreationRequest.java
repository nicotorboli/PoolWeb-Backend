package org.Poll.Dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;

import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
public class PollCreationRequest {
    private String title;
    private List<OptionItemRequest> options;

    public Poll aModelo() {
        List<OptionItem> newOptions = options.stream().map(opReq -> opReq.aModelo()).collect(Collectors.toList());
        Poll newPoll = new Poll(this.title,newOptions);
        return newPoll;
    }
}