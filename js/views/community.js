
// Number of posts displayed per page.
const POSTS_PER_PAGE = 12;

// Loads posts from DummyJSON.
const loadPosts = async () => {
  const { postsPage } = getState();

  setState({
    postsLoading: true,
    postsError: ''
  });

  try {
    const result = await getPosts(
      POSTS_PER_PAGE,
      postsPage * POSTS_PER_PAGE
    );

    setState({
      posts: result.posts || [],
      postsLoading: false
    });

  } catch (error) {
    setState({
      postsLoading: false,
      postsError: error.message,
      posts: []
    });
  }
};

// Displays the Community page.
const renderCommunityView = (container) => {
  const {
    posts,
    postsLoading,
    postsError,
    postsPage
  } = getState();

  container.innerHTML = `
    <section class="community-page">
      <h1>Community</h1>
      <p>Explore posts and see what people are sharing.</p>

      ${
        postsLoading
          ? '<p>Loading posts...</p>'
          : postsError
            ? `<p class="field-error">${escapeHTML(postsError)}</p>`
            : posts.length === 0
              ? '<p>No posts found.</p>'
              : `
                <div class="post-grid">
                  ${posts.map(post => `
                    <article class="post-card">
                      <a href="#/community/${post.id}">
                        <h2>${escapeHTML(post.title)}</h2>
                      </a>

                      <p>${escapeHTML(post.body)}</p>

                      <p>
                        Tags: ${post.tags.map(tag => escapeHTML(tag)).join(', ')}
                      </p>

                      <p>Likes: ${post.reactions?.likes ?? 0}</p>
                      <p>Views: ${post.views ?? 0}</p>
                    </article>
                  `).join('')}
                </div>
              `
      }

      <div class="post-pagination">
        <button
          type="button"
          id="previous-posts"
          ${postsPage === 0 ? 'disabled' : ''}
        >
          Previous
        </button>

        <span>Page ${postsPage + 1}</span>

        <button
          type="button"
          id="next-posts"
          ${posts.length < POSTS_PER_PAGE ? 'disabled' : ''}
        >
          Next
        </button>
      </div>
    </section>
  `;
};

// Community view.
const communityView = {
  render: renderCommunityView,

  mount: (container) => {
    container.addEventListener('click', (event) => {
      if (event.target.id === 'previous-posts') {
        if (getState().postsPage > 0) {
          setState({
            postsPage: getState().postsPage - 1
          });

          loadPosts();
        }
      }

      if (event.target.id === 'next-posts') {
        if (getState().posts.length === POSTS_PER_PAGE) {
          setState({
            postsPage: getState().postsPage + 1
          });

          loadPosts();
        }
      }
    });

    loadPosts();
  }
};
