package org.Poll.Services;

import org.Poll.Config.CacheNames;
import org.Poll.Model.OptionItem;
import org.Poll.Persistence.OptionItemRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
@Transactional
public class OptionItemService {

    private final OptionItemRepository optionItemRepository;

    public OptionItemService(OptionItemRepository optionItemRepository) {
        this.optionItemRepository = optionItemRepository;
    }

    public void createOptionItem(OptionItem optionItem) {
        optionItemRepository.save(optionItem);
    }

    public void deleteOptionItem(Long idOptionItem) {
        optionItemRepository.deleteById(idOptionItem);
    }

    @Transactional(readOnly = true)
    public Optional<OptionItem> recuperar(Long idOptionItem) {
        return optionItemRepository.findById(idOptionItem);
    }

    @Transactional(readOnly = true)
    public List<OptionItem> getAll() {
        return optionItemRepository.findAll();
    }

    public void deleteAll() {
        optionItemRepository.deleteAll();
    }

    public void updateBody(Long id, String newBody) {
        OptionItem op = optionItemRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("OptionItem con ID " + id + " no encontrada."));
        op.updateBody(newBody);
    }

    // allEntries=true porque desde optionId no podemos derivar el pollId sin una query extra
    @CacheEvict(value = CacheNames.RESULTADOS, allEntries = true)
    public void vote(Long optionId) {
        OptionItem op = optionItemRepository.findById(optionId)
                .orElseThrow(() -> new NoSuchElementException("OptionItem con ID " + optionId + " no encontrada."));
        op.sumVote();
    }
}
