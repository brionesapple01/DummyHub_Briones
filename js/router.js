
// The route table: one entry per page the app can show.
const routes = [
  { name: 'login', pattern: /^\/login$/, guard: 'guest', title: 'Login', navName: '' },
  { name: 'dashboard', pattern: /^\/$/, guard: 'auth', title: 'Dashboard', navName: 'dashboard' },
  { name: 'shop', pattern: /^\/shop$/, guard: 'auth', title: 'Shop', navName: 'shop' },
  { name: 'product-detail', pattern: /^\/shop\/(\d+)$/, guard: 'public', title: 'Product Detail', navName: 'shop' },
  { name: 'cart', pattern: /^\/cart$/, guard: 'auth', title: 'Cart', navName: 'cart' },
  { name: 'recipes', pattern: /^\/recipes$/, guard: 'auth', title: 'Recipes', navName: 'recipes' },
  { name: 'recipe-detail', pattern: /^\/recipes\/(\d+)$/, guard: 'public', title: 'Recipe Detail', navName: 'recipes' },
  { name: 'community', pattern: /^\/community$/, guard: 'auth', title: 'Community', navName: 'community' },
  { name: 'post-detail', pattern: /^\/community\/(\d+)$/, guard: 'public', title: 'Post Detail', navName: 'community' },
  { name: 'people', pattern: /^\/people$/, guard: 'auth', title: 'People', navName: 'people' },
  { name: 'user-profile', pattern: /^\/people\/(\d+)$/, guard: 'public', title: 'User Profile', navName: 'people' },
  { name: 'tasks', pattern: /^\/tasks$/, guard: 'auth', title: 'Tasks', navName: 'tasks' }
];

// Used when no route matches.
const notFoundRoute = {
  name: 'not-found',
  guard: 'public',
  title: 'Not Found',
  navName: ''
};

// Reads the current address.
const getCurrentPath = () => {
  const hash = window.location.hash.slice(1);
  return hash === '' ? '/' : hash;
};

// Finds a matching route.
const findRoute = (path) => {
  const route = routes.find((item) => item.pattern.test(path));

  if (!route) {
    return { ...notFoundRoute, params: {} };
  }

  const match = path.match(route.pattern);
  const params = match[1] ? { id: match[1] } : {};

  return { ...route, params };
};

// Checks whether the user can access a route.
const getRedirect = (route) => {
  const isLoggedIn = getState().auth.user !== null;

  if (route.guard === 'auth' && !isLoggedIn) {
    return '#/login';
  }

  if (route.guard === 'guest' && isLoggedIn) {
    return '#/';
  }

  return null;
};

// Updates the header based on login status.
const renderHeader = () => {
  const userArea = document.getElementById('user-area');
  const user = getState().auth.user;

  if (!user) {
    userArea.innerHTML = '<a href="#/login">Login</a>';
    return;
  }

  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const displayName = fullName || user.username;

  userArea.innerHTML = `
    <div class="user-info">
      <img
        src="${escapeHTML(user.image || '')}"
        alt="Profile picture"
        class="user-avatar"
      >
      <span>${escapeHTML(displayName)}</span>
    </div>
    <button type="button" id="logout-button">Logout</button>
  `;
};

// Updates the number displayed in the Cart navigation.
const updateCartBadge = () => {
  const cartBadge = document.getElementById('cart-badge');
  const cart = getState().cart;

  const totalItems = cart.reduce(
    (total, product) => total + product.quantity,
    0
  );

  if (cartBadge) {
    cartBadge.textContent = totalItems;
  }
};

// Highlights the current navigation link.
const highlightNav = (navName) => {
  const links = document.querySelectorAll('#main-nav a');

  links.forEach((link) => {
    link.classList.toggle('is-active', link.dataset.route === navName);
  });
};

// The table of available views.
const viewTable = {
  login: loginView,
  dashboard: dashboardView,
  shop: shopView,
  'product-detail': productDetailView,
  cart: cartView,
  recipes: recipesView,
  'recipe-detail': recipeDetailView,
  community: communityView,
  'post-detail': postDetailView,
  people: peopleView,
  'user-profile': userProfileView,
  tasks: tasksView,
  'not-found': notFoundView
};

// Creates a fresh view container.
const prepareViewContainer = () => {
  const app = document.getElementById('app');
  const container = document.createElement('div');

  container.id = 'view';
  app.textContent = '';
  app.appendChild(container);

  return container;
};

// Temporary page for views not yet implemented.
const drawPlaceholder = (container, route) => {
  const heading = document.createElement('h1');
  const info = document.createElement('p');

  heading.textContent = route.title;
  info.textContent = `Route: ${route.name} | params: ${JSON.stringify(route.params)}`;

  container.textContent = '';
  container.appendChild(heading);
  container.appendChild(info);
};

// Draws the current page.
const renderCurrentView = () => {
  const route = getState().route;
  const header = document.querySelector('header');

  // Hide the main header on the Login page.
  if (header) {
    header.style.display = route.name === 'login' ? 'none' : '';
  }

  // Update the header and cart badge on other pages.
  if (route.name !== 'login') {
    renderHeader();
    updateCartBadge();
  }

  const container = document.getElementById('view');

  if (!container) {
    return;
  }

  const view = viewTable[route.name];

  if (view) {
    view.render(container);
  } else {
    drawPlaceholder(container, route);
  }
};

// Handles Logout clicks.
const handleLogout = (event) => {
  if (event.target.id !== 'logout-button') {
    return;
  }

  // Clear the authentication session, cart, and modified product stock.
  setState({
    auth: {
      user: null,
      accessToken: null,
      refreshToken: null
    },
    cart: [],
    productStocks: {}
  });

  // Redirect to Login.
  window.location.hash = '#/login';
};

// Handles address changes.
const handleRouteChange = () => {
  const route = findRoute(getCurrentPath());
  const redirect = getRedirect(route);

  if (redirect) {
    if (redirect === '#/login') {
      setState({ redirectAfterLogin: getCurrentPath() });
    }

    window.location.hash = redirect;
    return;
  }

  highlightNav(route.navName);

  const container = prepareViewContainer();

  setState({
    route: {
      name: route.name,
      params: route.params,
      title: route.title
    }
  });

  const view = viewTable[route.name];

  if (view) {
    view.mount(container);
  }
};

// Starts the router.
const startRouter = () => {
  window.addEventListener('hashchange', handleRouteChange);

  const userArea = document.getElementById('user-area');
  userArea.addEventListener('click', handleLogout);

  handleRouteChange();
};
