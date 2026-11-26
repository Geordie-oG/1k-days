const DRAFT_STORAGE_KEY = "still-choosing-you.reply";

// Cache the elements shared by the dialog and draft interactions.
const letterDialog = document.querySelector("#letter");
const replyDialog = document.querySelector("#reply");
const photoDialog = document.querySelector("#photo");
const fullPhoto = document.querySelector("#full-photo");
const photoCaption = document.querySelector("#photo-caption");
const messageInput = document.querySelector("#message");
const replyStatus = document.querySelector("#reply-status");
const characterCount = document.querySelector("#character-count");
const draftState = document.querySelector("#draft-state");

// Dialog controls
function openReply() {
  replyStatus.textContent = "";
  replyDialog.showModal();
  messageInput.focus();
}

function closeOnBackdropClick(event) {
  const dialog = event.currentTarget;

  if (event.target !== dialog) {
    return;
  }

  // Clicks on empty space inside the dialog should not dismiss it.
  const bounds = dialog.getBoundingClientRect();
  const isOutsideDialog =
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom;

  if (isOutsideDialog) {
    dialog.close();
  }
}

function initializeDialogs() {
  document.querySelectorAll("[data-letter]").forEach((button) => {
    button.addEventListener("click", () => letterDialog.showModal());
  });

  document.querySelectorAll("[data-reply]").forEach((button) => {
    button.addEventListener("click", openReply);
  });

  document.querySelector("#letter-reply").addEventListener("click", () => {
    letterDialog.close();
    openReply();
  });

  document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });

  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", closeOnBackdropClick);
  });
}

// Photo viewer
function openPhoto(event) {
  const button = event.currentTarget;
  const image = button.querySelector("img");
  const caption = button.closest("figure").querySelector("figcaption");

  fullPhoto.src = image.src;
  fullPhoto.alt = image.alt;
  photoCaption.textContent = caption.textContent;
  photoDialog.showModal();
}

function initializePhotoViewer() {
  document.querySelectorAll(".photo-button").forEach((button) => {
    button.addEventListener("click", openPhoto);
  });
}

// Reply draft and clipboard
function updateCharacterCount() {
  const count = messageInput.value.length.toLocaleString();
  const limit = messageInput.maxLength.toLocaleString();

  characterCount.textContent = `${count} / ${limit}`;
}

function restoreDraft() {
  try {
    messageInput.value = localStorage.getItem(DRAFT_STORAGE_KEY) || "";
    draftState.textContent = messageInput.value
      ? "Saved on this device"
      : "Your words, whenever you’re ready";
  } catch {
    draftState.textContent = "Draft storage is unavailable";
  }

  updateCharacterCount();
}

function saveDraft() {
  replyStatus.textContent = "";
  updateCharacterCount();

  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, messageInput.value);
    draftState.textContent = "Saved on this device";
  } catch {
    draftState.textContent = "Not saved on this device";
    replyStatus.textContent =
      "Your browser can keep this draft only while the page is open.";
  }
}

async function copyNote() {
  if (!messageInput.value.trim()) {
    replyStatus.textContent = "Write a few words first.";
    messageInput.focus();
    return;
  }

  try {
    await navigator.clipboard.writeText(messageInput.value);
    replyStatus.textContent =
      "Copied. Your note is ready to paste into a message.";
  } catch {
    // Keep manual copying available when clipboard access is blocked.
    messageInput.focus();
    messageInput.select();
    replyStatus.textContent =
      "Your note is selected. Choose Copy on your device.";
  }
}

function initializeReplyForm() {
  restoreDraft();
  messageInput.addEventListener("input", saveDraft);
  document.querySelector("#copy-note").addEventListener("click", copyNote);
}

// The deferred script runs after the page markup has been parsed.
initializeDialogs();
initializePhotoViewer();
if (replyDialog) {
  initializeReplyForm();
} else {
  document.querySelectorAll("#letter-reply, [data-reply]").forEach((button) => {
    button.style.display = "none";
  });
}

// Anniversary celebration: candles, our movie date, and keepsake downloads.
(() => {
  const CONFETTI_COLORS = ["#792e42", "#e9a8b8", "#c69a4d", "#e5cfc4"];
  const dialog = document.querySelector("#celebration");
  const blowButton = document.querySelector("#blow-candles");
  const surprise = document.querySelector("#party-surprise");
  const partyStatus = document.querySelector("#party-status");
  const keepsakeStatus = document.querySelector("#keepsake-status");
  const confettiLayer = dialog.querySelector(".confetti-layer");
  let confettiTimeout;
  let hasCelebrated = false;

  function clearConfetti() {
    window.clearTimeout(confettiTimeout);
    confettiLayer.replaceChildren();
  }

  function throwConfetti() {
    clearConfetti();

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 48; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.textContent = index % 3 === 0 ? "♥" : "✦";
      piece.style.setProperty("--left", `${Math.random() * 100}%`);
      piece.style.setProperty("--drift", `${Math.random() * 160 - 80}px`);
      piece.style.setProperty("--delay", `${Math.random() * 0.5}s`);
      piece.style.setProperty("--rotation", `${Math.random() * 720 - 360}deg`);
      piece.style.color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
      fragment.append(piece);
    }

    confettiLayer.append(fragment);
    confettiTimeout = window.setTimeout(clearConfetti, 3600);
  }

  function resetParty() {
    clearConfetti();
    hasCelebrated = false;
    dialog.classList.remove("candles-out");
    surprise.hidden = true;
    blowButton.hidden = false;
    partyStatus.textContent = "";
    keepsakeStatus.textContent = "";
    document.querySelector("#party-prompt").textContent =
      "Close your eyes. Make a wish. This one’s for us.";
  }

  function celebrate() {
    if (hasCelebrated) {
      return;
    }

    hasCelebrated = true;
    dialog.classList.add("candles-out");
    blowButton.hidden = true;
    surprise.hidden = false;
    document.querySelector("#party-prompt").textContent =
      "A thousand days down. So many beautiful ones to go.";
    partyStatus.textContent = "Wish made! Here’s to our next thousand. ♡";
    document.querySelector("#save-keepsake").focus({ preventScroll: true });
    throwConfetti();
  }

  // Render the full celebration at 3x resolution, independently of screen size.
  // Text is read from the page so later personal edits also appear in the PNG.
  async function createKeepsakeImage() {
    if (document.fonts) {
      await Promise.all([
        document.fonts.load("500 40px Cormorant"),
        document.fonts.load("italic 500 24px Cormorant"),
        document.fonts.load('400 16px "DM Sans"'),
      ]);
    }

    const poster = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("The movie poster could not load."));
      image.src = document.querySelector(".movie-poster").src;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = 2700;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image export is unavailable.");
    context.scale(3, 3);
    const wine = "#792e42";
    const ink = "#342a2c";
    const muted = "#766b6b";
    const readText = (selector) =>
      document.querySelector(selector).textContent.replace(/\s+/g, " ").trim();

    function text(
      value,
      y,
      size,
      { color = wine, italic = false, sans = false, width = 500 } = {},
    ) {
      context.fillStyle = color;
      context.textAlign = "center";
      context.font = `${italic ? "italic " : ""}${size}px ${sans ? '"DM Sans", Arial' : "Cormorant, Georgia"}, serif`;
      context.fillText(value, 300, y, width);
    }

    function paragraph(value, y, size, width = 450) {
      context.font = `${size}px "DM Sans", Arial, sans-serif`;
      let line = "";
      for (const word of value.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > width) {
          text(line, y, size, { color: muted, sans: true, width });
          y += size * 1.5;
          line = word;
        } else {
          line = candidate;
        }
      }
      text(line, y, size, { color: muted, sans: true, width });
      return y + size * 1.5;
    }

    function roundedBox(x, y, width, height, radius, fill, stroke) {
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      if (fill) {
        context.fillStyle = fill;
        context.fill();
      }
      if (stroke) {
        context.strokeStyle = stroke;
        context.lineWidth = 1;
        context.stroke();
      }
    }

    function ellipse(x, y, rx, ry, fill, stroke) {
      context.beginPath();
      context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      context.fillStyle = fill;
      context.fill();
      if (stroke) {
        context.strokeStyle = stroke;
        context.stroke();
      }
    }

    // Cream stationery with a fine double border and generous print margins.
    context.fillStyle = "#f8f5f0";
    context.fillRect(0, 0, 600, 900);
    roundedBox(18, 18, 564, 864, 12, null, "#c9a4ae");
    roundedBox(25, 25, 550, 850, 9, null, "#e7d7d8");
    text(readText(".party-paper > .eyebrow").toUpperCase(), 52, 10, {
      sans: true,
    });
    text(readText("#celebration-title"), 99, 46, { width: 495 });
    paragraph(readText("#party-prompt"), 126, 12, 460);

    // Recreate the complete cake illustration as crisp canvas artwork.
    ellipse(300, 279, 124, 15, "#e2d9d0");
    ellipse(300, 274, 118, 12, "#f0e6dc");
    context.save();
    context.beginPath();
    context.moveTo(195, 210);
    context.lineTo(405, 210);
    context.lineTo(405, 263);
    context.bezierCurveTo(405, 293, 195, 293, 195, 263);
    context.closePath();
    context.clip();
    context.fillStyle = "#e2a7b4";
    context.fillRect(195, 210, 210, 80);
    context.fillStyle = "#ebbac4";
    for (let x = 195; x < 405; x += 36) context.fillRect(x, 210, 18, 80);
    context.restore();
    ellipse(300, 210, 105, 21, "#f9e6dd", "#d7a0ae");
    text(readText(".cake-body span"), 250, 27, { italic: true });
    text("♡", 276, 24);
    for (const [index, digit] of [..."1000"].entries()) {
      const x = 234 + index * 44;
      context.fillStyle = wine;
      context.textAlign = "center";
      context.font = "500 43px Cormorant, Georgia, serif";
      context.fillText(digit, x, 199);
      context.fillRect(x - 1, 154, 2, 7);
    }
    text(readText("#party-status"), 321, 23, { italic: true, width: 500 });

    // The full poster and date fit on the page without the dialog controls.
    roundedBox(48, 347, 504, 468, 10, "#fffcf8", "#d9bbc3");
    text(readText(".date-card .eyebrow").toUpperCase(), 373, 10, {
      sans: true,
    });
    context.save();
    context.beginPath();
    context.roundRect(222, 389, 156, 234, 5);
    context.clip();
    context.drawImage(poster, 222, 389, 156, 234);
    context.restore();
    text(readText("#date-title"), 659, 34, { color: ink, width: 450 });
    const detailsY = paragraph(readText("#date-description"), 683, 12, 450);
    text(readText("#movie-venue"), Math.max(712, detailsY + 9), 16, {
      sans: true,
    });
    text(readText("#movie-date-time"), Math.max(738, detailsY + 35), 14, {
      sans: true,
    });
    text(readText(".date-card-note"), 770, 20, { italic: true, width: 450 });
    text(readText(".poster-credit"), 797, 8, { color: muted, sans: true });
    text("Still choosing you. Always.", 851, 26, { italic: true });

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The image could not be created."));
      }, "image/png");
    });
  }

  async function saveKeepsake() {
    const button = document.querySelector("#save-keepsake");
    if (button.disabled) return;
    const originalLabel = button.textContent;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = "Creating your keepsake…";
    keepsakeStatus.textContent =
      "Preparing the full card as a high-resolution PNG…";
    let downloadUrl;

    try {
      const blob = await createKeepsakeImage();
      downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "you-and-me-1000-days.png";
      document.body.append(link);
      link.click();
      link.remove();
      keepsakeStatus.textContent =
        "Your full keepsake PNG is ready. Print at 6 × 9 inches, or keep it in your photos. ♡";
    } catch {
      keepsakeStatus.textContent =
        "The image couldn’t be saved. Please open the site through its local preview or website link, then try again.";
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.textContent = originalLabel;
      if (downloadUrl)
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 60000);
    }
  }

  document.querySelectorAll("[data-celebrate]").forEach((button) => {
    button.addEventListener("click", () => {
      resetParty();
      dialog.showModal();
      blowButton.focus();
    });
  });

  blowButton.addEventListener("click", celebrate);
  document
    .querySelector("#save-keepsake")
    .addEventListener("click", saveKeepsake);
  document.querySelector("#replay-party").addEventListener("click", () => {
    resetParty();
    blowButton.focus();
  });
  dialog.addEventListener("close", clearConfetti);
})();
