package com.a_table.config.mapper;

import com.a_table.recipe.Recipe;
import com.a_table.recipe.RecipeEntity;
import com.a_table.user.User;
import com.a_table.user.UserEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@Mapper(componentModel = "spring")
public abstract class UserMapper {

    @Autowired
    protected RecipeMapper recipeMapper;

    // password is intentionally never mapped to the DTO: the hashed password must
    // never leave the API in a response body.
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "recipes", qualifiedByName = "recipesToDto")
    public abstract User entityToDto(UserEntity userEntity);

    public abstract List<User> entityToDtoList(List<UserEntity> userEntityList);

    @Mapping(target = "recipes", ignore = true)
    public abstract UserEntity dtoToEntity(User user);

    @Named("recipesToDto")
    protected List<Recipe> recipesToDto(List<RecipeEntity> recipeEntities) {
        return recipeMapper.entityToDtoList(recipeEntities);
    }
}
