
// Displays the details of one user.
const renderUserProfileView = (container) => {
  const person = getState().selectedPerson;

  if (!person) {
    container.innerHTML = '<p>Loading user profile...</p>';
    return;
  }

  container.innerHTML = `
    <section class="user-profile">
      <a href="#/people">← Back to People</a>

      <img
        src="${escapeHTML(person.image)}"
        alt="${escapeHTML(person.firstName)}"
        class="profile-image"
      >

      <h1>
        ${escapeHTML(person.firstName)}
        ${escapeHTML(person.lastName)}
      </h1>

      <h2>Personal Information</h2>
      <p>Age: ${person.age}</p>
      <p>Gender: ${escapeHTML(person.gender)}</p>
      <p>Email: ${escapeHTML(person.email)}</p>
      <p>Phone: ${escapeHTML(person.phone)}</p>
      <p>Birth Date: ${escapeHTML(person.birthDate)}</p>
      <p>Blood Group: ${escapeHTML(person.bloodGroup)}</p>
      <p>Height: ${person.height} cm</p>
      <p>Weight: ${person.weight} kg</p>

      <h2>Address</h2>
      <p>${escapeHTML(person.address?.address || 'N/A')}</p>
      <p>${escapeHTML(person.address?.city || 'N/A')}</p>
      <p>${escapeHTML(person.address?.state || 'N/A')}</p>
      <p>${escapeHTML(person.address?.country || 'N/A')}</p>

      <h2>Company</h2>
      <p>Company: ${escapeHTML(person.company?.name || 'N/A')}</p>
      <p>Department: ${escapeHTML(person.company?.department || 'N/A')}</p>
      <p>Job Title: ${escapeHTML(person.company?.title || 'N/A')}</p>

      <h2>Education</h2>
      <p>University: ${escapeHTML(person.university || 'N/A')}</p>
    </section>
  `;
};

// Loads one user from DummyJSON.
const loadUserProfile = async (personId) => {
  try {
    const person = await getPersonById(personId);

    setState({
      selectedPerson: person
    });

  } catch (error) {
    const container = document.getElementById('view');

    container.innerHTML = `
      <p class="field-error">${escapeHTML(error.message)}</p>
      <a href="#/people">Back to People</a>
    `;
  }
};

// User profile view.
const userProfileView = {
  render: renderUserProfileView,

  mount: () => {
    const personId = getState().route.params.id;
    loadUserProfile(personId);
  }
};
