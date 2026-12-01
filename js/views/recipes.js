
// Number of recipes displayed per page.
const RECIPES_PER_PAGE = 12;

// Loads recipes based on the current filters.
const loadRecipes = async () => {
  const {
    recipesPage,
    recipeSearch,
    selectedRecipeTag,
    selectedMealType
  } = getState();

  setState({
    recipesLoading: true,
    recipesError: ''
  });

  try {
    let result;

    if (recipeSearch.trim()) {
      result = await searchRecipes(recipeSearch.trim());
    } else if (selectedRecipeTag) {
      result = await getRecipesByTag(selectedRecipeTag);
    } else if (selectedMealType) {
      result = await getRecipesByMealType(selectedMealType);
    } else {
      result = await getRecipes(
        RECIPES_PER_PAGE,
        recipesPage * RECIPES_PER_PAGE
      );
    }

    const recipes = result.recipes || [];

    // Apply pagination to filtered results.
    const displayedRecipes =
      recipeSearch || selectedRecipeTag || selectedMealType
        ? recipes.slice(
            recipesPage * RECIPES_PER_PAGE,
            (recipesPage + 1) * RECIPES_PER_PAGE
          )
        : recipes;

    setState({
      recipes: displayedRecipes,
      recipesLoading: false
    });

  } catch (error) {
    setState({
      recipesLoading: false,
      recipesError: error.message,
      recipes: []
    });
  }
};

// Loads the available recipe tags.
const loadRecipeTags = async () => {
  try {
    const tags = await getRecipeTags();

    setState({
      recipeTags: tags
    });
  } catch (error) {
    console.error('Unable to load recipe tags:', error);
  }
};

// Displays the Recipes page.
const renderRecipesView = (container) => {
  const {
    recipes,
    recipeTags,
    recipesLoading,
    recipesError,
    recipeSearch,
    selectedRecipeTag,
    selectedMealType,
    recipesPage
  } = getState();

  container.innerHTML = `
    <section class="recipes-page">
      <h1>Recipes</h1>
      <p>Discover recipes and find something delicious to make.</p>

      <form id="recipe-search-form">
        <input
          type="search"
          id="recipe-search"
          placeholder="Search recipes..."
          value="${escapeHTML(recipeSearch)}"
        >
        <button type="submit">Search</button>
        <button type="button" id="clear-recipe-search">Clear</button>
      </form>

      <div class="recipe-filters">
        <label for="recipe-tag">Filter by tag:</label>
        <select id="recipe-tag">
          <option value="">All tags</option>
          ${recipeTags.map(tag => `
            <option
              value="${escapeHTML(tag)}"
              ${selectedRecipeTag === tag ? 'selected' : ''}
            >
              ${escapeHTML(tag)}
            </option>
          `).join('')}
        </select>

        <label for="meal-type">Meal type:</label>
        <select id="meal-type">
          <option value="">All meal types</option>
          ${['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'].map(type => `
            <option
              value="${type.toLowerCase()}"
              ${selectedMealType === type.toLowerCase() ? 'selected' : ''}
            >
              ${type}
            </option>
          `).join('')}
        </select>
      </div>

      ${
        recipesLoading
          ? '<p>Loading recipes...</p>'
          : recipesError
            ? `<p class="field-error">${escapeHTML(recipesError)}</p>`
            : recipes.length === 0
              ? '<p>No recipes found.</p>'
              : `
                <div class="recipe-grid">
                  ${recipes.map(recipe => `
                    <article class="recipe-card">
                      <a href="#/recipes/${recipe.id}">
                        <img
                          src="${escapeHTML(recipe.image)}"
                          alt="${escapeHTML(recipe.name)}"
                        >
                        <h2>${escapeHTML(recipe.name)}</h2>
                      </a>

                      <p>Rating: ${recipe.rating}</p>
                      <p>Difficulty: ${escapeHTML(recipe.difficulty)}</p>
                      <p>Preparation: ${recipe.prepTimeMinutes} minutes</p>
                      <p>Cooking: ${recipe.cookTimeMinutes} minutes</p>
                      <p>Servings: ${recipe.servings}</p>
                    </article>
                  `).join('')}
                </div>
              `
      }

      <div class="recipe-pagination">
        <button
          type="button"
          id="previous-recipes"
          ${recipesPage === 0 ? 'disabled' : ''}
        >
          Previous
        </button>

        <span>Page ${recipesPage + 1}</span>

        <button
          type="button"
          id="next-recipes"
          ${recipes.length < RECIPES_PER_PAGE ? 'disabled' : ''}
        >
          Next
        </button>
      </div>
    </section>
  `;
};

// Handles search, filters, and pagination.
const recipesView = {
  render: renderRecipesView,

  mount: (container) => {
    container.addEventListener('submit', (event) => {
      if (event.target.id !== 'recipe-search-form') return;

      event.preventDefault();

      setState({
        recipeSearch: document.getElementById('recipe-search').value.trim(),
        selectedRecipeTag: '',
        selectedMealType: '',
        recipesPage: 0
      });

      loadRecipes();
    });

    container.addEventListener('change', (event) => {
      if (event.target.id === 'recipe-tag') {
        setState({
          selectedRecipeTag: event.target.value,
          selectedMealType: '',
          recipeSearch: '',
          recipesPage: 0
        });

        loadRecipes();
      }

      if (event.target.id === 'meal-type') {
        setState({
          selectedMealType: event.target.value,
          selectedRecipeTag: '',
          recipeSearch: '',
          recipesPage: 0
        });

        loadRecipes();
      }
    });

    container.addEventListener('click', (event) => {
      if (event.target.id === 'clear-recipe-search') {
        setState({
          recipeSearch: '',
          selectedRecipeTag: '',
          selectedMealType: '',
          recipesPage: 0
        });

        loadRecipes();
      }

      if (event.target.id === 'previous-recipes') {
        if (getState().recipesPage > 0) {
          setState({
            recipesPage: getState().recipesPage - 1
          });

          loadRecipes();
        }
      }

      if (event.target.id === 'next-recipes') {
        if (getState().recipes.length === RECIPES_PER_PAGE) {
          setState({
            recipesPage: getState().recipesPage + 1
          });

          loadRecipes();
        }
      }
    });

    loadRecipeTags();
    loadRecipes();
  }
};
