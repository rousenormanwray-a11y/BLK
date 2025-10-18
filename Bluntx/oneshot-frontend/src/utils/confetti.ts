import confetti from 'canvas-confetti';

export const celebrateWin = () => {
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#00FF66', '#FFB86B', '#FFFFFF']
  });
};

export const celebrateAchievement = () => {
  confetti({
    particleCount: 100,
    spread: 60,
    origin: { y: 0.5 },
    colors: ['#FFD700', '#FFB86B', '#00FF66']
  });
};

export const celebrateTournamentWin = () => {
  // Create multiple bursts for tournament victory
  const duration = 3000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

  function randomInRange(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  const interval: NodeJS.Timeout = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
    });
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
    });
  }, 250);
};

export const celebrateLevelUp = () => {
  confetti({
    particleCount: 80,
    spread: 50,
    origin: { y: 0.4 },
    colors: ['#8B5CF6', '#EC4899', '#06B6D4']
  });
};
