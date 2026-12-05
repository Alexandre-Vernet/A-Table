package com.a_table.recipesaved;

import com.a_table.config.mapper.RecipeMapper;
import com.a_table.config.mapper.UserMapper;
import com.a_table.recipe.Recipe;
import com.a_table.recipe.RecipeEntity;
import com.a_table.user.UserEntity;
import com.a_table.user.UserService;
import com.a_table.utils.Paginate;
import jakarta.annotation.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RecipeSavedService {

    @Resource
    RecipeSavedRepository recipeSavedRepository;

    @Resource
    UserService userService;

    @Resource
    RecipeMapper recipeMapper;

    @Resource
    UserMapper userMapper;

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
        return getRecipeSavedEntity(recipe) != null;
    }

    public void toggleRecipe(Recipe recipe) {
        RecipeSavedEntity existing = getRecipeSavedEntity(recipe);
        if (existing != null) {
            recipeSavedRepository.delete(existing);
            return;
        }

        UserEntity userEntity = userMapper.dtoToEntity(userService.getCurrentUser());
        RecipeEntity recipeEntity = recipeMapper.dtoToEntity(recipe);

        RecipeSavedEntity recipeSavedEntity = new RecipeSavedEntity();
        recipeSavedEntity.setUser(userEntity);
        recipeSavedEntity.setRecipe(recipeEntity);
        recipeSavedRepository.save(recipeSavedEntity);
    }

    private RecipeSavedEntity getRecipeSavedEntity(Recipe recipe) {
        UserEntity userEntity = userMapper.dtoToEntity(userService.getCurrentUser());
        RecipeEntity recipeEntity = recipeMapper.dtoToEntity(recipe);
        return recipeSavedRepository.findByUserAndRecipe(userEntity, recipeEntity);
    }
}
