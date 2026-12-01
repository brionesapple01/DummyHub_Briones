
// Displays the details of one recipe.
const renderRecipeDetailView = (container) => {
  const recipe = getState().selectedRecipe;

  if (!recipe) {
    container.innerHTML = '<p>Loading recipe details...</p>';
    return;
  }

  container.innerHTML = `
    <section class="recipe-detail">
      <a href="#/recipes">← Back to Recipes</a>

      <h1>${escapeHTML(recipe.name)}</h1>

      <img
        src="${escapeHTML(recipe.image)}"
        alt="${escapeHTML(recipe.name)}"
        class="recipe-detail-image"
      >

      <p>Rating: ${recipe.rating}</p>
      <p>Difficulty: ${escapeHTML(recipe.difficulty)}</p>
      <p>Cuisine: ${escapeHTML(recipe.cuisine)}</p>
      <p>Preparation Time: ${recipe.prepTimeMinutes} minutes</p>
      <p>Cooking Time: ${recipe.cookTimeMinutes} minutes</p>
      <p>Servings: ${recipe.servings}</p>
      <p>Calories per Serving: ${recipe.caloriesPerServing}</p>

      <h2>Ingredients</h2>
      <ul>
        ${recipe.ingredients.map(ingredient => `
          <li>${escapeHTML(ingredient)}</li>
        `).join('')}
      </ul>

      <h2>Instructions</h2>
      <ol>
        ${recipe.instructions.map(instruction => `
          <li>${escapeHTML(instruction)}</li>
        `).join('')}
      </ol>

      <h2>Tags</h2>
      <p>${recipe.tags.map(tag => escapeHTML(tag)).join(', ')}</p>

      <p>Meal Type: ${recipe.mealType.map(type => escapeHTML(type)).join(', ')}</p>
    </section>
  `;
};

// Loads one recipe from DummyJSON.
const loadRecipeDetail = async (container, recipeId) => {
  container.innerHTML = '<p>Loading recipe details...</p>';

  try {
    const recipe = await getRecipeById(recipeId);

    setState({
      selectedRecipe: recipe
    });

  } catch (error) {
    container.innerHTML = `
      <p class="field-error">${escapeHTML(error.message)}</p>
      <a href="#/recipes">Back to Recipes</a>
    `;
  }
};

// Recipe detail view.
const recipeDetailView = {
  render: renderRecipeDetailView,

  mount: (container) => {
    const recipeId = getState().route.params.id;
    loadRecipeDetail(container, recipeId);
  }
};
