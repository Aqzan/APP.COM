(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const toast = (message) => {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => el.classList.remove("show"), 2800);
  };

  $("#year").textContent = new Date().getFullYear();

  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  menuToggle?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  });
  $$("#navLinks a").forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));

  let activeFilter = "all";
  const search = $("#destinationSearch");
  const cards = $$(".destination-card");
  const empty = $("#emptyState");
  function filterCards() {
    const query = (search?.value || "").trim().toLocaleLowerCase("ms");
    let visible = 0;
    cards.forEach(card => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = (card.dataset.search + " " + card.textContent).toLocaleLowerCase("ms").includes(query);
      const show = matchesCategory && matchesSearch;
      card.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
  }
  search?.addEventListener("input", filterCards);
  $$(".filter-btn").forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    $$(".filter-btn").forEach(item => item.classList.toggle("active", item === button));
    filterCards();
  }));

  const dateInput = $("#tripDate");
  if (dateInput) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = localToday;
  }

  const tripForm = $("#tripForm");
  const savedPlan = $("#savedPlan");
  function renderSavedPlan() {
    try {
      const plan = JSON.parse(localStorage.getItem("jelajahMalaysia.trip") || "null");
      if (!plan || !savedPlan) return;
      savedPlan.hidden = false;
      savedPlan.innerHTML = "";
      const title = document.createElement("strong");
      title.textContent = "Rancangan terakhir anda";
      const details = document.createElement("span");
      details.textContent = [plan.destination, plan.date, plan.people + " orang", plan.stay, plan.notes].filter(Boolean).join(" · ");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "text-link";
      remove.style.cssText = "display:block;color:#355447;border:0;background:none;padding:9px 0 0;cursor:pointer";
      remove.textContent = "Padam rancangan";
      remove.addEventListener("click", () => {
        localStorage.removeItem("jelajahMalaysia.trip");
        savedPlan.hidden = true;
        toast("Rancangan telah dipadam.");
      });
      savedPlan.append(title, details, remove);
    } catch (error) {
      console.warn("Tidak dapat membaca rancangan tersimpan.", error);
    }
  }
  renderSavedPlan();
  tripForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!tripForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(tripForm).entries());
    if (data.date) {
      const chosen = new Date(data.date + "T00:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) {
        $("#tripMessage").textContent = "Sila pilih tarikh hari ini atau tarikh akan datang.";
        return;
      }
    }
    try {
      localStorage.setItem("jelajahMalaysia.trip", JSON.stringify(data));
      $("#tripMessage").textContent = "Rancangan berjaya disimpan pada peranti ini.";
      renderSavedPlan();
      toast("Rancangan percutian berjaya disimpan.");
    } catch (error) {
      $("#tripMessage").textContent = "Pelayar tidak membenarkan simpanan. Semak tetapan storan pelayar.";
    }
  });

  const feedbackForm = $("#feedbackForm");
  feedbackForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!feedbackForm.reportValidity()) return;
    const data = Object.fromEntries(new FormData(feedbackForm).entries());
    data.createdAt = new Date().toISOString();
    try {
      const entries = JSON.parse(localStorage.getItem("jelajahMalaysia.feedback") || "[]");
      entries.push(data);
      localStorage.setItem("jelajahMalaysia.feedback", JSON.stringify(entries));
      feedbackForm.reset();
      $("#feedbackMessage").textContent = "Terima kasih! Maklum balas disimpan pada peranti ini.";
      toast("Terima kasih atas maklum balas anda.");
    } catch (error) {
      $("#feedbackMessage").textContent = "Maklum balas tidak dapat disimpan dalam pelayar ini.";
    }
  });
})();