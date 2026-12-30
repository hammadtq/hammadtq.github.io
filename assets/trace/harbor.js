// Replay the measured FTS5 cases in the article. All evidence is also static HTML.
(() => {
  const press = document.getElementById("press");
  if (!press) return;
  const edits = [...press.querySelectorAll(".smt-headline button")];
  const rows = [...press.querySelectorAll("tbody tr")];
  const messages = [
    "The ferry is rarer. Both indexes pick the same story.",
    "Two stories mention each word. The scores tie. The bridge has the lower row ID, so the query returns it first.",
    "Now the bridge is rarer. It wins on score. Friday’s words haven’t changed."
  ];
  const headlines = [
    "Harbor ferry resumes service after midnight",
    "Harbor bridge opens again before dawn"
  ];
  const render = () => {
    let n = 0;
    for (const b of edits) {
      const changed = b.getAttribute("aria-pressed") === "true";
      if (changed) n++;
      b.textContent = changed ? "ferry" : "tram";
    }
    press.querySelector("#tally").textContent = (n + 1) + " ferry " +
      (n === 0 ? "story" : "stories") + " · 2 bridge stories";
    press.querySelector("#first").textContent = headlines[n ? 1 : 0];
    press.querySelector("#why").textContent = messages[n];
    rows.forEach((row,i) => row.setAttribute("aria-current", String(i === n)));
  };
  for (const button of edits) {
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
      render();
    });
  }
  press.querySelector("#reset").addEventListener("click", () => {
    edits.forEach(b => b.setAttribute("aria-pressed", "false"));
    render();
  });
  render();
  press.querySelector(".smt-edit").hidden = false;

  // Support direct links to the transcript as well as in-page navigation.
  const syncTranscript = () => {
    const transcript = document.getElementById("transcript");
    if (location.hash === "#transcript" && transcript) transcript.open = true;
  };
  document.querySelectorAll('a[href="#transcript"]').forEach(link =>
    link.addEventListener("click", () => { document.getElementById("transcript").open = true; })
  );
  window.addEventListener("hashchange", syncTranscript);
  syncTranscript();
})();
