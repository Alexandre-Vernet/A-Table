package com.a_table.recipe;

import com.a_table.config.mapper.RecipeMapper;
import com.a_table.config.mapper.UserMapper;
import com.a_table.user.User;
import com.a_table.exception.InvalidCategoryException;
import com.a_table.exception.RecipeCantBeDeleted;
import com.a_table.exception.RecipeCantBeUpdated;
import com.a_table.exception.RecipeNotFoundException;
import com.a_table.recipesaved.RecipeSavedRepository;
import com.a_table.recipestep.RecipeStepEntity;
import com.a_table.user.UserService;
import com.a_table.utils.ImageUtils;
import com.a_table.utils.Paginate;
import jakarta.annotation.Nullable;
import jakarta.annotation.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;

@Service
@Transactional
public class RecipeService {

    @Resource
    RecipeRepository recipeRepository;

    @Resource
    UserService userService;

    @Resource
    RecipeMapper recipeMapper;

    @Resource
    UserMapper userMapper;

    @Resource
    RecipeSavedRepository recipeSavedRepository;

    public Paginate<Recipe> getRecipes(int page, int size, @Nullable() String category, @Nullable String search) {
        Pageable pageable = PageRequest.of(page, size);
        Page<RecipeEntity> recipeEntityPage;

        if (category != null && search == null) {
            recipeEntityPage = recipeRepository.findAllByCategoryIgnoreCase(category, pageable);
        } else if (category == null && search != null) {
            recipeEntityPage = recipeRepository.findAllBySearchIgnoreAccent(search, pageable);
        } else if (category != null) {
            recipeEntityPage = recipeRepository.findAllBySearchAndCategoryIgnoreAccent(search, category, pageable);
        } else {
            recipeEntityPage = recipeRepository.findAll(pageable);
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

    public Paginate<Recipe> getUserRecipes(Long id, int page, int size, String category) {
        User user = userService.getUser(id);

        Pageable pageable = PageRequest.of(page, size);
        Page<RecipeEntity> recipeEntityPage;

        if (category != null) {
            recipeEntityPage = recipeRepository.findByUserAndCategory(userMapper.dtoToEntity(user), category, pageable);
        } else {
            recipeEntityPage = recipeRepository.findByUser(userMapper.dtoToEntity(user), pageable);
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

    public Recipe getRecipe(Long id) {
        RecipeEntity recipeEntity = recipeRepository.findById(id).orElseThrow(RecipeNotFoundException::new);
        recipeEntity.getSteps().sort(Comparator.comparingInt(RecipeStepEntity::getStepNumber));
        return recipeMapper.entityToDto(recipeEntity);
    }

    public Recipe createRecipe(Recipe recipe) {
        boolean categoryValid = Category.categoryValid(recipe.getCategory());
        if (!categoryValid) {
            throw new InvalidCategoryException();
        }

        // A client could otherwise supply an id (its own or someone else's) for the recipe or
        // its ingredients/steps; since these entities use IDENTITY generation, Spring Data JPA
        // would treat a non-null id as "existing" and merge-overwrite that row instead of
        // inserting a new one. Creation must always produce fresh rows.
        recipe.setId(null);
        recipe.getIngredients().forEach(i -> i.setId(null));
        recipe.getSteps().forEach(s -> s.setId(null));

        recipe.setName(recipe.getName().trim());
        if (recipe.getNote() != null) {
            recipe.setNote(recipe.getNote().trim());
        }

        recipe.getSteps().forEach(step -> step.setDescription(step.getDescription().trim()));

        User user = userService.getCurrentUser();

        if (recipe.getImage() != null && recipe.getImage().startsWith("data:image")) {
            byte[] jpegBytes = ImageUtils.convertPngToJpeg(recipe.getImage());
            recipe.setImageBytes(jpegBytes);
        }

        recipe.setUser(user);
        recipe.getIngredients().forEach(i -> i.setRecipe(recipe));
        recipe.getSteps().forEach(i -> i.setRecipe(recipe));

        RecipeEntity createdRecipe = recipeRepository.save(recipeMapper.dtoToEntity(recipe));
        return recipeMapper.entityToDto(createdRecipe);
    }

    public Recipe updateRecipe(Long id, Recipe recipe) {
        RecipeEntity existingRecipe = recipeRepository.findById(id).orElseThrow(RecipeNotFoundException::new);

        User currentUser = userService.getCurrentUser();
        if (!currentUser.getId().equals(existingRecipe.getUser().getId())) {
            throw new RecipeCantBeUpdated();
        }

        recipeMapper.concat(recipe, existingRecipe);
        RecipeEntity updatedRecipe = recipeRepository.save(existingRecipe);
        return recipeMapper.entityToDto(updatedRecipe);
    }

    public void deleteRecipe(Long recipeId) {
        RecipeEntity recipeEntity = recipeRepository.findById(recipeId).orElseThrow(RecipeNotFoundException::new);
        User user = userService.getCurrentUser();
        if (!user.getId().equals(recipeEntity.getUser().getId())) {
            throw new RecipeCantBeDeleted();
        }

        // Other users may still have this recipe bookmarked (RecipeSaved). Since deleteById()
        // below is a bulk JPQL delete, JPA cascades are not triggered, so those rows must be
        // cleaned up explicitly or the delete fails with a foreign key violation.
        recipeSavedRepository.deleteAllByRecipe_Id(recipeEntity.getId());
        recipeRepository.deleteById(recipeEntity.getId());
    }
}
