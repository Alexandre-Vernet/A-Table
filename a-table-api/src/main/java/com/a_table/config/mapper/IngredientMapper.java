package com.a_table.config.mapper;

import com.a_table.ingredient.Ingredient;
import com.a_table.ingredient.IngredientEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface IngredientMapper {

    @Mapping(target = "recipe", ignore = true)
    Ingredient entityToDto(IngredientEntity ingredientEntity);

    List<Ingredient> entityToDtoList(List<IngredientEntity> ingredientEntityList);

    @Mapping(target = "recipe", ignore = true)
    IngredientEntity dtoToEntity(Ingredient ingredient);

    List<IngredientEntity> dtoToEntity(List<Ingredient> ingredientList);
}
