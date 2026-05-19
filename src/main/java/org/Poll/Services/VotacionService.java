package org.Poll.Services;

import org.Poll.Model.Evento;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Model.Votante;
import org.Poll.Model.Voto;
import org.Poll.Persistence.EventoRepository;
import org.Poll.Persistence.PollRepository;
import org.Poll.Persistence.VotanteRepository;
import org.Poll.Persistence.VotoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional
public class VotacionService {

    private final EventoRepository eventoRepository;
    private final PollRepository pollRepository;
    private final VotanteRepository votanteRepository;
    private final VotoRepository votoRepository;

    public VotacionService(EventoRepository eventoRepository, PollRepository pollRepository,
                           VotanteRepository votanteRepository, VotoRepository votoRepository) {
        this.eventoRepository = eventoRepository;
        this.pollRepository = pollRepository;
        this.votanteRepository = votanteRepository;
        this.votoRepository = votoRepository;
    }

    // Registra o recupera el votante, valida y registra todos sus votos de una vez
    public void votar(Long eventoId, String identificador, List<Long> opcionIds) {
        Evento evento = eventoRepository.findById(eventoId)
                .orElseThrow(() -> new NoSuchElementException("Evento con ID " + eventoId + " no encontrado."));

        if (evento.votacionCerrada()) {
            throw new IllegalStateException("La votación de este evento ya cerró.");
        }

        Votante votante = votanteRepository
                .findByIdentificadorAndEventoId(identificador, eventoId)
                .orElseGet(() -> votanteRepository.save(new Votante(identificador, evento)));

        for (Long opcionId : opcionIds) {
            Poll poll = pollRepository.findByOpcionId(opcionId)
                    .orElseThrow(() -> new NoSuchElementException("Opción con ID " + opcionId + " no encontrada."));

            if (votoRepository.existsByVotanteIdAndOpcionPollId(votante.getId(), poll.getId())) {
                throw new IllegalStateException("Ya votaste en la categoría: " + poll.getTitle());
            }

            OptionItem opcion = poll.getOptions().stream()
                    .filter(o -> o.getId().equals(opcionId))
                    .findFirst()
                    .orElseThrow();

            votoRepository.save(new Voto(votante, opcion));
            opcion.sumVote();
        }
    }

    @Transactional(readOnly = true)
    public boolean yaVotoEnCategoria(String identificador, Long eventoId, Long pollId) {
        return votanteRepository.findByIdentificadorAndEventoId(identificador, eventoId)
                .map(v -> votoRepository.existsByVotanteIdAndOpcionPollId(v.getId(), pollId))
                .orElse(false);
    }
}
