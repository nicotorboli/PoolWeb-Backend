package org.Poll.Dto;

import lombok.Getter;
import lombok.Setter;
import org.Poll.Model.Poll;

import java.util.List;

@Getter
@Setter
public class PollResponse {
    private Long id;
    private String title;
    private Boolean isActive;
    private List<OptionItemResponse> options;

    public PollResponse() {}

    public static PollResponse desdeModelo(Poll poll) {
        PollResponse dto = new PollResponse();
        dto.setId(poll.getId());
        dto.setTitle(poll.getTitle());
        dto.setIsActive(poll.getIsActive());
        dto.setOptions(poll.getOptions().stream()
                .map(OptionItemResponse::desdeModelo)
                .toList());
        return dto;
    }
}
