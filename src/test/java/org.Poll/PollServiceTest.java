package org.Poll;

import org.Poll.Model.OptionItem;
import org.Poll.Model.Poll;
import org.Poll.Services.OptionItemService;
import org.Poll.Services.PollService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class PollServiceTest {
    @Autowired
    private PollService pollService;

    @Autowired
    private OptionItemService optionItemService;

    Poll poll = new Poll("encuesta 1",new ArrayList<>());
    OptionItem op1 = new OptionItem("A","esta respuesta es correcta","");



    @BeforeEach
    void setUp(){
        pollService.createPoll(poll);
        //optionItemService.createOptionItem(op1);
    }


    @Test
    void crearYRecuperarPoll(){
        assertTrue(pollService.recuperar(poll.getId()).isPresent());
        assertEquals(pollService.recuperar(poll.getId()).get().getTitle(), poll.getTitle());
    }

    @Test
    void EliminarPoll(){
        pollService.deletePoll(poll.getId());
        assertFalse(pollService.recuperar(poll.getId()).isPresent());

    }

    @Test
    void añadirOptionItemAUnaPoll(){
        pollService.add(poll.getId(),op1);
        Poll newPoll = pollService.recuperar(poll.getId()).get();
        assertEquals(pollService.cantidadOpciones(newPoll.getId()),1);
        //esto funciona porque el cascadeType.all si ve un objeto perteneciente a poll que no esta guardado en la db, lo guarda
        assertEquals(optionItemService.getAll().size(),1);
    }


    @Test
    void eliminarUnaPollConOptionItems(){
        pollService.add(poll.getId(),op1);
        pollService.deletePoll(poll.getId());
        assertEquals(optionItemService.getAll().size(),0);
    }


    /*
    #este test funciona pero lo probe con info harcodeada, si hay empate en votos ya sea en 0 o en n, te trae el primero que encontro
    @Test
    void getOpcionMasVotada(){
        OptionItem newOption = pollService.getOptionMoreVoted(43L).orElseThrow(() -> new AssertionError("La opción más votada no fue encontrada."));
        assertEquals(32L,newOption.getId());

    }
    */
    @AfterEach
    void tearDown() {

        pollService.deleteAll();
    }

}