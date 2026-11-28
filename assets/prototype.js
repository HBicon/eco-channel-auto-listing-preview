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
  const modeInputs = [...document.querySelectorAll('input[name="listingMode"]')];
  const manualSchedule = document.getElementById("manual-schedule");
  const ageSchedule = document.getElementById("age-schedule");
  const modeManual = document.getElementById("listing-mode-manual");
  const modeAge = document.getElementById("listing-mode-age");
  const startTime = document.getElementById("start-time");
  const startTimeError = document.getElementById("start-time-error");
  const rounds = document.getElementById("rounds");
  const roundsError = document.getElementById("rounds-error");
  const ageInput = document.getElementById("age-days");
  const ageError = document.getElementById("age-error");
  const recycleEmpty = document.getElementById("recycle-empty");
  const saveButton = document.getElementById("save-button");
  const saveNote = document.getElementById("save-note");
  const priceError = document.getElementById("price-error");
  const minCost = document.getElementById("min-cost");
  const maxCost = document.getElementById("max-cost");
  const toast = document.getElementById("toast");

  const ruleEditor = document.getElementById("rule-editor");
  const ruleEditorTitle = document.getElementById("rule-editor-title");
  const ruleEnabled = document.getElementById("rule-enabled");
  const ruleEnabledText = document.getElementById("rule-enabled-text");
  const bidRuleName = document.getElementById("bid-rule-name");
  const bidRuleNameError = document.getElementById("bid-rule-name-error");
  const bidScopeTrigger = document.getElementById("bid-scope-trigger");
  const bidScopeOptions = document.getElementById("bid-scope-options");
  const bidScopeSummary = document.getElementById("bid-scope-summary");
  const bidScopeError = document.getElementById("bid-scope-error");
  const bidTypeInputs = [...document.querySelectorAll('input[name="bidRecycleType"]')];
  const historyDays = document.getElementById("history-days");
  const xianyuDays = document.getElementById("xianyu-days");
  const minSamples = document.getElementById("min-samples");
  const historyDaysError = document.getElementById("history-days-error");
  const xianyuDaysError = document.getElementById("xianyu-days-error");
  const minSamplesError = document.getElementById("min-samples-error");
  const historyDaysRule = document.getElementById("history-days-rule");
  const xianyuDaysRule = document.getElementById("xianyu-days-rule");
  const minSamplesRule = document.getElementById("min-samples-rule");
  const historyDaysFormula = document.getElementById("history-days-formula");
  const xianyuDaysFormula = document.getElementById("xianyu-days-formula");
  const minSamplesFormula = document.getElementById("min-samples-formula");
  const historyFormulaCondition = document.getElementById("history-formula-condition");
  const xianyuFormulaCondition = document.getElementById("xianyu-formula-condition");
  const formulaAndHistory = document.getElementById("formula-and-history");
  const xianyuParamGroup = document.getElementById("xianyu-param-group");
  const xianyuScopeText = document.getElementById("xianyu-scope-text");
  const xianyuScopeNote = document.getElementById("xianyu-scope-note");
  const xianyuGroupError = document.getElementById("xianyu-group-error");
  const baselineError = document.getElementById("baseline-error");

  let toastTimer = 0;
  let returnFocus = null;
  let isDirty = false;
  let bidRule = {
    id: "bid-rule-eco-channel",
    name: "生态渠道价格对比提前开标",
    enabled: true,
    recycleTypes: ["ECO_CHANNEL"],
    historicalDays: "7",
    xianyuDays: "7",
    minSamples: "3"
  };
  let savedBidRule = cloneBidRule(bidRule);

  function cloneBidRule(rule) {
    return { ...rule, recycleTypes: [...rule.recycleTypes] };
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  function selectedTypes() {
    return typeInputs.filter((input) => input.checked);
  }

  function selectedBidTypes() {
    return bidTypeInputs.filter((input) => input.checked).map((input) => input.value);
  }

  function typeName(value) {
    const input = bidTypeInputs.find((item) => item.value === value);
    return input?.closest("label").querySelector("span").textContent || value;
  }

  function readPositiveIntegerValue(value) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : null;
  }

  function setPopover(open) {
    options.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }

  function setBidScopePopover(open) {
    bidScopeOptions.hidden = !open;
    bidScopeTrigger.setAttribute("aria-expanded", String(open));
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

  function updateBidScopeSummary() {
    const selected = selectedBidTypes();
    bidScopeSummary.replaceChildren();
    syncXianyuScopeState();
    if (selected.length === 0) {
      const placeholder = document.createElement("span");
      placeholder.className = "scope-placeholder";
      placeholder.textContent = "请选择适用回收类型";
      bidScopeSummary.append(placeholder);
      return;
    }

    selected.forEach((value) => {
      const chip = document.createElement("span");
      chip.className = "scope-chip";
      chip.textContent = typeName(value);
      bidScopeSummary.append(chip);
    });
  }

  function syncXianyuScopeState() {
    const appliesToCurrentRule = selectedBidTypes().includes("ECO_CHANNEL");
    xianyuDays.disabled = !appliesToCurrentRule;
    minSamples.disabled = !appliesToCurrentRule;
    xianyuParamGroup.classList.toggle("is-inactive", !appliesToCurrentRule);
    xianyuScopeText.textContent = appliesToCurrentRule
      ? "仅“生态-生态渠道”生效，可整组留空"
      : "当前规则未选择“生态-生态渠道”，本口径不生效";
    xianyuScopeNote.hidden = appliesToCurrentRule;
  }

  function syncBidFormula() {
    const configuredHistoryDays = readPositiveIntegerValue(historyDays.value);
    const configuredXianyuDays = readPositiveIntegerValue(xianyuDays.value);
    const configuredMinSamples = readPositiveIntegerValue(minSamples.value);
    const xianyuConfigured = configuredXianyuDays !== null && configuredMinSamples !== null;
    const appliesToCurrentRule = selectedBidTypes().includes("ECO_CHANNEL");
    const historyEnabled = configuredHistoryDays !== null;
    const xianyuEnabled = xianyuConfigured && appliesToCurrentRule;
    const values = [
      [historyDaysRule, configuredHistoryDays],
      [xianyuDaysRule, configuredXianyuDays],
      [minSamplesRule, configuredMinSamples],
      [historyDaysFormula, configuredHistoryDays],
      [xianyuDaysFormula, configuredXianyuDays],
      [minSamplesFormula, configuredMinSamples]
    ];
    values.forEach(([element, value]) => {
      element.textContent = value ?? "—";
    });
    historyFormulaCondition.hidden = !historyEnabled;
    formulaAndHistory.hidden = !(historyEnabled && xianyuEnabled);
    xianyuFormulaCondition.hidden = !xianyuEnabled;
  }

  function syncRuleEnabledText() {
    ruleEnabledText.textContent = ruleEnabled.checked ? "已启用" : "已停用";
  }

  function captureBidRule() {
    bidRule.name = bidRuleName.value;
    bidRule.enabled = ruleEnabled.checked;
    bidRule.recycleTypes = selectedBidTypes();
    bidRule.historicalDays = historyDays.value;
    bidRule.xianyuDays = xianyuDays.value;
    bidRule.minSamples = minSamples.value;
  }

  function clearBidRuleErrors() {
    bidRuleNameError.textContent = "";
    bidRuleName.classList.remove("has-error");
    bidRuleName.removeAttribute("aria-invalid");
    bidScopeError.textContent = "";
    bidScopeTrigger.classList.remove("has-error");
    bidScopeTrigger.removeAttribute("aria-invalid");
    xianyuGroupError.textContent = "";
    baselineError.textContent = "";
    [historyDays, xianyuDays, minSamples].forEach(clearBidNumberError);
  }

  function loadBidRule(rule = bidRule) {
    ruleEditorTitle.textContent = rule.name.trim() || "未命名规则";
    bidRuleName.value = rule.name;
    ruleEnabled.checked = rule.enabled;
    bidTypeInputs.forEach((input) => {
      input.checked = rule.recycleTypes.includes(input.value);
    });
    historyDays.value = rule.historicalDays;
    xianyuDays.value = rule.xianyuDays;
    minSamples.value = rule.minSamples;
    clearBidRuleErrors();
    updateBidScopeSummary();
    syncBidFormula();
    syncRuleEnabledText();
  }

  function clearBidNumberError(input) {
    input.closest(".input-suffix").classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    const error = {
      "history-days": historyDaysError,
      "xianyu-days": xianyuDaysError,
      "min-samples": minSamplesError
    }[input.id];
    if (error) error.textContent = "";
  }

  function updateRuleFromEditor({ updateFormula = false } = {}) {
    captureBidRule();
    ruleEditorTitle.textContent = bidRule.name.trim() || "未命名规则";
    if (updateFormula) syncBidFormula();
    syncRuleEnabledText();
  }

  function selectedListingMode() {
    return modeInputs.find((input) => input.checked)?.value || "MANUAL_DAILY";
  }

  function syncListingMode() {
    const byAge = selectedListingMode() === "INVENTORY_AGE";
    manualSchedule.hidden = byAge;
    ageSchedule.hidden = !byAge;
    startTimeError.textContent = "";
    ageError.textContent = "";
    startTime.classList.remove("has-error");
    ageInput.closest(".input-suffix").classList.remove("has-error");
  }

  function syncModeCardState() {
    modeManual.closest(".mode-option").classList.toggle("is-selected", modeManual.checked);
    modeAge.closest(".mode-option").classList.toggle("is-selected", modeAge.checked);
  }

  function validateOptionalPositiveInteger(input, errorElement, label) {
    if (input.value.trim() === "") {
      errorElement.textContent = "";
      input.closest(".input-suffix").classList.remove("has-error");
      input.removeAttribute("aria-invalid");
      return null;
    }
    if (readPositiveIntegerValue(input.value) !== null) {
      errorElement.textContent = "";
      input.closest(".input-suffix").classList.remove("has-error");
      input.removeAttribute("aria-invalid");
      return null;
    }
    errorElement.textContent = `${label}请输入大于 0 的整数，或留空。`;
    input.closest(".input-suffix").classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    return input;
  }

  function validateBidRule() {
    captureBidRule();

    if (!bidRule.name.trim()) {
      bidRuleNameError.textContent = "请输入规则名称。";
      bidRuleName.classList.add("has-error");
      bidRuleName.setAttribute("aria-invalid", "true");
      return bidRuleName;
    }

    if (bidRule.recycleTypes.length === 0) {
      bidScopeError.textContent = "请至少选择一种适用回收类型。";
      bidScopeTrigger.classList.add("has-error");
      bidScopeTrigger.setAttribute("aria-invalid", "true");
      return bidScopeTrigger;
    }

    const historyConfigured = bidRule.historicalDays.trim() !== "";
    const xianyuDaysConfigured = bidRule.xianyuDays.trim() !== "";
    const minSamplesConfigured = bidRule.minSamples.trim() !== "";
    const xianyuConfigured = xianyuDaysConfigured || minSamplesConfigured;
    const appliesToCurrentRule = bidRule.recycleTypes.includes("ECO_CHANNEL");

    const invalidHistory = validateOptionalPositiveInteger(
      historyDays,
      historyDaysError,
      "暗拍历史报价统计天数"
    );
    if (invalidHistory) return invalidHistory;

    if (xianyuConfigured && (!xianyuDaysConfigured || !minSamplesConfigured)) {
      xianyuGroupError.textContent = "请同时填写均价窗口和最少样本订单数，或整组留空。";
      if (!xianyuDaysConfigured) {
        xianyuDays.closest(".input-suffix").classList.add("has-error");
        xianyuDays.setAttribute("aria-invalid", "true");
      }
      if (!minSamplesConfigured) {
        minSamples.closest(".input-suffix").classList.add("has-error");
        minSamples.setAttribute("aria-invalid", "true");
      }
      return appliesToCurrentRule
        ? (!xianyuDaysConfigured ? xianyuDays : minSamples)
        : historyDays;
    }
    xianyuGroupError.textContent = "";
    xianyuDays.closest(".input-suffix").classList.remove("has-error");
    xianyuDays.removeAttribute("aria-invalid");
    minSamples.closest(".input-suffix").classList.remove("has-error");
    minSamples.removeAttribute("aria-invalid");

    const invalidXianyuDays = validateOptionalPositiveInteger(
      xianyuDays,
      xianyuDaysError,
      "闲鱼报价统计天数"
    );
    if (invalidXianyuDays) return invalidXianyuDays;

    const invalidMinSamples = validateOptionalPositiveInteger(
      minSamples,
      minSamplesError,
      "最少有效样本数"
    );
    if (invalidMinSamples) return invalidMinSamples;

    if (!historyConfigured && !xianyuConfigured) {
      baselineError.textContent = "暗拍历史报价窗口与闲鱼市场样本口径至少配置一项。";
      historyDays.closest(".input-suffix").classList.add("has-error");
      historyDays.setAttribute("aria-invalid", "true");
      return historyDays;
    }

    if (!historyConfigured && !appliesToCurrentRule) {
      baselineError.textContent =
        "当前规则未选择“生态-生态渠道”，闲鱼市场样本口径不生效；请配置暗拍历史报价窗口。";
      historyDays.closest(".input-suffix").classList.add("has-error");
      historyDays.setAttribute("aria-invalid", "true");
      return historyDays;
    }

    baselineError.textContent = "";
    return null;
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
      priceError.textContent = "综合成本最低价不能高于最高价。";
      minCost.classList.add("has-error");
      maxCost.classList.add("has-error");
      if (!firstError) firstError = minCost;
    } else {
      minCost.classList.remove("has-error");
      maxCost.classList.remove("has-error");
    }

    if (selectedListingMode() === "INVENTORY_AGE") {
      const age = Number(ageInput.value);
      const ageValid = Number.isInteger(age) && age > 0;
      if (!ageValid) {
        ageError.textContent = "请输入大于 0 的整数天数。";
        ageInput.closest(".input-suffix").classList.add("has-error");
        if (!firstError) firstError = ageInput;
      } else {
        ageError.textContent = "";
        ageInput.closest(".input-suffix").classList.remove("has-error");
      }
    } else if (startTime.value === "" || startTime.value >= "22:00:00") {
      startTimeError.textContent = "请输入早于 22:00 的上架起始时间。";
      startTime.classList.add("has-error");
      if (!firstError) firstError = startTime;
    } else {
      startTimeError.textContent = "";
      startTime.classList.remove("has-error");
    }

    const roundsValue = Number(rounds.value);
    if (!Number.isInteger(roundsValue) || roundsValue < 1 || roundsValue > 5) {
      roundsError.textContent = "请输入 1～5 的整数轮次。";
      rounds.classList.add("has-error");
      if (!firstError) firstError = rounds;
    } else {
      roundsError.textContent = "";
      rounds.classList.remove("has-error");
    }

    const firstBidError = validateBidRule();
    if (!firstError && firstBidError) firstError = firstBidError;

    if (firstError) {
      firstError.focus();
      firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    return true;
  }

  function openModal() {
    returnFocus = document.activeElement;
    savedBidRule = cloneBidRule(bidRule);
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
    if (!force) {
      bidRule = cloneBidRule(savedBidRule);
      loadBidRule();
    }
    modal.hidden = true;
    document.body.style.overflow = "";
    setPopover(false);
    setBidScopePopover(false);
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  }

  function trapDialogFocus(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      setPopover(false);
      setBidScopePopover(false);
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

  bidScopeTrigger.addEventListener("click", () => {
    setBidScopePopover(bidScopeOptions.hidden);
  });

  document.addEventListener("click", (event) => {
    if (!options.hidden && !options.contains(event.target) && !trigger.contains(event.target)) {
      setPopover(false);
    }
    if (
      !bidScopeOptions.hidden &&
      !bidScopeOptions.contains(event.target) &&
      !bidScopeTrigger.contains(event.target)
    ) {
      setBidScopePopover(false);
    }
  });

  typeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      isDirty = true;
      updateRecycleSummary();
    });
  });

  bidTypeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      isDirty = true;
      bidScopeError.textContent = "";
      xianyuGroupError.textContent = "";
      baselineError.textContent = "";
      bidScopeTrigger.classList.remove("has-error");
      bidScopeTrigger.removeAttribute("aria-invalid");
      updateRuleFromEditor();
      syncBidFormula();
      updateBidScopeSummary();
    });
  });

  modeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      isDirty = true;
      syncModeCardState();
      syncListingMode();
    });
  });

  ruleEnabled.addEventListener("change", () => {
    isDirty = true;
    updateRuleFromEditor();
  });

  bidRuleName.addEventListener("input", () => {
    isDirty = true;
    bidRuleNameError.textContent = "";
    bidRuleName.classList.remove("has-error");
    bidRuleName.removeAttribute("aria-invalid");
    updateRuleFromEditor();
  });

  [historyDays, xianyuDays, minSamples].forEach((input) => {
    input.addEventListener("input", () => {
      isDirty = true;
      clearBidNumberError(input);
      xianyuGroupError.textContent = "";
      baselineError.textContent = "";
      updateRuleFromEditor({ updateFormula: true });
    });
  });

  ageInput.addEventListener("input", () => {
    isDirty = true;
    ageError.textContent = "";
    ageInput.closest(".input-suffix").classList.remove("has-error");
  });

  startTime.addEventListener("input", () => {
    isDirty = true;
    startTimeError.textContent = "";
    startTime.classList.remove("has-error");
  });

  rounds.addEventListener("input", () => {
    isDirty = true;
    roundsError.textContent = "";
    rounds.classList.remove("has-error");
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
    if (
      event.target !== ageInput &&
      event.target !== minCost &&
      event.target !== maxCost &&
      event.target !== startTime &&
      event.target !== rounds &&
      event.target !== bidRuleName &&
      event.target !== historyDays &&
      event.target !== xianyuDays &&
      event.target !== minSamples
    ) {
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
      captureBidRule();
      saveButton.disabled = false;
      saveButton.textContent = "保存";
      saveNote.textContent = "配置保存后全局生效，并记录完整操作日志";
      savedBidRule = cloneBidRule(bidRule);
      isDirty = false;
      closeModal(true);
      showToast(
        bidRule.enabled
          ? "配置已保存，提前开标规则已启用"
          : "配置已保存，提前开标规则已停用"
      );
    }, 650);
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    trapDialogFocus(event);
  });

  updateRecycleSummary();
  syncModeCardState();
  syncListingMode();
  loadBidRule();
})();
