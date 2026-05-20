package org.Poll;

import org.Poll.Model.AdminUsuario;
import org.Poll.Model.Evento;
import org.Poll.Model.OptionItem;
import org.Poll.Persistence.AdminUsuarioRepository;
import org.Poll.Persistence.EventoRepository;
import org.Poll.Persistence.PollRepository;
import org.Poll.Services.EventoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EventoServiceUnitTest {

    @Mock private EventoRepository eventoRepository;
    @Mock private AdminUsuarioRepository adminRepository;
    @Mock private PollRepository pollRepository;
    @InjectMocks private EventoService eventoService;

    private AdminUsuario adminFree;
    private AdminUsuario adminPro;

    @BeforeEach
    void setUp() {
        adminFree = new AdminUsuario("free@test.com", "Free User");
        adminFree.setId(1L);
        adminPro = new AdminUsuario("pro@test.com", "Pro User");
        adminPro.setId(2L);
        adminPro.setPlan(AdminUsuario.Plan.PRO);
    }

    @Test
    void crearEvento_admiteHastaUnoEnPlanFree() {
        when(adminRepository.findById(1L)).thenReturn(Optional.of(adminFree));
        when(eventoRepository.countByAdminIdAndActivoTrue(1L)).thenReturn(0L);
        when(eventoRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Evento ev = eventoService.crear("Awards", null, 1L);

        assertEquals("Awards", ev.getNombre());
        assertNotNull(ev.getShortCode());
        assertEquals(8, ev.getShortCode().length());
    }

    @Test
    void crearEvento_falla_siFreeYaTieneUnoActivo() {
        when(adminRepository.findById(1L)).thenReturn(Optional.of(adminFree));
        when(eventoRepository.countByAdminIdAndActivoTrue(1L)).thenReturn(1L);

        IllegalStateException ex = assertThrows(IllegalStateException.class,
                () -> eventoService.crear("Otro", null, 1L));
        assertTrue(ex.getMessage().contains("FREE"));
    }

    @Test
    void crearEvento_proPuedeCrearVarios() {
        when(adminRepository.findById(2L)).thenReturn(Optional.of(adminPro));
        when(eventoRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        assertDoesNotThrow(() -> eventoService.crear("E1", null, 2L));
        assertDoesNotThrow(() -> eventoService.crear("E2", null, 2L));
        verify(eventoRepository, times(2)).save(any());
    }

    @Test
    void agregarCategoria_falla_siEventoCerrado() {
        Evento ev = new Evento("Cerrado", LocalDateTime.now().minusDays(1), adminFree);
        ev.setId(10L);
        when(eventoRepository.findById(10L)).thenReturn(Optional.of(ev));

        assertThrows(IllegalStateException.class,
                () -> eventoService.agregarCategoria(10L, "Cat", List.of(), 1L));
    }

    @Test
    void agregarCategoria_falla_siNoEsAdminDelEvento() {
        Evento ev = new Evento("E", null, adminFree);
        ev.setId(10L);
        when(eventoRepository.findById(10L)).thenReturn(Optional.of(ev));

        assertThrows(IllegalStateException.class,
                () -> eventoService.agregarCategoria(10L, "Cat", List.of(), 999L));
    }

    @Test
    void agregarCoAdmin_requierePro() {
        Evento ev = new Evento("E", null, adminFree);
        ev.setId(10L);
        when(eventoRepository.findById(10L)).thenReturn(Optional.of(ev));

        IllegalStateException ex = assertThrows(IllegalStateException.class,
                () -> eventoService.agregarCoAdmin(10L, "otro@test.com", 1L));
        assertTrue(ex.getMessage().contains("PRO"));
    }

    @Test
    void getPresentacion_falla_siVotacionAbierta() {
        Evento ev = new Evento("E", null, adminFree);
        ev.setId(10L);
        ev.setActivo(true);
        when(eventoRepository.findById(10L)).thenReturn(Optional.of(ev));

        assertThrows(IllegalStateException.class, () -> eventoService.getPresentacion(10L));
    }

    @Test
    void recuperarPorShortCode_devuelveEvento() {
        Evento ev = new Evento("E", null, adminFree);
        when(eventoRepository.findByShortCode("abc12345")).thenReturn(Optional.of(ev));

        assertEquals(ev, eventoService.recuperarPorShortCode("abc12345"));
    }

    @Test
    void recuperarPorShortCode_lanzaExcepcionSiNoExiste() {
        when(eventoRepository.findByShortCode("noexiste")).thenReturn(Optional.empty());
        assertThrows(NoSuchElementException.class,
                () -> eventoService.recuperarPorShortCode("noexiste"));
    }
}
