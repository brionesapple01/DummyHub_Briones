
const notFoundView = {
  render(container) {
    container.innerHTML = `
      <section class="page-container">
        <div class="not-found">
          <h1>404</h1>
          <h2>Page Not Found</h2>
          <p>Sorry, the page you are looking for does not exist.</p>
          <a href="#/" class="button">Back to Dashboard</a>
        </div>
      </section>
    `;
  },

  mount(container) {
    this.render(container);
  }
};

//TEST IT WITH: #/this-page-does-not-exist
