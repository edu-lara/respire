(() => {
  const visual = document.querySelector(".visual");
  const sun = visual?.querySelector(".sun");

  if (!visual || !sun) return;

  function positionSun() {
    const bounds = visual.getBoundingClientRect();
    const orbit = getComputedStyle(visual, "::before");
    const radius = parseFloat(orbit.width) / 2;
    const now = new Date();
    const hour = (now.getHours() % 12) + now.getMinutes() / 60 + now.getSeconds() / 3600 + now.getMilliseconds() / 3_600_000;
    const angle = (hour * 30 - 90) * (Math.PI / 180);

    sun.style.left = `${bounds.width / 2 + Math.cos(angle) * radius}px`;
    sun.style.top = `${bounds.height / 2 + Math.sin(angle) * radius}px`;
  }

  positionSun();
  const updateInterval = window.setInterval(positionSun, 100);
  window.addEventListener("resize", positionSun);
  window.addEventListener("pagehide", () => window.clearInterval(updateInterval), { once: true });
})();
