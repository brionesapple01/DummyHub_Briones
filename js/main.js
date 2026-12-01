// Check if the application is opened directly from the computer.
const isDirectFile = window.location.protocol === 'file:';

// Prevent the application from running through a local web server.
if (!isDirectFile) {
  document.getElementById('app').innerHTML = `
    <section class="access-denied">
      <h1>Access Denied</h1>
      <p>DummyHub must be opened directly using the index.html file.</p>
      <p>Live Server and local web servers are not allowed.</p>
    </section>
  `;
} else {
  startRouter();
}