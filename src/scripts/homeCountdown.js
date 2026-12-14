// Counts the `[data-countdown]` label down from 10 seconds, then sends the visitor home.
export const startHomeCountdown = () => {
  const label = document.querySelector('[data-countdown]');
  let seconds = 10;
  const timer = setInterval(() => {
    seconds -= 1;
    if (seconds <= 0) {
      clearInterval(timer);
      location.assign('/');
      return;
    }
    if (label) label.textContent = `${seconds} ${seconds === 1 ? 'seconde' : 'secondes'}`;
  }, 1000);
};
