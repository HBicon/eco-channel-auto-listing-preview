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

  const bidRuleList = document.getElementById("bid-rule-list");
  const bidRuleCount = document.getElementById("bid-rule-count");
  const bidRuleEmpty = document.getElementById("bid-rule-empty");
  const bidRuleListError = document.getElementById("bid-rule-list-error");
  const addBidRule = document.getElementById("add-bid-rule");
  const ruleEditor = document.getElementById("rule-editor");
  const ruleEditorTitle = document.getElementById("rule-editor-title");
  const ruleEditorOrder = document.getElementById("rule-editor-order");
  const deleteBidRule = document.getElementById("delete-bid-rule");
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

  let toastTimer = 0;
  let returnFocus = null;
  let isDirty = false;
  let nextBidRuleNumber = 2;
  let savedBidRules = [];
  let savedActiveBidRuleId = null;
  let bidRules = [
    {
      id: "bid-rule-eco-channel",
      name: "生态渠道价格对比提前开标",
      enabled: true,
      recycleTypes: ["ECO_CHANNEL"],
      historicalDays: "7",
      xianyuDays: "7",
      minSamples: "3"
    }
  ];
  let activeBidRuleId = bidRules[0].id;

  function cloneBidRules(rules) {
    return rules.map((rule) => ({ ...rule, recycleTypes: [...rule.recycleTypes] }));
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

  function activeBidRule() {
    return bidRules.find((rule) => rule.id === activeBidRuleId) || null;
  }

  function typeName(value) {
    const input = bidTypeInputs.find((item) => item.value === value);
    return input?.closest("label").querySelector("span").textContent || value;
  }

  function readPositiveIntegerValue(value) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : null;
  }

  function ruleIsComplete(rule) {
    return Boolean(
      rule.name.trim() &&
      rule.recycleTypes.length &&
      readPositiveIntegerValue(rule.historicalDays) !== null &&
      readPositiveIntegerValue(rule.xianyuDays) !== null &&
      readPositiveIntegerValue(rule.minSamples) !== null
    );
  }

  function ruleStatus(rule) {
    if (!ruleIsComplete(rule)) {
      return { label: "待完善", className: "is-incomplete" };
    }
    return rule.enabled
      ? { label: "已启用", className: "is-enabled" }
      : { label: "已停用", className: "is-disabled" };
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

  function syncBidFormula() {
    const configuredHistoryDays = readPositiveIntegerValue(historyDays.value);
    const configuredXianyuDays = readPositiveIntegerValue(xianyuDays.value);
    const configuredMinSamples = readPositiveIntegerValue(minSamples.value);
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
  }

  function syncRuleEnabledText() {
    ruleEnabledText.textContent = ruleEnabled.checked ? "已启用" : "已停用";
  }

  function captureActiveBidRule() {
    const rule = activeBidRule();
    if (!rule) return;
    rule.name = bidRuleName.value;
    rule.enabled = ruleEnabled.checked;
    rule.recycleTypes = selectedBidTypes();
    rule.historicalDays = historyDays.value;
    rule.xianyuDays = xianyuDays.value;
    rule.minSamples = minSamples.value;
  }

  function buildRuleSummary(rule) {
    const typeSummary = rule.recycleTypes.length
      ? rule.recycleTypes.map(typeName).join("、")
      : "未选择适用类型";
    const history = readPositiveIntegerValue(rule.historicalDays) ?? "—";
    const xianyu = readPositiveIntegerValue(rule.xianyuDays) ?? "—";
    const samples = readPositiveIntegerValue(rule.minSamples) ?? "—";
    return `${typeSummary} · 历史近 ${history} 天 · 闲鱼近 ${xianyu} 天且 ≥${samples} 单`;
  }

  function renderBidRuleList() {
    bidRuleList.replaceChildren();
    bidRuleEmpty.hidden = bidRules.length > 0;
    ruleEditor.hidden = bidRules.length === 0;
    const effectiveCount = bidRules.filter((rule) => rule.enabled && ruleIsComplete(rule)).length;
    bidRuleCount.textContent = `共 ${bidRules.length} 条 · 生效 ${effectiveCount} 条`;
    const activeIndex = bidRules.findIndex((rule) => rule.id === activeBidRuleId);
    ruleEditorOrder.textContent = activeIndex >= 0
      ? `第 ${activeIndex + 1} 条执行 · 编辑当前规则`
      : "编辑当前规则";

    bidRules.forEach((rule, index) => {
      const status = ruleStatus(rule);
      const item = document.createElement("div");
      item.className = "bid-rule-item";
      item.classList.toggle("is-active", rule.id === activeBidRuleId);

      const select = document.createElement("button");
      select.type = "button";
      select.className = "bid-rule-select";
      select.setAttribute("aria-current", rule.id === activeBidRuleId ? "true" : "false");
      select.setAttribute("aria-label", `编辑规则 ${rule.name || `规则 ${index + 1}`}`);

      const order = document.createElement("span");
      order.className = "bid-rule-order";
      order.textContent = String(index + 1).padStart(2, "0");

      const copy = document.createElement("span");
      copy.className = "bid-rule-copy";
      const name = document.createElement("strong");
      name.textContent = rule.name.trim() || `未命名规则 ${index + 1}`;
      const meta = document.createElement("small");
      meta.textContent = buildRuleSummary(rule);
      copy.append(name, meta);
      select.append(order, copy);

      const badge = document.createElement("span");
      badge.className = `bid-rule-status ${status.className}`;
      badge.textContent = status.label;

      const orderActions = document.createElement("span");
      orderActions.className = "bid-rule-order-actions";
      const moveUp = document.createElement("button");
      moveUp.type = "button";
      moveUp.className = "bid-rule-move";
      moveUp.textContent = "↑";
      moveUp.disabled = index === 0;
      moveUp.dataset.ruleId = rule.id;
      moveUp.dataset.direction = "up";
      moveUp.setAttribute("aria-label", `上移规则 ${rule.name || index + 1}`);
      moveUp.title = "上移，提高执行优先级";
      const moveDown = document.createElement("button");
      moveDown.type = "button";
      moveDown.className = "bid-rule-move";
      moveDown.textContent = "↓";
      moveDown.disabled = index === bidRules.length - 1;
      moveDown.dataset.ruleId = rule.id;
      moveDown.dataset.direction = "down";
      moveDown.setAttribute("aria-label", `下移规则 ${rule.name || index + 1}`);
      moveDown.title = "下移，降低执行优先级";
      moveUp.addEventListener("click", () => moveBidRule(rule.id, -1));
      moveDown.addEventListener("click", () => moveBidRule(rule.id, 1));
      orderActions.append(moveUp, moveDown);

      const side = document.createElement("span");
      side.className = "bid-rule-side";
      side.append(badge, orderActions);

      const edit = document.createElement("span");
      edit.className = "bid-rule-edit";
      edit.textContent = rule.id === activeBidRuleId ? "正在编辑" : "编辑";

      select.addEventListener("click", () => selectBidRule(rule.id));
      item.append(select, side, edit);
      bidRuleList.append(item);
    });
  }

  function moveBidRule(id, direction) {
    captureActiveBidRule();
    const index = bidRules.findIndex((rule) => rule.id === id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= bidRules.length) return;
    [bidRules[index], bidRules[targetIndex]] = [bidRules[targetIndex], bidRules[index]];
    isDirty = true;
    bidRuleListError.textContent = "";
    renderBidRuleList();
    window.requestAnimationFrame(() => {
      const selector = direction < 0
        ? `[data-rule-id="${id}"][data-direction="up"]`
        : `[data-rule-id="${id}"][data-direction="down"]`;
      const targetButton = bidRuleList.querySelector(selector);
      (targetButton && !targetButton.disabled
        ? targetButton
        : bidRuleList.querySelector(".bid-rule-item.is-active .bid-rule-select"))?.focus();
    });
    showToast(`规则已调整为第 ${targetIndex + 1} 条执行`);
  }

  function clearBidRuleErrors() {
    bidRuleNameError.textContent = "";
    bidRuleName.classList.remove("has-error");
    bidRuleName.removeAttribute("aria-invalid");
    bidScopeError.textContent = "";
    bidScopeTrigger.classList.remove("has-error");
    bidScopeTrigger.removeAttribute("aria-invalid");
    [historyDays, xianyuDays, minSamples].forEach(clearBidNumberError);
  }

  function loadBidRule(rule) {
    if (!rule) {
      activeBidRuleId = null;
      ruleEditor.hidden = true;
      return;
    }
    activeBidRuleId = rule.id;
    ruleEditor.hidden = false;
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
    renderBidRuleList();
  }

  function selectBidRule(id) {
    if (id === activeBidRuleId) return;
    captureActiveBidRule();
    const rule = bidRules.find((item) => item.id === id);
    loadBidRule(rule);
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
    captureActiveBidRule();
    const rule = activeBidRule();
    if (rule) {
      ruleEditorTitle.textContent = rule.name.trim() || "未命名规则";
    }
    if (updateFormula) syncBidFormula();
    syncRuleEnabledText();
    renderBidRuleList();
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

  function validatePositiveInteger(input, errorElement, label) {
    if (readPositiveIntegerValue(input.value) === null) {
      errorElement.textContent = `${label}请输入大于 0 的整数。`;
      input.closest(".input-suffix").classList.add("has-error");
      input.setAttribute("aria-invalid", "true");
      return input;
    }
    errorElement.textContent = "";
    input.closest(".input-suffix").classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    return null;
  }

  function showRuleError(rule, errorTarget, messageSetter) {
    loadBidRule(rule);
    messageSetter();
    return errorTarget;
  }

  function validateBidRules() {
    captureActiveBidRule();
    bidRuleListError.textContent = "";

    for (const rule of bidRules) {
      if (!rule.name.trim()) {
        bidRuleListError.textContent = `第 ${bidRules.indexOf(rule) + 1} 条规则缺少规则名称。`;
        return showRuleError(rule, bidRuleName, () => {
          bidRuleNameError.textContent = "请输入规则名称。";
          bidRuleName.classList.add("has-error");
          bidRuleName.setAttribute("aria-invalid", "true");
        });
      }

      if (rule.recycleTypes.length === 0) {
        bidRuleListError.textContent = `第 ${bidRules.indexOf(rule) + 1} 条规则缺少适用回收类型。`;
        return showRuleError(rule, bidScopeTrigger, () => {
          bidScopeError.textContent = "请至少选择一种适用回收类型。";
          bidScopeTrigger.classList.add("has-error");
          bidScopeTrigger.setAttribute("aria-invalid", "true");
        });
      }

      const fieldErrors = [
        [rule.historicalDays, historyDays, historyDaysError, "历史报价统计天数"],
        [rule.xianyuDays, xianyuDays, xianyuDaysError, "闲鱼报价统计天数"],
        [rule.minSamples, minSamples, minSamplesError, "最少有效样本数"]
      ];
      for (const [value, input, errorElement, label] of fieldErrors) {
        if (readPositiveIntegerValue(value) === null) {
          bidRuleListError.textContent = `第 ${bidRules.indexOf(rule) + 1} 条规则的价格参数不完整。`;
          return showRuleError(rule, input, () => {
            errorElement.textContent = `${label}请输入大于 0 的整数。`;
            input.closest(".input-suffix").classList.add("has-error");
            input.setAttribute("aria-invalid", "true");
          });
        }
      }
    }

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

    const firstBidError = validateBidRules();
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
    savedBidRules = cloneBidRules(bidRules);
    savedActiveBidRuleId = activeBidRuleId;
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
      bidRules = cloneBidRules(savedBidRules);
      activeBidRuleId = savedActiveBidRuleId;
      loadBidRule(activeBidRule());
      renderBidRuleList();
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

  addBidRule.addEventListener("click", () => {
    captureActiveBidRule();
    const id = `bid-rule-${Date.now()}-${nextBidRuleNumber}`;
    const rule = {
      id,
      name: `提前开标规则 ${nextBidRuleNumber}`,
      enabled: false,
      recycleTypes: [],
      historicalDays: "7",
      xianyuDays: "7",
      minSamples: "3"
    };
    nextBidRuleNumber += 1;
    bidRules.push(rule);
    loadBidRule(rule);
    isDirty = true;
    bidRuleListError.textContent = "";
    window.requestAnimationFrame(() => {
      bidRuleName.focus();
      ruleEditor.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  deleteBidRule.addEventListener("click", () => {
    const rule = activeBidRule();
    if (!rule) return;
    const confirmed = window.confirm(`确定删除规则“${rule.name || "未命名规则"}”吗？`);
    if (!confirmed) return;
    const index = bidRules.findIndex((item) => item.id === rule.id);
    bidRules.splice(index, 1);
    activeBidRuleId = bidRules[Math.max(0, index - 1)]?.id || null;
    loadBidRule(activeBidRule());
    renderBidRuleList();
    isDirty = true;
    showToast("规则已从当前配置中删除，保存后生效");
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
      bidScopeTrigger.classList.remove("has-error");
      bidScopeTrigger.removeAttribute("aria-invalid");
      updateRuleFromEditor();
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
      captureActiveBidRule();
      const effectiveRules = bidRules.filter((rule) => rule.enabled && ruleIsComplete(rule));
      saveButton.disabled = false;
      saveButton.textContent = "保存";
      saveNote.textContent = "配置保存后全局生效，并记录完整操作日志";
      savedBidRules = cloneBidRules(bidRules);
      savedActiveBidRuleId = activeBidRuleId;
      isDirty = false;
      closeModal(true);
      showToast(`配置已保存，${effectiveRules.length} 条提前开标规则生效`);
    }, 650);
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    trapDialogFocus(event);
  });

  updateRecycleSummary();
  syncModeCardState();
  syncListingMode();
  renderBidRuleList();
  loadBidRule(activeBidRule());
})();
