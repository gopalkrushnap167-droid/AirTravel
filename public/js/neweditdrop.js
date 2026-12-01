document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("select.form-select").forEach((select) => {
    if (select.dataset.customized) return;
    select.dataset.customized = "true";

    const wrapper = document.createElement("div");
    wrapper.className = "custom-select-wrapper";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "custom-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const valueSpan = document.createElement("span");
    valueSpan.className = "custom-select-value";

    const arrow = document.createElement("span");
    arrow.className = "custom-select-arrow";
    arrow.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

    trigger.append(valueSpan, arrow);

    const menu = document.createElement("ul");
    menu.className = "custom-select-menu";
    menu.setAttribute("role", "listbox");

    const closeMenu = () => {
      wrapper.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      document.querySelectorAll(".custom-select-wrapper.is-open").forEach((other) => {
        if (other !== wrapper) {
          other.classList.remove("is-open");
          other.querySelector(".custom-select-trigger")?.setAttribute("aria-expanded", "false");
        }
      });
      wrapper.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    };

    const syncFromSelect = () => {
      const selected = select.options[select.selectedIndex];
      const hasValue = Boolean(select.value);
      valueSpan.textContent = selected ? selected.textContent : "Select a category";
      valueSpan.classList.toggle("is-placeholder", !hasValue);

      menu.querySelectorAll(".custom-select-option").forEach((opt) => {
        const isSelected = opt.dataset.value === select.value && hasValue;
        opt.classList.toggle("is-selected", isSelected);
        opt.setAttribute("aria-selected", String(isSelected));
      });
    };

    Array.from(select.options).forEach((opt) => {
      if (opt.disabled) return;
      const item = document.createElement("li");
      item.className = "custom-select-option";
      item.setAttribute("role", "option");
      item.dataset.value = opt.value;
      item.textContent = opt.textContent;

      item.addEventListener("click", (e) => {
        e.stopPropagation();
        select.value = opt.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        syncFromSelect();
        closeMenu();
        trigger.focus();
      });

      menu.appendChild(item);
    });

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      wrapper.classList.contains("is-open") ? closeMenu() : openMenu();
    });

    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
      if (e.key === "ArrowDown" && !wrapper.classList.contains("is-open")) {
        e.preventDefault();
        openMenu();
      }
    });

    document.addEventListener("click", (e) => {
      if (!wrapper.contains(e.target)) closeMenu();
    });

    select.addEventListener("change", syncFromSelect);

    select.classList.add("sr-native-select");
    select.parentNode.insertBefore(wrapper, select);
    wrapper.append(trigger, menu, select);
    syncFromSelect();
  });
});