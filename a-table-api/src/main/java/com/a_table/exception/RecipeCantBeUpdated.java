package com.a_table.exception;

import org.springframework.http.HttpStatus;

public class RecipeCantBeUpdated extends ApiException {

    public RecipeCantBeUpdated() {
        super("IMPOSSIBLE_UPDATE_RECIPE", "Impossible de modifier cette recette", HttpStatus.FORBIDDEN);
    }
}
