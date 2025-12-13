package org.Poll;

import org.Poll.Model.OptionItem;
import org.Poll.Services.OptionItemService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class OptionItemTest {

    @Autowired
    private OptionItemService optionItemService;

    OptionItem op1 = new OptionItem("A","esta respuesta es correcta","");

    @BeforeEach
    void setUp(){
        optionItemService.createOptionItem(op1);
    }

    @Test
    void crearYrecuperarOptionItem(){
        assertTrue(optionItemService.recuperar(op1.getId()).isPresent());
    }

    @Test
    void eliminarOptiomItem(){
        optionItemService.deleteOptionItem(op1.getId());
        assertFalse(optionItemService.recuperar(op1.getId()).isPresent());
    }

    @Test
    void modficarCuerpoAUnOption(){
        optionItemService.updateBody(op1.getId(), "B");
        assertEquals("B",optionItemService.recuperar(op1.getId()).get().getCuerpo());
    }

    @AfterEach
    void tearDown(){
        optionItemService.deleteAll();
    }

}
