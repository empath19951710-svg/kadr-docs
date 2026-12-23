(function () {
  const form = document.getElementById("compliance-sim");
  if (!form) return;

  const captionEl = document.getElementById("sim-caption");
  const countEl = document.getElementById("sim-count");
  const privacyEl = document.getElementById("sim-privacy");
  const commentEl = document.getElementById("sim-comment");
  const duetEl = document.getElementById("sim-duet");
  const stitchEl = document.getElementById("sim-stitch");
  const discloseEl = document.getElementById("sim-disclose");
  const subEl = document.getElementById("sim-disclose-sub");
  const ownBrandEl = document.getElementById("sim-own-brand");
  const brandedEl = document.getElementById("sim-branded");
  const brandHintEl = document.getElementById("sim-brand-hint");
  const musicEl = document.getElementById("sim-music");
  const pubBtn = document.getElementById("sim-publish");
  const inboxBtn = document.getElementById("sim-inbox");
  const badgeEl = document.getElementById("sim-status-badge");
  const listEl = document.getElementById("sim-checklist");
  const msgEl = document.getElementById("sim-result");

  function renderCheck(ok, text) {
    const li = document.createElement("li");
    li.className = ok ? "ok" : "fail";
    const mark = document.createElement("span");
    mark.className = "mark";
    mark.textContent = ok ? "✓" : "!";
    const body = document.createElement("span");
    body.textContent = text;
    li.append(mark, body);
    return li;
  }

  function evaluate() {
    const caption = captionEl.value.trim();
    const len = captionEl.value.length;
    countEl.textContent = `${len} / 2200`;
    countEl.parentElement.classList.toggle("over", len > 2200);

    subEl.hidden = !discloseEl.checked;
    const isBranded = discloseEl.checked && brandedEl.checked;
    const selfOpt = privacyEl.querySelector('option[value="SELF_ONLY"]');
    if (selfOpt) {
      selfOpt.disabled = isBranded;
      if (isBranded && privacyEl.value === "SELF_ONLY") {
        privacyEl.value = "";
      }
    }
    brandHintEl.hidden = !isBranded;

    const checks = [
      {
        ok: len > 0 && len <= 2200,
        text: len === 0
          ? "Caption is empty — enter a short description."
          : len <= 2200
            ? `Caption length valid (${len}/2200 characters).`
            : `Caption exceeds TikTok 2200-character limit (${len}).`,
      },
      {
        ok: Boolean(privacyEl.value),
        text: privacyEl.value
          ? `Manual privacy selected: ${privacyEl.value}.`
          : "No privacy level selected (Kadr never sets a default privacy value).",
      },
      {
        ok: !discloseEl.checked || ownBrandEl.checked || brandedEl.checked,
        text: !discloseEl.checked
          ? "Commercial content disclosure is off (organic content)."
          : ownBrandEl.checked || brandedEl.checked
            ? `Commercial disclosure set (${[
                ownBrandEl.checked ? "Your Brand" : null,
                brandedEl.checked ? "Branded Content" : null,
              ].filter(Boolean).join(" + ")}).`
            : "Disclosure enabled — choose Your Brand and/or Branded Content.",
      },
      {
        ok: !isBranded || privacyEl.value !== "SELF_ONLY",
        text: isBranded
          ? "Branded Content blocks SELF_ONLY visibility automatically."
          : "Visibility compatible with commercial disclosure setting.",
      },
      {
        ok: musicEl.checked,
        text: musicEl.checked
          ? "TikTok Music Usage Confirmation accepted."
          : "Confirm TikTok Music Usage Confirmation before publishing.",
      },
    ];

    const allOk = checks.every((c) => c.ok);
    const inboxOk = len > 0 && len <= 2200 && musicEl.checked;
    listEl.replaceChildren(...checks.map((c) => renderCheck(c.ok, c.text)));
    pubBtn.disabled = !allOk;
    inboxBtn.disabled = !inboxOk;
    badgeEl.textContent = allOk ? "Ready for Direct Post" : "Incomplete";
    badgeEl.className = allOk ? "pill good" : "pill accent";
  }

  [captionEl, privacyEl, commentEl, duetEl, stitchEl, discloseEl, ownBrandEl, brandedEl, musicEl].forEach((el) => {
    el.addEventListener("input", evaluate);
    el.addEventListener("change", evaluate);
  });

  pubBtn.addEventListener("click", () => {
    const interactions = [
      commentEl.checked ? "Comment" : null,
      duetEl.checked ? "Duet" : null,
      stitchEl.checked ? "Stitch" : null,
    ].filter(Boolean);
    msgEl.hidden = false;
    msgEl.innerHTML =
      `<strong>Simulation passed:</strong> In the desktop app, Kadr Video Studio now submits ` +
      `<code>POST /v2/post/publish/video/init/</code> with privacy <code>${privacyEl.value}</code>, ` +
      `interactions: <code>${interactions.length ? interactions.join(", ") : "none"}</code>. ` +
      `No network call is made from this documentation page.`;
  });

  inboxBtn.addEventListener("click", () => {
    msgEl.hidden = false;
    msgEl.innerHTML =
      `<strong>Inbox Draft simulation passed:</strong> In the desktop app, Kadr Video Studio uploads the MP4 via ` +
      `<code>/v2/post/publish/inbox/video/init/</code> so the creator finishes editing and publishing in the TikTok app.`;
  });

  evaluate();
})();
