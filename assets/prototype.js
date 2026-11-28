(() => {
  "use strict";

  const modal = document.getElementById("config-modal");
  const dialog = document.getElementById("config-dialog");
  const openButton = document.getElementById("open-config");
  const closeButton = document.getElementById("dialog-close");
  const cancelButton = document.getElementById("cancel-button");
  const mask = document.getElementById("modal-mask");
  const form = document.getElementById("config-form");
  const trigger = document.getElementById("recycle-trigger");
  const options = document.getElementById("recycle-options");
  const summary = document.getElementById("recycle-summary");
  const typeInputs = [...document.querySelectorAll('input[name="recycleType"]')];
  const ecoInput = document.querySelector('input[value="ECO_CHANNEL"]');
  const ecoHint = document.getElementById("eco-hint");
  const ecoSection = document.getElementById("eco-section");
  const ageInput = document.getElementById("age-days");
  const ageError = document.getElementById("age-error");
  const autoBid = document.getElementById("auto-bid");
  const autoBidText = document.getElementById("auto-bid-text");
  const rulePanel = document.getElementById("rule-panel");
  const recycleEmpty = document.getElementById("recycle-empty");
  const saveButton = document.getElementById("save-button");
  const saveNote = document.getElementById("save-note");
  const priceError = document.getElementById("price-error");
  const minCost = document.getElementById("min-cost");
  const maxCost = document.getElementById("max-cost");
  const toast = document.getElementById("toast");
  let toastTimer = 0;
  let returnFocus = null;
  let isDirty = false;

  const remembered = {
    ageDays: "",
    autoBid: false
  };

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function selectedTypes() {
    return typeInputs.filter((input) => input.checked);
  }

  function setPopover(open) {
    options.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }

  function updateRecycleSummary() {
    const selected = selectedTypes();
    summary.textContent = selected.length
      ? selected.map((input) => input.closest("label").querySelector("span").textContent).join("、")
      : "请选择";
    summary.classList.toggle("placeholder", selected.length === 0);
    recycleEmpty.hidden = selected.length > 0;
    trigger.classList.toggle("has-error", selected.length === 0 && form.dataset.submitted === "true");
  }

  function syncEcoVisibility() {
    const enabled = ecoInput.checked;
    ecoHint.hidden = !enabled;
    ecoSection.hidden = !enabled;

    if (!enabled) {
      remembered.ageDays = ageInput.value;
      remembered.autoBid = autoBid.checked;
      return;
    }

    if (!ageInput.value && remembered.ageDays) ageInput.value = remembered.ageDays;
    if (remembered.autoBid) {
      autoBid.checked = remembered.autoBid;
      syncAutoBid();
    }
  }

  function syncAutoBid() {
    autoBidText.textContent = autoBid.checked ? "已开启" : "未开启";
    rulePanel.hidden = !autoBid.checked;
  }

  function validate() {
    form.dataset.submitted = "true";
    let firstError = null;
    priceError.textContent = "";

    if (selectedTypes().length === 0) {
      trigger.classList.add("has-error");
      firstError = trigger;
    } else {
      trigger.classList.remove("has-error");
    }

    const min = Number(minCost.value);
    const max = Number(maxCost.value);
    if (minCost.value !== "" && maxCost.value !== "" && min > max) {
      priceError.textContent = "综合成本最低价不能大于最高价。";
      minCost.classList.add("has-error");
      maxCost.classList.add("has-error");
      if (!firstError) firstError = minCost;
    } else {
      minCost.classList.remove("has-error");
      maxCost.classList.remove("has-error");
    }

    const age = Number(ageInput.value);
    const ageValid = Number.isInteger(age) && age > 0;
    if (ecoInput.checked && !ageValid) {
      ageError.textContent = "请输入大于 0 的整数天数。";
      ageInput.closest(".input-suffix").classList.add("has-error");
      if (!firstError) firstError = ageInput;
    } else {
      ageError.textContent = "";
      ageInput.closest(".input-suffix").classList.remove("has-error");
    }

    if (firstError) {
      firstError.focus();
      firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    return true;
  }

  function openModal() {
    returnFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    isDirty = false;
    form.dataset.submitted = "false";
    window.requestAnimationFrame(() => closeButton.focus());
  }

  function closeModal(force = false) {
    if (!force && isDirty) {
      const leave = window.confirm("当前配置尚未保存，确定关闭吗？");
      if (!leave) return;
    }
    modal.hidden = true;
    document.body.style.overflow = "";
    setPopover(false);
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  }

  function trapDialogFocus(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      setPopover(false);
      closeModal();
      return;
    }

    if (event.key !== "Tab") return;
    const focusables = [...dialog.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]'
    )].filter((element) => element.getClientRects().length > 0);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  openButton.addEventListener("click", openModal);
  closeButton.addEventListener("click", () => closeModal());
  cancelButton.addEventListener("click", () => closeModal());
  mask.addEventListener("click", () => closeModal());

  trigger.addEventListener("click", () => {
    setPopover(options.hidden);
  });

  document.addEventListener("click", (event) => {
    if (!options.hidden && !options.contains(event.target) && !trigger.contains(event.target)) {
      setPopover(false);
    }
  });

  typeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      isDirty = true;
      updateRecycleSummary();
      syncEcoVisibility();
    });
  });

  autoBid.addEventListener("change", () => {
    isDirty = true;
    syncAutoBid();
  });

  ageInput.addEventListener("input", () => {
    isDirty = true;
    ageError.textContent = "";
    ageInput.closest(".input-suffix").classList.remove("has-error");
  });

  [minCost, maxCost].forEach((input) => {
    input.addEventListener("input", () => {
      isDirty = true;
      priceError.textContent = "";
      minCost.classList.remove("has-error");
      maxCost.classList.remove("has-error");
    });
  });

  form.addEventListener("input", (event) => {
    if (event.target !== ageInput && event.target !== minCost && event.target !== maxCost) {
      isDirty = true;
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) return;

    saveButton.disabled = true;
    saveButton.textContent = "保存中…";
    saveNote.textContent = "正在保存配置并生成操作日志…";

    window.setTimeout(() => {
      saveButton.disabled = false;
      saveButton.textContent = "保存";
      saveNote.textContent = "配置保存后全局生效";
      isDirty = false;
      closeModal(true);
      showToast("配置已保存并生效");
    }, 650);
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    trapDialogFocus(event);
  });

  updateRecycleSummary();
  syncEcoVisibility();
  syncAutoBid();
})();
