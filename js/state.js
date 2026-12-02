
// Gets the saved login session from localStorage.
const getSavedAuth = () => {
  try {
    const savedAuth = localStorage.getItem('dummyhub-auth');

    return savedAuth
      ? JSON.parse(savedAuth)
      : {
          user: null,
          accessToken: null,
          refreshToken: null
        };
  } catch (error) {
    return {
      user: null,
      accessToken: null,
      refreshToken: null
    };
  }
};

// Gets saved product stock from localStorage.
const getSavedProductStocks = () => {
  try {
    return JSON.parse(
      localStorage.getItem('dummyhub-product-stocks')
    ) || {};
  } catch (error) {
    return {};
  }
};

// Gets the saved shopping cart from localStorage.
const getSavedCart = () => {
  try {
    return JSON.parse(
      localStorage.getItem('dummyhub-cart')
    ) || [];
  } catch (error) {
    return [];
  }
};

// The ONE object that holds all the app's data.
let appState = {
  auth: getSavedAuth(),
  route: {
    name: 'dashboard',
    params: {}
  },
  cart: getSavedCart(),
  productStocks: getSavedProductStocks(),
  recipes: [],
  selectedRecipe: null,
  posts: [],
  selectedPost: null,

  // Post Detail data.
  postComments: [],
  commentsLoading: false,
  commentsError: '',
  postAuthor: null,

  people: [],
  selectedPerson: null,

  // Tasks data.
  tasks: [],
  tasksLoading: false,
  tasksError: '',
  tasksPage: 0,
  tasksFilter: 'all',
  newTask: '',
  tasksSaving: false,

  peopleLoading: false,
  peopleError: '',
  peoplePage: 0,
  postsLoading: false,
  postsError: '',
  postsPage: 0,
  recipeTags: [],
  recipesLoading: false,
  recipesError: '',
  recipeSearch: '',
  selectedRecipeTag: '',
  selectedMealType: '',
  recipesPage: 0,
  pastCarts: [],
  lastReceipt: null,
  login: {
    username: '',
    errors: {},
    message: '',
    submitting: false
  },
  redirectAfterLogin: '/'
};

// Returns the current state.
const getState = () => {
  return appState;
};

// Changes the state, saves data, then redraws the current view.
const setState = (patch) => {
  appState = { ...appState, ...patch };

  // Save the login session.
  if (patch.auth) {
    try {
      localStorage.setItem(
        'dummyhub-auth',
        JSON.stringify(appState.auth)
      );
    } catch (error) {
      console.error('Unable to save login session:', error);
    }
  }

  // Save product stock.
  if (patch.productStocks) {
    try {
      localStorage.setItem(
        'dummyhub-product-stocks',
        JSON.stringify(appState.productStocks)
      );
    } catch (error) {
      console.error('Unable to save product stock:', error);
    }
  }

  // Save shopping cart.
  if (patch.cart) {
    try {
      localStorage.setItem(
        'dummyhub-cart',
        JSON.stringify(appState.cart)
      );
    } catch (error) {
      console.error('Unable to save shopping cart:', error);
    }
  }

  renderCurrentView();
};
