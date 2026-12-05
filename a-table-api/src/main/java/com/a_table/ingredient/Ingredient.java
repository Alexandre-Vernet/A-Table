package com.a_table.ingredient;

import com.a_table.recipe.Recipe;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Ingredient {

    private Long id;

    @NotBlank(message = "Le nom de l'ingrédient est obligatoire")
    private String name;

    private Integer quantity;

    private String unit;

    Recipe recipe;
}
