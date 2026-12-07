package com.a_table.config.mapper;

import com.a_table.ingredient.Ingredient;
import com.a_table.ingredient.IngredientEntity;
import com.a_table.recipe.Recipe;
import com.a_table.recipe.RecipeEntity;
import com.a_table.recipestep.RecipeStep;
import com.a_table.recipestep.RecipeStepEntity;
import com.a_table.user.User;
import com.a_table.user.UserEntity;
import com.a_table.utils.ImageUtils;
import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public abstract class RecipeMapper {

    @Autowired
    protected IngredientMapper ingredientMapper;

    @Autowired
    protected RecipeStepMapper recipeStepMapper;

    @Mapping(target = "image", qualifiedByName = "imageBytesToBase64")
    @Mapping(target = "imageBytes", ignore = true)
    @Mapping(target = "user", qualifiedByName = "toUserSummary")
    @Mapping(target = "ingredients", qualifiedByName = "ingredientsToDto")
    @Mapping(target = "steps", qualifiedByName = "stepsToDto")
    public abstract Recipe entityToDto(RecipeEntity recipeEntity);

    public abstract List<Recipe> entityToDtoList(List<RecipeEntity> recipeEntityList);

    @Mapping(target = "image", source = "imageBytes")
    @Mapping(target = "user", qualifiedByName = "toUserEntitySummary")
    @Mapping(target = "ingredients", ignore = true)
    @Mapping(target = "steps", ignore = true)
    @Mapping(target = "recipeSaved", ignore = true)
    public abstract RecipeEntity dtoToEntity(Recipe recipe);

    @AfterMapping
    protected void linkChildren(Recipe recipe, @MappingTarget RecipeEntity recipeEntity) {
        List<IngredientEntity> ingredients = ingredientMapper.dtoToEntity(recipe.getIngredients());
        ingredients.forEach(i -> i.setRecipe(recipeEntity));
        recipeEntity.setIngredients(ingredients);

        List<RecipeStepEntity> steps = recipeStepMapper.dtoToEntity(recipe.getSteps());
        steps.forEach(s -> s.setRecipe(recipeEntity));
        recipeEntity.setSteps(steps);
    }

    @Named("imageBytesToBase64")
    protected String imageBytesToBase64(byte[] image) {
        return image != null ? "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(image) : null;
    }

    @Named("toUserSummary")
    protected User toUserSummary(UserEntity userEntity) {
        if (userEntity == null) {
            return null;
        }
        return User.builder()
                .id(userEntity.getId())
                .lastName(userEntity.getLastName())
                .firstName(userEntity.getFirstName())
                .build();
    }

    @Named("toUserEntitySummary")
    protected UserEntity toUserEntitySummary(User user) {
        if (user == null) {
            return null;
        }
        return UserEntity.builder()
                .id(user.getId())
                .lastName(user.getLastName())
                .firstName(user.getFirstName())
                .build();
    }

    @Named("ingredientsToDto")
    protected List<Ingredient> ingredientsToDto(List<IngredientEntity> ingredientEntities) {
        return ingredientMapper.entityToDtoList(ingredientEntities);
    }

    @Named("stepsToDto")
    protected List<RecipeStep> stepsToDto(List<RecipeStepEntity> recipeStepEntities) {
        return recipeStepMapper.entityToDtoList(recipeStepEntities);
    }

    public void concat(Recipe recipe, RecipeEntity existingRecipeEntity) {
        if (recipe.getName() != null) {
            existingRecipeEntity.setName(recipe.getName());
        }
        if (recipe.getNbPerson() != null) {
            existingRecipeEntity.setNbPerson(recipe.getNbPerson());
        }
        if (recipe.getCategory() != null) {
            existingRecipeEntity.setCategory(recipe.getCategory());
        }

        if (recipe.getPreparationTime() != null) {
            existingRecipeEntity.setPreparationTime(recipe.getPreparationTime());
        } else {
            existingRecipeEntity.setPreparationTime(null);
        }

        if (recipe.getCookingTime() != null) {
            existingRecipeEntity.setCookingTime(recipe.getCookingTime());
        } else {
            existingRecipeEntity.setCookingTime(null);
        }

        if (recipe.getNote() != null) {
            existingRecipeEntity.setNote(recipe.getNote());
        }
        if (recipe.getImage() != null && recipe.getImage().startsWith("data:image")) {
            existingRecipeEntity.setImage(ImageUtils.convertPngToJpeg(recipe.getImage()));
        } else {
            existingRecipeEntity.setImage(null);
        }

        if (recipe.getIngredients() != null) {
            if (existingRecipeEntity.getIngredients() == null) {
                existingRecipeEntity.setIngredients(new ArrayList<>());
            }

            Map<Long, IngredientEntity> existingById = existingRecipeEntity.getIngredients()
                    .stream()
                    .filter(i -> i.getId() != null)
                    .collect(Collectors.toMap(IngredientEntity::getId, Function.identity(), (a, b) -> a));


            Set<Long> incomingIds = recipe.getIngredients().stream()
                    .map(Ingredient::getId)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());

            existingRecipeEntity.getIngredients().removeIf(e -> e.getId() != null && !incomingIds.contains(e.getId()));

            for (Ingredient dto : recipe.getIngredients()) {
                if (dto.getId() != null && existingById.containsKey(dto.getId())) {
                    IngredientEntity existing = existingById.get(dto.getId());
                    existing.setName(dto.getName());
                    existing.setQuantity(dto.getQuantity());
                    existing.setUnit(dto.getUnit());
                } else {
                    // dto.getId() is non-null here but doesn't match any ingredient already on
                    // this recipe (e.g. spoofed, or belonging to another recipe entirely) - force
                    // a fresh insert rather than letting JPA merge into an unrelated existing row.
                    IngredientEntity newEntity = ingredientMapper.dtoToEntity(dto);
                    newEntity.setId(null);
                    newEntity.setRecipe(existingRecipeEntity);
                    existingRecipeEntity.getIngredients().add(newEntity);
                }
            }
        }

        if (recipe.getSteps() != null) {
            if (existingRecipeEntity.getSteps() == null) {
                existingRecipeEntity.setSteps(new ArrayList<>());
            }

            Map<Long, RecipeStepEntity> existingById = existingRecipeEntity.getSteps()
                    .stream()
                    .filter(i -> i.getId() != null)
                    .collect(Collectors.toMap(RecipeStepEntity::getId, Function.identity(), (a, b) -> a));


            Set<Long> incomingIds = recipe.getSteps().stream()
                    .map(RecipeStep::getId)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());

            existingRecipeEntity.getSteps().removeIf(e -> e.getId() != null && !incomingIds.contains(e.getId()));

            for (RecipeStep dto : recipe.getSteps()) {
                if (dto.getId() != null && existingById.containsKey(dto.getId())) {
                    RecipeStepEntity existing = existingById.get(dto.getId());
                    existing.setDescription(dto.getDescription());
                    existing.setStepNumber(dto.getStepNumber());
                } else {
                    // Same spoofed/foreign-id guard as for ingredients above.
                    RecipeStepEntity newEntity = recipeStepMapper.dtoToEntity(dto);
                    newEntity.setId(null);
                    newEntity.setRecipe(existingRecipeEntity);
                    existingRecipeEntity.getSteps().add(newEntity);
                }
            }
        }
    }
}
