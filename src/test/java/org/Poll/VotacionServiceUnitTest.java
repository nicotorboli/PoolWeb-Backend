package org.Poll;

import org.Poll.Model.AdminUsuario;
import org.Poll.Model.Evento;
import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Model.Votante;
import org.Poll.Persistence.EventoRepository;
import org.Poll.Persistence.PollRepository;
import org.Poll.Persistence.VotanteRepository;
import org.Poll.Persistence.VotoRepository;
import org.Poll.Services.VotacionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VotacionServiceUnitTest {

    @Mock private EventoRepository eventoRepository;
    @Mock private PollRepository pollRepository;
    @Mock private VotanteRepository votanteRepository;
    @Mock private VotoRepository votoRepository;
    @InjectMocks private VotacionService votacionService;

    private Evento evento;
    private Poll poll;
    private OptionItem opcion;

    @BeforeEach
    void setUp() {
        AdminUsuario admin = new AdminUsuario("a@test.com", "A");
        admin.setId(1L);
        evento = new Evento("Awards", null, admin);
        evento.setId(100L);
        opcion = new OptionItem("Opt", "", "");
        opcion.setId(50L);
        poll = new Poll("Cat", evento, new ArrayList<>(List.of(opcion)));
        poll.setId(10L);
    }

    @Test
    void votar_falla_siVotacionCerrada() {
        evento.setFechaCierre(LocalDateTime.now().minusDays(1));
        when(eventoRepository.findById(100L)).thenReturn(Optional.of(evento));

        assertThrows(IllegalStateException.class,
                () -> votacionService.votar(100L, "test@mail.com", List.of(50L)));
    }

    @Test
    void votar_falla_siYaVotoEnLaCategoria() {
        when(eventoRepository.findById(100L)).thenReturn(Optional.of(evento));
        Votante existente = new Votante("test@mail.com", evento);
        existente.setId(200L);
        when(votanteRepository.findByIdentificadorAndEventoId("test@mail.com", 100L))
                .thenReturn(Optional.of(existente));
        when(pollRepository.findByOpcionId(50L)).thenReturn(Optional.of(poll));
        when(votoRepository.existsByVotanteIdAndPollId(200L, 10L)).thenReturn(true);

        IllegalStateException ex = assertThrows(IllegalStateException.class,
                () -> votacionService.votar(100L, "test@mail.com", List.of(50L)));
        assertTrue(ex.getMessage().contains("Ya votaste"));
    }

    @Test
    void votar_creaVotanteSiNoExiste() {
        when(eventoRepository.findById(100L)).thenReturn(Optional.of(evento));
        when(votanteRepository.findByIdentificadorAndEventoId("nuevo@mail.com", 100L))
                .thenReturn(Optional.empty());
        when(votanteRepository.save(any())).thenAnswer(i -> {
            Votante v = i.getArgument(0);
            v.setId(300L);
            return v;
        });
        when(pollRepository.findByOpcionId(50L)).thenReturn(Optional.of(poll));
        when(votoRepository.existsByVotanteIdAndPollId(any(), any())).thenReturn(false);

        votacionService.votar(100L, "nuevo@mail.com", List.of(50L));

        verify(votanteRepository).save(any(Votante.class));
        verify(votoRepository).save(any());
        assertEquals(1, opcion.getVotosTotales());
    }

    @Test
    void yaVotoEnCategoria_retornaFalseSiNoExisteVotante() {
        when(votanteRepository.findByIdentificadorAndEventoId("nuevo@mail.com", 100L))
                .thenReturn(Optional.empty());

        assertFalse(votacionService.yaVotoEnCategoria("nuevo@mail.com", 100L, 10L));
    }
}
