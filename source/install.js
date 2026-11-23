if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(console.warn);
}

const installButton = document.querySelector('[data-install]');
const installState = document.querySelector('[data-installed]');
if (installButton && installState) {
  let invitation;
  function showInstalled() {
    installButton.hidden = true;
    installState.hidden = false;
    invitation = null;
  }
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) showInstalled();
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    invitation = event;
    installButton.hidden = false;
  });
  installButton.addEventListener('click', async () => {
    if (!invitation) return;
    const prompt = invitation;
    invitation = null;
    installButton.disabled = true;
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } finally {
      installButton.disabled = false;
      installButton.hidden = true;
      document.querySelector('#install-heading').focus();
    }
  });
  window.addEventListener('appinstalled', showInstalled);
}
