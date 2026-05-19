package org.Poll;

import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Persistence.PollRepository;
import org.Poll.Services.PollService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PollServiceUnitTest {

    @Mock
    private PollRepository pollRepository;

    @InjectMocks
    private PollService pollService;

    private Poll poll;
    private OptionItem opcion;

    @BeforeEach
    void setUp() {
        opcion = new OptionItem("Opcion A", "", "");
        poll = new Poll("Encuesta test", new ArrayList<>(List.of(opcion)));
    }

    @Test
    void crearPoll_guardaEnRepositorio() {
        pollService.createPoll(poll);
        verify(pollRepository).save(poll);
    }

    @Test
    void recuperar_retornaOptionalConPoll() {
        when(pollRepository.findByIdWithOptions(1L)).thenReturn(Optional.of(poll));
        assertTrue(pollService.recuperar(1L).isPresent());
    }

    @Test
    void recuperar_retornaVacioCuandoNoExiste() {
        when(pollRepository.findByIdWithOptions(99L)).thenReturn(Optional.empty());
        assertTrue(pollService.recuperar(99L).isEmpty());
    }

    @Test
    void add_lanzaExcepcionSiPollNoExiste() {
        when(pollRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(NoSuchElementException.class,
                () -> pollService.add(99L, new OptionItem("X", "", "")));
    }

    @Test
    void getOptionMoreVoted_retornaLaOpcionConMasVotos() {
        OptionItem ganador = new OptionItem("Ganador", "", "");
        ganador.sumVote();
        ganador.sumVote();
        Poll pollConOpciones = new Poll("Encuesta votos", new ArrayList<>(List.of(opcion, ganador)));

        when(pollRepository.findById(1L)).thenReturn(Optional.of(pollConOpciones));

        OptionItem resultado = pollService.getOptionMoreVoted(1L);
        assertNotNull(resultado);
        assertEquals("Ganador", resultado.getCuerpo());
    }

    @Test
    void getOptionMoreVoted_retornaNull_cuandoNoHayOpciones() {
        Poll pollVacio = new Poll("Sin opciones", new ArrayList<>());
        when(pollRepository.findById(1L)).thenReturn(Optional.of(pollVacio));

        assertNull(pollService.getOptionMoreVoted(1L));
    }
}
