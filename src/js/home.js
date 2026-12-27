/**
 * Home screen with the main menu, shown every time the app opens. The choice
 * ("Continue" or "New game") is handed back to the app controller.
 */
const homeEl = document.getElementById("home");
const menu = document.getElementById("home-menu");
const continueBtn = menu.querySelector("[data-action=continue]");
const newBtn = menu.querySelector("[data-action=new]");
// Everything behind the home screen, kept out of reach while it's open.
const background = document.querySelectorAll("body > header, body > main");

let resolveChoice = null;

function close(choice) {
  homeEl.hidden = true;
  background.forEach((el) => (el.inert = false));
  resolveChoice(choice);
}

menu.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (button) close(button.dataset.action);
});

/**
 * Shows the home screen and resolves with "continue" or "new".
 * @param {{hasGame: boolean}} options
 */
export function open({ hasGame }) {
  continueBtn.hidden = !hasGame;
  continueBtn.classList.toggle("btn-primary", hasGame);
  newBtn.classList.toggle("btn-primary", !hasGame);
  background.forEach((el) => (el.inert = true));
  homeEl.hidden = false;
  return new Promise((resolve) => {
    resolveChoice = resolve;
    menu.inert = false;
  });
}
