import "./src/md.js";

// Fallback for browsers without invoker commands (`commandfor` / `command`).
if (!('command' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', ev => {
    const trigger = ev.target.closest('button[commandfor]');
    if (!trigger)
      return;
    const dialog = document.getElementById(trigger.getAttribute('commandfor'));
    if (!(dialog instanceof HTMLDialogElement))
      return;
    const command = trigger.getAttribute('command');
    if (command === 'show-modal')
      dialog.showModal();
    else if (command === 'close')
      dialog.close();
  });
}

