package org.Poll;

import org.Poll.Model.OptionItem;
import org.Poll.Persistence.OptionItemRepository;
import org.Poll.Services.OptionItemService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OptionItemServiceUnitTest {

    @Mock
    private OptionItemRepository optionItemRepository;

    @InjectMocks
    private OptionItemService optionItemService;

    private OptionItem opcion;

    @BeforeEach
    void setUp() {
        opcion = new OptionItem("Opcion A", "material", "accion");
    }

    @Test
    void vote_incrementaVotos() {
        when(optionItemRepository.findById(1L)).thenReturn(Optional.of(opcion));
        optionItemService.vote(1L);
        assertEquals(1, opcion.getVotosTotales());
    }

    @Test
    void vote_lanzaExcepcionSiNoExiste() {
        when(optionItemRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(NoSuchElementException.class, () -> optionItemService.vote(99L));
    }

    @Test
    void updateBody_actualizaCuerpo() {
        when(optionItemRepository.findById(1L)).thenReturn(Optional.of(opcion));
        optionItemService.updateBody(1L, "Nuevo cuerpo");
        assertEquals("Nuevo cuerpo", opcion.getCuerpo());
    }

    @Test
    void updateBody_lanzaExcepcionSiNoExiste() {
        when(optionItemRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(NoSuchElementException.class,
                () -> optionItemService.updateBody(99L, "x"));
    }
}
