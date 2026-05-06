const heartsBox = document.getElementById("hearts");
const noBtn = document.getElementById("noBtn");
const message = document.getElementById("message");
const bgMusic = document.getElementById("bgMusic");

let dodgeCount = 0;
let lastDodgeTime = 0;
let musicStarted = false;

function createHeart() {
  const heart = document.createElement("div");
  heart.className = "heart";
  heart.innerHTML = ["❤", "💖", "💕", "💗"][Math.floor(Math.random() * 4)];
  heart.style.left = Math.random() * 100 + "vw";
  heart.style.animationDuration = 4 + Math.random() * 5 + "s";
  heart.style.fontSize = 18 + Math.random() * 25 + "px";

  heartsBox.appendChild(heart);

  setTimeout(() => heart.remove(), 9000);
}

setInterval(createHeart, 350);

function playMusic() {
  bgMusic.volume = 0.55;
  return bgMusic.play()
    .then(() => {
      musicStarted = true;
    })
    .catch(() => {});
}

window.addEventListener("load", playMusic);

["click", "touchstart", "keydown"].forEach((eventName) => {
  document.addEventListener(eventName, () => {
    if (!musicStarted) playMusic();
  }, { once: true });
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function setupNoButtonPosition() {
  const rect = noBtn.getBoundingClientRect();
  noBtn.style.position = "fixed";
  noBtn.style.left = rect.left + "px";
  noBtn.style.top = rect.top + "px";
  noBtn.style.zIndex = "20";
}

window.addEventListener("load", setupNoButtonPosition);
window.addEventListener("resize", () => {
  const padding = 16;
  const rect = noBtn.getBoundingClientRect();

  noBtn.style.left = clamp(rect.left, padding, window.innerWidth - rect.width - padding) + "px";
  noBtn.style.top = clamp(rect.top, padding, window.innerHeight - rect.height - padding) + "px";
});

function smartDodge(cursorX, cursorY) {
  const now = Date.now();

  // prevents infinite jitter when cursor is continuously near
  if (now - lastDodgeTime < 180) return;

  lastDodgeTime = now;
  dodgeCount++;

  const padding = 18;
  const rect = noBtn.getBoundingClientRect();
  const btnW = rect.width;
  const btnH = rect.height;

  const centerX = rect.left + btnW / 2;
  const centerY = rect.top + btnH / 2;

  let dx = centerX - cursorX;
  let dy = centerY - cursorY;

  // If cursor is exactly on center, choose a random escape direction
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
    dx = Math.random() - 0.5;
    dy = Math.random() - 0.5;
  }

  const length = Math.hypot(dx, dy);
  const unitX = dx / length;
  const unitY = dy / length;

  // Speed increases slightly, but stays controlled
  const escapeDistance = clamp(150 + dodgeCount * 18, 150, 280);

  let newX = rect.left + unitX * escapeDistance;
  let newY = rect.top + unitY * escapeDistance;

  // Add small random curve so it feels alive, not robotic
  newX += (Math.random() - 0.5) * 90;
  newY += (Math.random() - 0.5) * 90;

  const maxX = window.innerWidth - btnW - padding;
  const maxY = window.innerHeight - btnH - padding;

  // If it hits an edge, jump to a safe random screen zone
  const hitEdge = newX <= padding || newX >= maxX || newY <= padding || newY >= maxY;

  if (hitEdge) {
    const safeZones = [
      { x: padding, y: padding },
      { x: maxX, y: padding },
      { x: padding, y: maxY },
      { x: maxX, y: maxY },
      { x: window.innerWidth / 2 - btnW / 2, y: padding },
      { x: window.innerWidth / 2 - btnW / 2, y: maxY }
    ];

    safeZones.sort((a, b) => {
      const distA = Math.hypot(a.x - cursorX, a.y - cursorY);
      const distB = Math.hypot(b.x - cursorX, b.y - cursorY);
      return distB - distA;
    });

    newX = safeZones[0].x;
    newY = safeZones[0].y;
  }

  newX = clamp(newX, padding, maxX);
  newY = clamp(newY, padding, maxY);

  noBtn.style.left = newX + "px";
  noBtn.style.top = newY + "px";

  noBtn.classList.add("dodging");
  setTimeout(() => noBtn.classList.remove("dodging"), 220);

  noBtn.innerText = dodgeCount > 5 ? "Still no? 😭" : "No 😭";
}

document.addEventListener("mousemove", (event) => {
  const rect = noBtn.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);

  if (distance < 130) {
    smartDodge(event.clientX, event.clientY);
  }
});

// Mobile support
noBtn.addEventListener("touchstart", (event) => {
  event.preventDefault();
  const touch = event.touches[0];
  smartDodge(touch.clientX, touch.clientY);
});

noBtn.addEventListener("click", (event) => {
  smartDodge(event.clientX, event.clientY);
});

function sayYes() {
  playMusic();
  message.style.display = "block";
  document.querySelector(".yes").innerText = "I knew it 💘";
  noBtn.style.display = "none";
  launchSparkles();
}

function launchSparkles() {
  for (let i = 0; i < 45; i++) {
    setTimeout(() => {
      const sparkle = document.createElement("div");
      sparkle.className = "sparkle";
      sparkle.innerHTML = ["✨", "💖", "🌸", "💫"][Math.floor(Math.random() * 4)];
      sparkle.style.left = Math.random() * 100 + "vw";
      sparkle.style.top = Math.random() * 100 + "vh";

      document.body.appendChild(sparkle);

      setTimeout(() => sparkle.remove(), 1200);
    }, i * 35);
  }
}
