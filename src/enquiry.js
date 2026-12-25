const form = document.getElementById('enquiry');
const status = document.getElementById('status');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  if (!form.dataset.endpoint) { status.textContent = 'The form is not connected yet. Nothing was sent.'; return; }
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const reply = await fetch(form.dataset.endpoint, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
    const result = await reply.json();
    if (!result.ok) throw new Error(result.error);
    form.reset();
    status.textContent = 'Enquiry sent.';
  } catch (error) {
    status.textContent = 'The enquiry was not sent. Please use the telephone number on the profile page.';
  }
  button.disabled = false;
});
