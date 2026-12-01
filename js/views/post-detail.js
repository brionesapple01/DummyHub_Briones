
// Displays the details of one post.
const renderPostDetailView = (container) => {
  const {
    selectedPost,
    postComments,
    postAuthor,
    commentsLoading,
    commentsError
  } = getState();

  if (!selectedPost) {
    container.innerHTML = '<p>Loading post details...</p>';
    return;
  }

  const currentUser = getState().auth.user;

  container.innerHTML = `
    <section class="post-detail">
      <a href="#/community">← Back to Community</a>

      <h1>${escapeHTML(selectedPost.title)}</h1>
      <p>${escapeHTML(selectedPost.body)}</p>

      <h2>Post Information</h2>
      <p>Post ID: ${selectedPost.id}</p>
      <p>Likes: ${selectedPost.reactions?.likes ?? 0}</p>
      <p>Dislikes: ${selectedPost.reactions?.dislikes ?? 0}</p>
      <p>Views: ${selectedPost.views ?? 0}</p>

      <h2>Author</h2>
      ${
        postAuthor
          ? `
            <p>${escapeHTML(postAuthor.firstName)} ${escapeHTML(postAuthor.lastName)}</p>
            <p>${escapeHTML(postAuthor.email)}</p>
          `
          : '<p>Author information unavailable.</p>'
      }

      <h2>Tags</h2>
      <p>${(selectedPost.tags || []).map(tag => escapeHTML(tag)).join(', ')}</p>

      <h2>Comments</h2>

      ${
        commentsLoading
          ? '<p>Loading comments...</p>'
          : commentsError
            ? `<p class="field-error">${escapeHTML(commentsError)}</p>`
            : postComments.length === 0
              ? '<p>No comments yet.</p>'
              : `
                <div class="comments-list">
                  ${postComments.map(comment => `
                    <article class="comment-card">
                      <p>${escapeHTML(comment.body)}</p>
                      <small>Comment by ${escapeHTML(comment.user?.username || 'User')}</small>
                    </article>
                  `).join('')}
                </div>
              `
      }

      <h2>Add a Comment</h2>

      ${
        currentUser
          ? `
            <form id="comment-form">
              <textarea
                id="comment-input"
                maxlength="280"
                placeholder="Write your comment..."
                required
              ></textarea>

              <p id="comment-error" class="field-error"></p>

              <p>
                <span id="comment-count">0</span>/280 characters
              </p>

              <button type="submit" id="submit-comment">
                Submit Comment
              </button>
            </form>
          `
          : '<p>Please log in to add a comment.</p>'
      }
    </section>
  `;
};

// Loads the post, its comments, and its author.
const loadPostDetail = async (postId) => {
  setState({
    selectedPost: null,
    postComments: [],
    postAuthor: null,
    commentsLoading: true,
    commentsError: ''
  });

  try {
    const post = await getPostById(postId);

    const [commentsResult, author] = await Promise.all([
      getPostComments(postId),
      getUserById(post.userId)
    ]);

    setState({
      selectedPost: post,
      postComments: commentsResult.comments || [],
      postAuthor: author,
      commentsLoading: false
    });
  } catch (error) {
    setState({
      commentsLoading: false,
      commentsError: error.message
    });
  }
};

// Post detail view.
const postDetailView = {
  render: renderPostDetailView,

  mount: (container) => {
    const postId = getState().route.params.id;

    loadPostDetail(postId);

    // Update the comment character count.
    container.addEventListener('input', (event) => {
      if (event.target.id === 'comment-input') {
        const counter = container.querySelector('#comment-count');

        if (counter) {
          counter.textContent = event.target.value.length;
        }
      }
    });

    // Submit a new comment.
    container.addEventListener('submit', async (event) => {
      if (event.target.id !== 'comment-form') {
        return;
      }

      event.preventDefault();

      const input = container.querySelector('#comment-input');
      const errorElement = container.querySelector('#comment-error');
      const submitButton = container.querySelector('#submit-comment');

      const body = input.value.trim();
      const user = getState().auth.user;

      if (!body || body.length > 280) {
        errorElement.textContent =
          'Comment must contain 1 to 280 characters.';
        return;
      }

      if (!user) {
        errorElement.textContent = 'Please log in first.';
        return;
      }

      submitButton.disabled = true;
      errorElement.textContent = '';

      try {
        const newComment = await addComment(
          body,
          postId,
          user.id
        );

        const commentWithUser = {
          ...newComment,
          user: {
            username: user.username
          }
        };

        setState({
          postComments: [
            ...getState().postComments,
            commentWithUser
          ]
        });
      } catch (error) {
        errorElement.textContent = error.message;
        submitButton.disabled = false;
      }
    });
  }
};
