
let dashboardData = {
  quote: null,
  cartCount: 0,
  taskCount: 0,
  postCount: 0,
  loading: true,
  error: ''
};

// Displays the dashboard.
const renderDashboardView = (container) => {
  const user = getState().auth.user;

  container.innerHTML = `
    <section class="dashboard">
      <h1>Welcome, ${escapeHTML(user.firstName)}!</h1>
      <p>Here's your DummyHub overview.</p>

      <div class="dashboard-stats">
        <article class="stat-card">
          <h2>Past Carts</h2>
          <p>${dashboardData.cartCount}</p>
        </article>

        <article class="stat-card">
          <h2>Tasks</h2>
          <p>${dashboardData.taskCount}</p>
        </article>

        <article class="stat-card">
          <h2>Community Posts</h2>
          <p>${dashboardData.postCount}</p>
        </article>
      </div>

      <section class="quote-card">
        <h2>Quote of the Day</h2>
        ${
          dashboardData.loading
            ? '<p>Loading dashboard data...</p>'
            : dashboardData.error
              ? `<p>${escapeHTML(dashboardData.error)}</p>`
              : `
                <blockquote>
                  "${escapeHTML(dashboardData.quote.quote)}"
                </blockquote>
                <p>— ${escapeHTML(dashboardData.quote.author)}</p>
              `
        }
      </section>
    </section>
  `;
};

// Gets dashboard information from DummyJSON.
const loadDashboardData = async (container) => {
  const user = getState().auth.user;

  dashboardData = {
    quote: null,
    cartCount: 0,
    taskCount: 0,
    postCount: 0,
    loading: true,
    error: ''
  };

  renderDashboardView(container);

  try {
    const [quote, carts, tasks, posts] = await Promise.all([
      request('/quotes/random'),
      request(`/carts/user/${user.id}`),
      request(`/todos/user/${user.id}`),
      request('/posts?limit=0')
    ]);

    dashboardData = {
      quote: quote,
      cartCount: carts.carts.length,
      taskCount: tasks.todos.length,
      postCount: posts.total,
      loading: false,
      error: ''
    };
  } catch (error) {
    dashboardData.loading = false;
    dashboardData.error = error.message;
  }

  renderDashboardView(container);
};

// Dashboard view functions.
const dashboardView = {
  render: renderDashboardView,
  mount: (container) => {
    loadDashboardData(container);
  }
};
