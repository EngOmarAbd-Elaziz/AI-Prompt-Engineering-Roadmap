function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form || !status) return;

  const fields = ["name", "email", "message"];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(fieldName, message) {
    const el = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (el) el.textContent = message;
  }

  function clearFeedback() {
    fields.forEach((name) => setError(name, ""));
    status.textContent = "";
    status.className = "form-status";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFeedback();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    let isValid = true;

    if (!name) {
      setError("name", "Please enter your name.");
      isValid = false;
    }

    if (!emailPattern.test(email)) {
      setError("email", "Please enter a valid email address.");
      isValid = false;
    }

    if (message.length < 10) {
      setError("message", "Please enter a message of at least 10 characters.");
      isValid = false;
    }

    if (!isValid) {
      status.textContent = "Please fix the errors above and try again.";
      status.classList.add("error");
      return;
    }

    // Starter handler: replace with your backend or form service endpoint
    form.reset();
    status.textContent = "Thanks! Your message has been validated (demo mode).";
    status.classList.add("success");
  });
}
