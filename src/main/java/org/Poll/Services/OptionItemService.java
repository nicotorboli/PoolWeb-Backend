package org.Poll.Services;

import org.Poll.Model.OptionItem;

import org.Poll.Persistence.OptionItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@Transactional
public class OptionItemService {

    private final OptionItemRepository optionItemRepository;

    public OptionItemService(OptionItemRepository optionItemRepository){
        this.optionItemRepository = optionItemRepository;
    }

    public void createOptionItem(OptionItem optionItem){
        optionItemRepository.save(optionItem);
    }

    public void deleteOptionItem(Long idOptionItem){
        optionItemRepository.deleteById(idOptionItem);
    }

    public Optional<OptionItem> recuperar(Long idOptionItem){
        return optionItemRepository.findById(idOptionItem);
    }

    public List<OptionItem> getAll(){
        return optionItemRepository.findAll() ;
    }

    public void deleteAll() {
        optionItemRepository.deleteAll();
    }

    public void updateBody(Long id, String newBody) {
        OptionItem newOp = optionItemRepository.findById(id).orElseThrow(() -> new NoSuchElementException("OptionItem con ID " + id + " no encontrada."));
        newOp.updateBody(newBody);
        optionItemRepository.save(newOp);

    }

    public void vote(Long optionId) {
        OptionItem newOptionItem = optionItemRepository.findById(optionId).orElseThrow(() -> new NoSuchElementException("OptionItem con ID " + optionId + " no encontrada."));
        newOptionItem.sumVote();
        optionItemRepository.save(newOptionItem);
    }
}
