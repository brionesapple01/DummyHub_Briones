
// Number of users displayed per page.
const PEOPLE_PER_PAGE = 12;

// Loads users from DummyJSON.
const loadPeople = async () => {
  const { peoplePage } = getState();

  setState({
    peopleLoading: true,
    peopleError: ''
  });

  try {
    const result = await getPeople(
      PEOPLE_PER_PAGE,
      peoplePage * PEOPLE_PER_PAGE
    );

    setState({
      people: result.users || [],
      peopleLoading: false
    });

  } catch (error) {
    setState({
      peopleLoading: false,
      peopleError: error.message,
      people: []
    });
  }
};

// Displays the People page.
const renderPeopleView = (container) => {
  const {
    people,
    peopleLoading,
    peopleError,
    peoplePage
  } = getState();

  container.innerHTML = `
    <section class="people-page">
      <h1>People</h1>
      <p>Discover people and explore their profiles.</p>

      ${
        peopleLoading
          ? '<p>Loading people...</p>'
          : peopleError
            ? `<p class="field-error">${escapeHTML(peopleError)}</p>`
            : people.length === 0
              ? '<p>No people found.</p>'
              : `
                <div class="people-grid">
                  ${people.map(person => `
                    <article class="person-card">
                      <a href="#/people/${person.id}">
                        <img
                          src="${escapeHTML(person.image)}"
                          alt="${escapeHTML(person.firstName)}"
                        >

                        <h2>
                          ${escapeHTML(person.firstName)}
                          ${escapeHTML(person.lastName)}
                        </h2>
                      </a>

                      <p>Email: ${escapeHTML(person.email)}</p>
                      <p>Age: ${person.age}</p>
                      <p>Gender: ${escapeHTML(person.gender)}</p>
                      <p>Company: ${escapeHTML(person.company?.name || 'N/A')}</p>
                    </article>
                  `).join('')}
                </div>
              `
      }

      <div class="people-pagination">
        <button
          type="button"
          id="previous-people"
          ${peoplePage === 0 ? 'disabled' : ''}
        >
          Previous
        </button>

        <span>Page ${peoplePage + 1}</span>

        <button
          type="button"
          id="next-people"
          ${people.length < PEOPLE_PER_PAGE ? 'disabled' : ''}
        >
          Next
        </button>
      </div>
    </section>
  `;
};

// People view.
const peopleView = {
  render: renderPeopleView,

  mount: (container) => {
    container.addEventListener('click', (event) => {
      if (event.target.id === 'previous-people') {
        if (getState().peoplePage > 0) {
          setState({
            peoplePage: getState().peoplePage - 1
          });

          loadPeople();
        }
      }

      if (event.target.id === 'next-people') {
        if (getState().people.length === PEOPLE_PER_PAGE) {
          setState({
            peoplePage: getState().peoplePage + 1
          });

          loadPeople();
        }
      }
    });

    loadPeople();
  }
};
