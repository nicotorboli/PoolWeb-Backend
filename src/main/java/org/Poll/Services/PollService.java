package org.Poll.Services;

import jakarta.transaction.Transactional;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Persistence.PollRepository;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@Transactional
public class PollService {

    private final PollRepository pollRepository;


    public PollService(PollRepository pollRepository){
        this.pollRepository = pollRepository;
    }


    public void createPoll(Poll poll){
        pollRepository.save(poll);
    }

    public void deletePoll(Long idPoll){
        pollRepository.deleteById(idPoll);
    }

    public Optional<Poll> recuperar(Long idPoll){
        return pollRepository.findById(idPoll);
    }

    public void deleteAll() {
        pollRepository.deleteAll();
    }

    public void add(Long pollId, OptionItem op1) {
        Poll poll = pollRepository.findById(pollId).orElseThrow(() -> new NoSuchElementException("Poll con ID " + pollId + " no encontrada."));;
        poll.add(op1);
        pollRepository.save(poll);
    }

    public int cantidadOpciones(Long id) {
        Poll poll = pollRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Poll con ID " + id + " no encontrada."));
        return poll.getOptions().size();
    }

    public Optional<OptionItem> getOptionMoreVoted(Long id) {
        Poll poll = pollRepository.findById(id).orElseThrow(() -> new NoSuchElementException("Poll con ID " + id + " no encontrada."));;
        return poll.getOptionMoreVoted();

    }
}
