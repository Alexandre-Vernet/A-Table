package com.a_table.config.mapper;

import com.a_table.recipestep.RecipeStep;
import com.a_table.recipestep.RecipeStepEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface RecipeStepMapper {

    @Mapping(target = "recipe", ignore = true)
    RecipeStep entityToDto(RecipeStepEntity recipeStepEntity);

    List<RecipeStep> entityToDtoList(List<RecipeStepEntity> recipeStepEntityList);

    @Mapping(target = "recipe", ignore = true)
    RecipeStepEntity dtoToEntity(RecipeStep recipeStep);

    List<RecipeStepEntity> dtoToEntity(List<RecipeStep> recipeStepList);
}
