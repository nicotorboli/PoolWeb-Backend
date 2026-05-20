package org.Poll;

import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Tests exhaustivos de Poll.calcularTopResultados() — la lógica que decide
 * qué nominados se muestran en el podio de cada categoría.
 */
class PollTopResultadosTest {

    // Helper: crea opción con N votos y un id (para poder distinguir en asserts).
    private static OptionItem opcion(String nombre, int votos) {
        OptionItem op = new OptionItem(nombre, "", "");
        op.setVotosTotales(votos);
        return op;
    }

    private static Poll pollCon(int topResultados, OptionItem... opciones) {
        Poll p = new Poll("Categoría test", new ArrayList<>(List.of(opciones)));
        p.setTopResultados(topResultados);
        return p;
    }

    // ─────────────────────────────────────────────────────────────────
    // CASOS SIN VOTOS
    // ─────────────────────────────────────────────────────────────────
    @Nested
    @DisplayName("Sin votos")
    class SinVotos {

        @Test
        @DisplayName("Top 1 sin votos → lista vacía (no falsos ganadores)")
        void top1_sinVotos_devuelveVacio() {
            Poll p = pollCon(1, opcion("A", 0), opcion("B", 0));
            assertTrue(p.calcularTopResultados().isEmpty());
        }

        @Test
        @DisplayName("Top 3 sin votos → lista vacía")
        void top3_sinVotos_devuelveVacio() {
            Poll p = pollCon(3, opcion("A", 0), opcion("B", 0), opcion("C", 0));
            assertTrue(p.calcularTopResultados().isEmpty());
        }

        @Test
        @DisplayName("Top 1 sin opciones → lista vacía")
        void top1_sinOpciones_devuelveVacio() {
            Poll p = pollCon(1);
            assertTrue(p.calcularTopResultados().isEmpty());
        }

        @Test
        @DisplayName("Top 5 con votos pero algunos en 0 → solo los que tienen votos")
        void top5_parcialesEn0_filtraLosVacios() {
            Poll p = pollCon(5,
                    opcion("Ganador", 3),
                    opcion("Segundo", 0),
                    opcion("Tercero", 0));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(1, top.size());
            assertEquals("Ganador", top.get(0).getCuerpo());
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // MENOS OPCIONES QUE EL TOP
    // ─────────────────────────────────────────────────────────────────
    @Nested
    @DisplayName("Menos opciones que el top pedido")
    class MenosOpcionesQueTop {

        @Test
        @DisplayName("Top 3 con solo 2 nominados con votos → devuelve los 2")
        void top3_con2Opciones_devuelveLas2() {
            Poll p = pollCon(3, opcion("A", 5), opcion("B", 3));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(2, top.size());
            assertEquals("A", top.get(0).getCuerpo());
            assertEquals("B", top.get(1).getCuerpo());
        }

        @Test
        @DisplayName("Top 10 con 4 nominados → devuelve los 4 ordenados")
        void top10_con4Opciones_devuelveLas4Ordenadas() {
            Poll p = pollCon(10,
                    opcion("A", 1), opcion("B", 4), opcion("C", 2), opcion("D", 3));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(4, top.size());
            assertEquals(List.of("B", "D", "C", "A"),
                    top.stream().map(OptionItem::getCuerpo).toList());
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // EMPATES — el core de la lógica
    // ─────────────────────────────────────────────────────────────────
    @Nested
    @DisplayName("Empates")
    class Empates {

        @Test
        @DisplayName("Top 1 con empate en el primer puesto → muestra a todos los empatados")
        void top1_conEmpateEn1er_muestraTodos() {
            Poll p = pollCon(1, opcion("A", 5), opcion("B", 5), opcion("C", 3));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(2, top.size(), "Top 1 con empate doble → 2 ganadores");
            assertTrue(top.stream().allMatch(o -> o.getVotosTotales() == 5));
        }

        @Test
        @DisplayName("Top 1 con empate triple → muestra los 3")
        void top1_conEmpateTriple_muestraLos3() {
            Poll p = pollCon(1, opcion("A", 5), opcion("B", 5), opcion("C", 5), opcion("D", 1));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(3, top.size());
            assertTrue(top.stream().allMatch(o -> o.getVotosTotales() == 5));
        }

        @Test
        @DisplayName("Top 3 con empate en el 3er puesto → incluye los empatados extra")
        void top3_conEmpateEnUltimo_incluyeExtras() {
            Poll p = pollCon(3,
                    opcion("Oro", 10), opcion("Plata", 8),
                    opcion("Bronce1", 5), opcion("Bronce2", 5), opcion("Bronce3", 5),
                    opcion("Cuarto", 1));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(5, top.size(), "Top 3 con triple empate en bronce → 5 nominados");
            assertEquals(10, top.get(0).getVotosTotales());
            assertEquals(8, top.get(1).getVotosTotales());
            // Los 3 últimos deberían tener 5 votos
            assertTrue(top.subList(2, 5).stream().allMatch(o -> o.getVotosTotales() == 5));
        }

        @Test
        @DisplayName("Top 3 con todos empatados en el 2do puesto y 1 ganador único")
        void top3_unGanadorYEmpateEn2do_muestraTodos() {
            // Caso del user: [10, 5, 5, 5, 5] con top 3
            Poll p = pollCon(3,
                    opcion("Ganador", 10),
                    opcion("E1", 5), opcion("E2", 5), opcion("E3", 5), opcion("E4", 5));
            List<OptionItem> top = p.calcularTopResultados();
            // El ganador único + 4 empatados en 2do = 5 nominados
            assertEquals(5, top.size());
            assertEquals(10, top.get(0).getVotosTotales());
            assertTrue(top.subList(1, 5).stream().allMatch(o -> o.getVotosTotales() == 5));
        }

        @Test
        @DisplayName("Top 3 con todos empatados (sin ganador único) → muestra a todos")
        void top3_todosEmpatadosMismosVotos_muestraTodos() {
            // [5, 5, 5, 5] con top 3 → ¿4? Sí, porque el corte en 3er puesto sigue siendo 5
            Poll p = pollCon(3,
                    opcion("A", 5), opcion("B", 5), opcion("C", 5), opcion("D", 5));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(4, top.size(), "Todos empatados → todos van al podio");
        }

        @Test
        @DisplayName("Top 1 con todos empatados → muestra a todos")
        void top1_todosEmpatados_muestraTodos() {
            Poll p = pollCon(1, opcion("A", 3), opcion("B", 3), opcion("C", 3));
            assertEquals(3, p.calcularTopResultados().size());
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // CASOS NORMALES (sin empates, suficientes opciones)
    // ─────────────────────────────────────────────────────────────────
    @Nested
    @DisplayName("Casos normales")
    class CasosNormales {

        @Test
        @DisplayName("Top 1 con ganador único")
        void top1_ganadorUnico() {
            Poll p = pollCon(1, opcion("Ganador", 10), opcion("B", 5), opcion("C", 3));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(1, top.size());
            assertEquals("Ganador", top.get(0).getCuerpo());
        }

        @Test
        @DisplayName("Top 3 con podio claro [10, 8, 5]")
        void top3_podioClaro() {
            Poll p = pollCon(3,
                    opcion("A", 10), opcion("B", 8), opcion("C", 5),
                    opcion("D", 3), opcion("E", 1));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(3, top.size());
            assertEquals(List.of(10, 8, 5),
                    top.stream().map(OptionItem::getVotosTotales).toList());
        }

        @Test
        @DisplayName("Top 5 ordenado correctamente")
        void top5_ordenado() {
            Poll p = pollCon(5,
                    opcion("A", 1), opcion("B", 9), opcion("C", 7),
                    opcion("D", 3), opcion("E", 5));
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(List.of(9, 7, 5, 3, 1),
                    top.stream().map(OptionItem::getVotosTotales).toList());
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // ROBUSTEZ — valores extraños
    // ─────────────────────────────────────────────────────────────────
    @Nested
    @DisplayName("Robustez")
    class Robustez {

        @Test
        @DisplayName("topResultados null → trata como 1")
        void topResultadosNull_seComportaComoTop1() {
            Poll p = pollCon(1, opcion("Ganador", 10), opcion("B", 5));
            p.setTopResultados(null);
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(1, top.size());
            assertEquals("Ganador", top.get(0).getCuerpo());
        }

        @Test
        @DisplayName("Opción con votosTotales null → la ignora")
        void opcionConVotosNull_laIgnora() {
            Poll p = pollCon(3, opcion("A", 5));
            OptionItem sinVotos = new OptionItem("Raro", "", "");
            sinVotos.setVotosTotales(null);
            p.getOptions().add(sinVotos);
            List<OptionItem> top = p.calcularTopResultados();
            assertEquals(1, top.size());
            assertEquals("A", top.get(0).getCuerpo());
        }
    }
}
