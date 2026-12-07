package com.a_table.recipestep;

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
public class RecipeStep {

    private Long id;

    private Integer stepNumber;

    @NotBlank(message = "La description de l'étape est obligatoire")
    private String description;

    Recipe recipe;
}
