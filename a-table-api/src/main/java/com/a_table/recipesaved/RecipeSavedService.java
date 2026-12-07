package com.a_table.recipesaved;

import com.a_table.config.mapper.RecipeMapper;
import com.a_table.exception.RecipeNotFoundException;
import com.a_table.recipe.Recipe;
import com.a_table.recipe.RecipeEntity;
import com.a_table.recipe.RecipeRepository;
import com.a_table.user.UserEntity;
import com.a_table.user.UserService;
import com.a_table.utils.Paginate;
import jakarta.annotation.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Transactional
public class RecipeSavedService {

    @Resource
    RecipeSavedRepository recipeSavedRepository;

    @Resource
    RecipeRepository recipeRepository;

    @Resource
    UserService userService;

    @Resource
    RecipeMapper recipeMapper;

    public Paginate<Recipe> getSavedRecipes(int page, int size, String category, String search) {
        Pageable pageable = PageRequest.of(page, size);
        Page<RecipeEntity> recipeEntityPage;

        Long userId = userService.getCurrentUser().getId();
        if (category != null && search == null) {
            recipeEntityPage = recipeSavedRepository.findByUserAndCategory(userId, category, pageable);
        } else if (category == null && search != null) {
            recipeEntityPage = recipeSavedRepository.findByUserAndSearch(userId, search, pageable);
        } else if (category != null) {
            recipeEntityPage = recipeSavedRepository.findAllBySearchAndCategoryIgnoreAccent(userId, search, category, pageable);
        } else {
            recipeEntityPage = recipeSavedRepository.findByUser(userId, pageable);
        }

        return new Paginate<>(
                recipeMapper.entityToDtoList(recipeEntityPage.getContent()),
                recipeEntityPage.getNumber(),
                recipeEntityPage.getSize(),
                recipeEntityPage.getTotalElements(),
                recipeEntityPage.getTotalPages(),
                recipeEntityPage.isLast()
        );
    }

    public boolean isRecipeSaved(Recipe recipe) {
        return getRecipeSavedEntity(recipe).isPresent();
    }

    public void toggleRecipe(Recipe recipe) {
        Optional<RecipeSavedEntity> existing = getRecipeSavedEntity(recipe);
        if (existing.isPresent()) {
            recipeSavedRepository.delete(existing.get());
            return;
        }

        Long currentUserId = userService.getCurrentUser().getId();
        RecipeEntity recipeEntity = recipeRepository.findById(recipe.getId()).orElseThrow(RecipeNotFoundException::new);

        RecipeSavedEntity recipeSavedEntity = new RecipeSavedEntity();
        recipeSavedEntity.setUser(UserEntity.builder().id(currentUserId).build());
        recipeSavedEntity.setRecipe(recipeEntity);
        recipeSavedRepository.save(recipeSavedEntity);
    }

    private Optional<RecipeSavedEntity> getRecipeSavedEntity(Recipe recipe) {
        Long currentUserId = userService.getCurrentUser().getId();
        return recipeSavedRepository.findByUser_IdAndRecipe_Id(currentUserId, recipe.getId());
    }
}
