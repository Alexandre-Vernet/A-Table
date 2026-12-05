package com.a_table.recipe;

import com.a_table.ingredient.IngredientEntity;
import com.a_table.recipesaved.RecipeSavedEntity;
import com.a_table.recipestep.RecipeStepEntity;
import com.a_table.user.UserEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import org.hibernate.annotations.BatchSize;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "recipes")
public class RecipeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private Short nbPerson;

    private String category;

    private Short preparationTime;

    private Short cookingTime;

    private String note;

    private byte[] image;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    UserEntity user;

    // @BatchSize avoids an N+1 query pattern when a page of recipes is mapped to DTOs:
    // instead of one SELECT per recipe for its ingredients/steps, Hibernate groups the lazy
    // loads into batches of up to 20 parent ids.
    @Builder.Default
    @BatchSize(size = 20)
    @OneToMany(fetch = FetchType.LAZY, mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    List<IngredientEntity> ingredients = new ArrayList<>();

    @Builder.Default
    @BatchSize(size = 20)
    @OneToMany(fetch = FetchType.LAZY, mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    List<RecipeStepEntity> steps = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "recipe")
    List<RecipeSavedEntity> recipeSaved = new ArrayList<>();
}
