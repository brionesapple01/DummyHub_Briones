
const BASE_URL = 'https://dummyjson.com';

// Handles API requests.
const request = async (path, { method = 'GET', body, auth = false } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  const { accessToken } = getState().auth;

  if (auth && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const prefix = auth ? '/auth' : '';
  let response;

  try {
    response = await fetch(`${BASE_URL}${prefix}${path}`, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    throw new Error('Network error. Please check your connection.');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
};

// Login
const loginUser = (username, password) => {
  return request('/auth/login', {
    method: 'POST',
    body: { username, password, expiresInMins: 30 }
  });
};

// Gets the current logged-in user.
const getCurrentUser = () => {
  return request('/me', { auth: true });
};

// Cart APIs
const addCart = (userId, products) => {
  return request('/carts/add', {
    method: 'POST',
    body: { userId, products }
  });
};

const getUserCarts = (userId) => request(`/carts/user/${userId}`);

// Recipe APIs
const getRecipes = (limit = 12, skip = 0) =>
  request(`/recipes?limit=${limit}&skip=${skip}`);

const searchRecipes = (query) =>
  request(`/recipes/search?q=${encodeURIComponent(query)}`);

const getRecipeTags = () => request('/recipes/tags');

const getRecipesByTag = (tag) =>
  request(`/recipes/tag/${encodeURIComponent(tag)}`);

const getRecipesByMealType = (type) =>
  request(`/recipes/meal-type/${encodeURIComponent(type)}`);

const getRecipeById = (id) => request(`/recipes/${id}`);

// Post APIs
const getPosts = (limit = 12, skip = 0) =>
  request(`/posts?limit=${limit}&skip=${skip}`);

const getPostById = (id) => request(`/posts/${id}`);

// People APIs
const getPeople = (limit = 12, skip = 0) =>
  request(`/users?limit=${limit}&skip=${skip}`);

const getPersonById = (id) => request(`/users/${id}`);

// General todos API.
const getTodos = (limit = 12, skip = 0) =>
  request(`/todos?limit=${limit}&skip=${skip}`);

// Post comment APIs
const getPostComments = (postId) =>
  request(`/comments/post/${postId}`);

const getUserById = (userId) =>
  request(`/users/${userId}`);

const addComment = (body, postId, userId) => {
  return request('/comments/add', {
    method: 'POST',
    body: { body, postId, userId }
  });
};

// TASK APIs

// Gets tasks for the logged-in user.
const getUserTodos = (userId, limit = 12, skip = 0) => {
  return request(
    `/users/${userId}/todos?limit=${limit}&skip=${skip}`,
    { auth: true }
  );
};

// Adds a new task.
const addTodo = (todo, userId) => {
  return request('/todos/add', {
    method: 'POST',
    auth: true,
    body: {
      todo,
      completed: false,
      userId
    }
  });
};

// Updates an existing task.
const updateTodo = (id, completed) => {
  return request(`/todos/${id}`, {
    method: 'PUT',
    auth: true,
    body: { completed }
  });
};

// Deletes an existing task.
const deleteTodo = (id) => {
  return request(`/todos/${id}`, {
    method: 'DELETE',
    auth: true
  });
};
