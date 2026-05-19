package org.Poll.Services;

import org.Poll.Config.CacheNames;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Persistence.PollRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@Transactional
public class PollService {

    private final PollRepository pollRepository;

    public PollService(PollRepository pollRepository) {
        this.pollRepository = pollRepository;
    }

    public void createPoll(Poll poll) {
        pollRepository.save(poll);
    }

    @CacheEvict(value = CacheNames.RESULTADOS, allEntries = true)
    public void deletePoll(Long idPoll) {
        pollRepository.deleteById(idPoll);
    }

    @Transactional(readOnly = true)
    public Optional<Poll> recuperar(Long idPoll) {
        return pollRepository.findByIdWithOptions(idPoll);
    }

    @Transactional(readOnly = true)
    public List<Poll> listarTodas() {
        return pollRepository.findAllWithOptions();
    }

    @CacheEvict(value = CacheNames.RESULTADOS, allEntries = true)
    public void deleteAll() {
        pollRepository.deleteAll();
    }

    public void add(Long pollId, OptionItem op1) {
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new NoSuchElementException("Poll con ID " + pollId + " no encontrada."));
        poll.add(op1);
    }

    @Transactional(readOnly = true)
    public int cantidadOpciones(Long id) {
        Poll poll = pollRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Poll con ID " + id + " no encontrada."));
        return poll.getOptions().size();
    }

    // Retorna null cuando la poll existe pero no tiene opciones; @Cacheable lo excluye con unless
    @Cacheable(value = CacheNames.RESULTADOS, key = "#id", unless = "#result == null")
    @Transactional(readOnly = true)
    public OptionItem getOptionMoreVoted(Long id) {
        Poll poll = pollRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Poll con ID " + id + " no encontrada."));
        return poll.getOptionMoreVoted().orElse(null);
    }
}
