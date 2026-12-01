"use strict";

const MIN_BET = 5;
const MAX_BET = 15000;
const BET_INCREMENT = 5;
const BET_RANGES = [
  { min: MIN_BET, max: 995, start: 0, end: 0.4 },
  { min: 1000, max: 2495, start: 0.4, end: 0.8 },
  { min: 2500, max: MAX_BET, start: 0.8, end: 1 },
];
const DENOMINATIONS = [
  { cents: 500000, label: "$5,000", color: "grey" },
  { cents: 100000, label: "$1,000", color: "orange" },
  { cents: 50000, label: "$500", color: "purple" },
  { cents: 10000, label: "$100", color: "black" },
  { cents: 2500, label: "$25", color: "green" },
  { cents: 500, label: "$5", color: "red" },
  { cents: 100, label: "$1", color: "white" },
  { cents: 25, label: "25¢", color: "quarter" },
];

const SMALL_BET_MAX = 2500;

function randomBet(random = Math.random, maxBet = Infinity, minBet = MIN_BET) {
  if (maxBet !== Infinity) {
    const choices = (maxBet - minBet) / BET_INCREMENT + 1;
    return minBet + Math.floor(random() * choices) * BET_INCREMENT;
  }
  const value = random();
  const { min, max, start, end } = BET_RANGES.find((range) => value < range.end);
  const position = (value - start) / (end - start);
  const choices = (max - min) / BET_INCREMENT + 1;
  return min + Math.floor(position * choices) * BET_INCREMENT;
}

function parseBetRange(minText, maxText) {
  const parse = (text) => (/^\$?\d+$/.test(text.trim()) ? Number(text.trim().replace("$", "")) : null);
  const low = parse(minText);
  const high = parse(maxText);
  if (low === null || high === null) return null;
  const min = Math.max(MIN_BET, Math.ceil(low / BET_INCREMENT) * BET_INCREMENT);
  const max = Math.floor(Math.min(high, MAX_BET) / BET_INCREMENT) * BET_INCREMENT;
  return min <= max ? { min, max } : null;
}

function parseMoney(value) {
  const match = value.trim().match(/^\$?(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return null;

  const dollars = Number(match[1]);
  const cents = Number((match[2] || "").padEnd(2, "0"));
  const total = dollars * 100 + cents;
  return Number.isSafeInteger(total) ? total : null;
}

function calculateAmounts(bet) {
  const commission = bet * 5;
  return { commission, payout: bet * 100 - commission };
}

function chipBreakdown(cents) {
  return DENOMINATIONS.map((denomination) => {
    const count = Math.floor(cents / denomination.cents);
    cents %= denomination.cents;
    return count;
  });
}

function randomBetChipBreakdown(cents, random = Math.random) {
  const counts = chipBreakdown(cents);
  const lastBetChip = DENOMINATIONS.findIndex((denomination) => denomination.cents === BET_INCREMENT * 100);
  for (let i = 0; i < lastBetChip; i++) {
    if (counts[i] > 0 && random() < 0.5) {
      counts[i]--;
      counts[i + 1] += DENOMINATIONS[i].cents / DENOMINATIONS[i + 1].cents;
    }
  }
  return counts;
}

function chipTotal(values) {
  let total = 0;
  for (let i = 0; i < DENOMINATIONS.length; i++) {
    if (!/^\d+$/.test(values[i])) return null;
    const count = Number(values[i]);
    if (!Number.isSafeInteger(count)) return null;
    total += count * DENOMINATIONS[i].cents;
    if (!Number.isSafeInteger(total)) return null;
  }
  return total;
}

function randomPlayerChips(betCents, random = Math.random) {
  const counts = DENOMINATIONS.map((denomination) =>
    denomination.cents <= betCents ? Math.floor(random() * 3) : 0
  );
  if (counts.every((count) => count === 0)) counts[counts.length - 1] = 1;
  return counts;
}

function netChipPayout(payoutCounts, borrowedBetCounts, borrowedExtraCounts) {
  const payout = chipTotal(payoutCounts);
  const borrowedBet = chipTotal(borrowedBetCounts);
  const borrowedExtra = chipTotal(borrowedExtraCounts);
  return payout === null || borrowedBet === null || borrowedExtra === null
    ? null : payout - borrowedBet - borrowedExtra;
}

function recordResult(stats, correct) {
  if (correct) stats.correct++;
  else stats.incorrect++;
}

function formatStats(stats) {
  const total = stats.correct + stats.incorrect;
  const accuracy = total ? `${Math.round(stats.correct * 100 / total)}%` : "—";
  return `${stats.correct} correct · ${stats.incorrect} incorrect · ${accuracy} accuracy`;
}

function recordTime(timing, elapsed, includeInAverage = true) {
  if (elapsed === null) return;
  timing.last = elapsed;
  if (includeInAverage) {
    timing.total += elapsed;
    timing.count++;
  }
}

function formatElapsed(elapsed) {
  return elapsed === null ? "—" : `${(elapsed / 1000).toFixed(1)}s`;
}

function formatTimeStats(timing) {
  const average = timing.count ? timing.total / timing.count : null;
  return `Last: ${formatElapsed(timing.last)} · Average: ${formatElapsed(average)}`;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SMALL_BET_MAX, parseBetRange, randomBet, parseMoney, calculateAmounts, chipBreakdown, randomBetChipBreakdown, chipTotal, randomPlayerChips, netChipPayout, DENOMINATIONS, recordResult, formatStats, recordTime, formatTimeStats, formatElapsed };
}

if (typeof document !== "undefined") {
  const form = document.getElementById("answer-form");
  const betPanel = document.querySelector(".bet-panel");
  const betAmount = document.getElementById("bet-amount");
  const betLabel = document.getElementById("bet-label");
  const betChips = document.getElementById("bet-chips");
  const borrowingOption = document.getElementById("borrowing-option");
  const borrowingAllowed = document.getElementById("borrowing-allowed");
  const borrowedArea = document.getElementById("borrowed-area");
  const chipAnswer = document.getElementById("chip-answer");
  const borrowedChips = document.getElementById("borrowed-chips");
  const borrowedEmpty = document.getElementById("borrowed-empty");
  const playerPool = document.getElementById("player-pool");
  const playerChips = document.getElementById("player-chips");
  const payoutCounts = document.getElementById("payout-counts");
  const payoutEmpty = document.getElementById("payout-empty");
  const betQuestion = document.getElementById("bet-question");
  const chipTray = document.getElementById("chip-tray");
  const chipPayout = document.getElementById("chip-payout");
  const chipPayoutHint = document.getElementById("chip-payout-hint");
  const modeInputs = document.querySelectorAll('input[name="mode"], input[name="task"], input[name="range"]');
  const amountInputs = document.getElementById("amount-inputs");
  const numberPayout = document.getElementById("number-payout");
  const chipFeedback = document.getElementById("chip-feedback");
  const commissionInput = document.getElementById("commission");
  const customRange = document.getElementById("custom-range");
  const customMin = document.getElementById("custom-min");
  const customMax = document.getElementById("custom-max");
  const customError = document.getElementById("custom-error");
  const commissionField = commissionInput.closest(".field");
  const payoutInput = document.getElementById("payout");
  const commissionFeedback = document.getElementById("commission-feedback");
  const payoutFeedback = document.getElementById("payout-feedback");
  const commissionTime = document.getElementById("commission-time");
  const payoutTime = document.getElementById("payout-time");
  const chipTime = document.getElementById("chip-time");
  const status = document.getElementById("status");
  const commissionStats = document.getElementById("commission-stats");
  const payoutStats = document.getElementById("payout-stats");
  const submitCommission = document.getElementById("submit-commission");
  const checkButton = document.getElementById("check-button");
  const nextButton = document.getElementById("next-button");
  let bet;
  const emptyStats = () => ({ commission: { correct: 0, incorrect: 0 }, payout: { correct: 0, incorrect: 0 } });
  const stats = {};
  for (const design of ["numbers", "chips"]) {
    for (const task of ["", "-payout"]) {
      for (const borrowing of design === "chips" ? ["", "-borrow"] : [""]) {
        for (const range of ["", "-2500", "-custom"]) stats[`${design}${task}${borrowing}${range}`] = emptyStats();
      }
    }
  }
  const timingStats = Object.fromEntries(Object.keys(stats).map((name) => [name, {
    commission: { last: null, total: 0, count: 0 },
    payout: { last: null, total: 0, count: 0 },
  }]));
  let complete = false;
  let scored = false;
  let mode;
  let roundStart = null;
  let includeInAverage = false;
  let answerTimes = { commission: null, payout: null };
  let activeRange = parseBetRange(customMin.value, customMax.value);
  let betChipCounts = [];
  let borrowedBetCounts = [];
  let playerChipCounts = [];
  let borrowedChipCounts = [];
  const payoutOnly = () => mode.includes("-payout");
  const usesChips = () => mode.startsWith("chips");
  const usesBorrowing = () => mode.includes("-borrow");
  const selected = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const currentMode = () => selected("mode") + (selected("task") === "payout" ? "-payout" : "")
    + (selected("mode") === "chips" && borrowingAllowed.checked ? "-borrow" : "")
    + ({ small: "-2500", custom: "-custom" }[selected("range")] || "");

  function displayStats() {
    commissionStats.hidden = payoutOnly();
    commissionStats.querySelector(".accuracy").textContent = formatStats(stats[mode].commission);
    payoutStats.querySelector(".accuracy").textContent = formatStats(stats[mode].payout);
    commissionStats.querySelector(".timing").textContent = formatTimeStats(timingStats[mode].commission);
    payoutStats.querySelector(".timing").textContent = formatTimeStats(timingStats[mode].payout);
  }

  function noteAnswerTime(answer, hasValue = true) {
    if (roundStart === null || scored) return;
    answerTimes[answer] = hasValue ? performance.now() - roundStart : null;
  }

  function makeChip(denomination) {
    const chip = document.createElement("span");
    chip.className = `chip chip-${denomination.color}`;
    chip.textContent = denomination.label;
    chip.setAttribute("aria-hidden", "true");
    return chip;
  }

  const chipAddButtons = [];
  const chipRemoveButtons = [];
  const guessEntries = [];
  const countInputs = DENOMINATIONS.map((denomination) => {
    const description = document.createElement("span");
    description.className = "chip-description";
    description.textContent = denomination.color === "quarter"
      ? "25¢ quarter"
      : `${denomination.label} ${denomination.color}`;
    const inputId = `chip-count-${denomination.color}`;
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "chip-add";
    addButton.setAttribute("aria-label", `Add one ${description.textContent}`);
    addButton.append(makeChip(denomination));
    const trayChoice = document.createElement("div");
    trayChoice.className = "chip-choice";
    trayChoice.append(addButton);

    const guessEntry = document.createElement("div");
    guessEntry.className = "payout-chip-choice";
    guessEntry.hidden = true;
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "chip-remove";
    removeButton.setAttribute("aria-label", `Remove one ${description.textContent}`);
    removeButton.append(makeChip(denomination));
    guessEntry.append(removeButton);
    const input = document.createElement("input");
    input.id = inputId;
    input.type = "number";
    input.inputMode = "numeric";
    input.min = "0";
    input.step = "1";
    input.value = "0";
    input.defaultValue = "0";
    input.setAttribute("aria-label", `Number of ${description.textContent}`);
    input.setAttribute("aria-describedby", "chip-payout-hint chip-feedback chip-time");
    guessEntry.append(input);
    input.addEventListener("input", () => {
      noteAnswerTime("payout");
      guessEntry.hidden = input.value === "0";
      payoutEmpty.hidden = !countInputs.every((countInput) => countInput.value === "0");
      input.removeAttribute("aria-invalid");
      chipFeedback.textContent = "";
      chipFeedback.classList.remove("correct");
    });
    removeButton.addEventListener("click", () => {
      const current = Number(input.value);
      if (!Number.isSafeInteger(current) || current <= 0) return;
      input.value = String(current - 1);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    addButton.addEventListener("click", () => {
      const current = input.value === "" ? 0 : Number(input.value);
      if (!Number.isSafeInteger(current) || current < 0 || current === Number.MAX_SAFE_INTEGER) return;
      input.value = String(current + 1);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    chipAddButtons.push(addButton);
    chipRemoveButtons.push(removeButton);
    guessEntries.push(guessEntry);
    chipTray.append(trayChoice);
    payoutCounts.append(guessEntry);
    return input;
  });

  function makeBorrowChip(borrowedCounts, index, source, returning) {
    const denomination = DENOMINATIONS[index];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "borrow-chip";
    button.dataset.source = source;
    button.dataset.index = index;
    button.setAttribute("aria-label", returning
      ? `Return one ${denomination.label} ${denomination.color} to ${source}`
      : `Borrow one ${denomination.label} ${denomination.color} from ${source}`);
    button.disabled = complete;
    button.append(makeChip(denomination));
    button.addEventListener("click", () => {
      borrowedCounts[index] += returning ? -1 : 1;
      noteAnswerTime("payout");
      chipFeedback.textContent = "";
      chipFeedback.classList.remove("correct");
      displayBorrowableChips();
      const target = returning ? (source === "bet" ? betChips : playerChips) : borrowedChips;
      const focusTarget = target.querySelector(`button[data-source="${source}"][data-index="${index}"]`);
      if (focusTarget) focusTarget.focus();
    });
    return button;
  }

  function displayBetChips() {
    betChips.replaceChildren();
    betChipCounts.forEach((originalCount, index) => {
      const count = originalCount - borrowedBetCounts[index];
      if (!count) return;
      const denomination = DENOMINATIONS[index];
      const group = document.createElement("div");
      group.className = `bet-chip-group bet-chip-group-${denomination.color}`;
      const description = denomination.color === "quarter"
        ? "quarter"
        : `${denomination.color} ${denomination.label} chip`;
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", `${count} ${description}${count === 1 ? "" : "s"}`);
      for (let i = 0; i < count; i++) {
        group.append(usesBorrowing() ? makeBorrowChip(borrowedBetCounts, index, "bet", false) : makeChip(denomination));
      }
      betChips.prepend(group);
    });
    if (!betChips.childElementCount) {
      const empty = document.createElement("span");
      empty.className = "pool-empty";
      empty.textContent = "All bet chips borrowed.";
      betChips.append(empty);
    }
  }

  function displayPlayerChips() {
    playerChips.replaceChildren();
    playerChipCounts.forEach((available, index) => {
      for (let i = borrowedChipCounts[index]; i < available; i++) {
        playerChips.append(makeBorrowChip(borrowedChipCounts, index, "player", false));
      }
    });
    if (!playerChips.childElementCount) {
      const empty = document.createElement("span");
      empty.className = "pool-empty";
      empty.textContent = "All extra chips borrowed.";
      playerChips.append(empty);
    }
  }

  function displayBorrowedChips() {
    borrowedChips.replaceChildren();
    for (const [source, counts] of [["bet", borrowedBetCounts], ["player", borrowedChipCounts]]) {
      counts.forEach((count, index) => {
        for (let i = 0; i < count; i++) {
          const entry = document.createElement("div");
          entry.className = "borrowed-chip-entry";
          entry.append(makeBorrowChip(counts, index, source, true));
          const label = document.createElement("span");
          label.textContent = source === "bet" ? "Bet" : "Extra";
          entry.append(label);
          borrowedChips.append(entry);
        }
      });
    }
    borrowedEmpty.hidden = borrowedChips.childElementCount > 0;
  }

  function displayBorrowableChips() {
    displayBetChips();
    displayPlayerChips();
    displayBorrowedChips();
  }

  function clearFeedback(input, feedback) {
    input.removeAttribute("aria-invalid");
    feedback.textContent = "";
    feedback.classList.remove("correct");
  }

  function startRound(countTowardsAverage = false) {
    roundStart = null;
    includeInAverage = countTowardsAverage;
    answerTimes = { commission: null, payout: null };
    if (mode.endsWith("-2500")) bet = randomBet(Math.random, SMALL_BET_MAX);
    else if (mode.endsWith("-custom")) bet = randomBet(Math.random, activeRange.max, activeRange.min);
    else bet = randomBet();
    complete = false;
    scored = false;
    displayStats();
    betAmount.textContent = `$${bet.toLocaleString("en-US")}`;
    if (usesChips()) {
      betChipCounts = randomBetChipBreakdown(bet * 100);
      borrowedBetCounts = DENOMINATIONS.map(() => 0);
      playerChipCounts = usesBorrowing() ? randomPlayerChips(bet * 100) : DENOMINATIONS.map(() => 0);
      borrowedChipCounts = DENOMINATIONS.map(() => 0);
      displayBorrowableChips();
    }
    form.reset();
    clearFeedback(commissionInput, commissionFeedback);
    clearFeedback(payoutInput, payoutFeedback);
    [commissionTime, payoutTime, chipTime].forEach((element) => {
      element.textContent = "";
      element.hidden = true;
    });
    chipFeedback.textContent = "";
    chipFeedback.classList.remove("correct");
    countInputs.forEach((input) => {
      input.disabled = false;
      input.removeAttribute("aria-invalid");
    });
    chipAddButtons.forEach((button) => { button.disabled = false; });
    chipRemoveButtons.forEach((button) => { button.disabled = false; });
    commissionInput.disabled = false;
    submitCommission.disabled = false;
    submitCommission.textContent = "Submit";
    payoutInput.disabled = false;
    const chipMode = usesChips();
    betPanel.classList.toggle("chip-mode", chipMode);
    betAmount.hidden = chipMode;
    betLabel.textContent = usesBorrowing() ? "BET CHIPS REMAINING" : "BET AMOUNT";
    betChips.hidden = !chipMode;
    borrowingOption.hidden = !chipMode;
    borrowedArea.hidden = !usesBorrowing();
    playerPool.hidden = !usesBorrowing();
    chipAnswer.hidden = !chipMode;
    chipPayoutHint.textContent = usesBorrowing()
      ? "Tap a chip below to add one, or tap a chip in your guess to remove one. You can edit the counts above. The remaining bet plus chips given, minus extra player chips borrowed, must equal 195% of the original bet."
      : "Tap a chip below to add one, or tap a chip in your guess to remove one. You can edit the counts above. The chips given must equal 95% of the bet.";
    payoutEmpty.hidden = false;
    betQuestion.hidden = chipMode;
    amountInputs.hidden = chipMode && payoutOnly();
    commissionField.hidden = payoutOnly();
    numberPayout.hidden = chipMode;
    chipPayout.hidden = !chipMode;
    countInputs.forEach((input, index) => {
      input.value = "0";
      guessEntries[index].hidden = true;
    });
    checkButton.hidden = false;
    nextButton.hidden = true;
    status.textContent = payoutOnly()
      ? (chipMode ? "Select your payout chips." : "Enter the payout to check your answer.")
      : (chipMode ? "Enter the commission and select your payout chips." : "Enter both amounts to check your answer.");
    roundStart = performance.now();
  }

  function checkChips(expected) {
    const total = netChipPayout(countInputs.map((input) => input.value), borrowedBetCounts.map(String), borrowedChipCounts.map(String));
    const correct = total === expected;
    countInputs.forEach((input) => {
      const value = input.value;
      const valid = /^\d+$/.test(value) && Number.isSafeInteger(Number(value));
      input.setAttribute("aria-invalid", String(!valid));
    });
    chipFeedback.classList.toggle("correct", correct);
    chipFeedback.textContent = total === null
      ? "Enter a nonnegative whole number for each denomination."
      : correct ? "That's correct." : "Not quite. Try again.";
    return correct;
  }

  function checkField(input, feedback, expected) {
    const amount = parseMoney(input.value);
    const correct = amount === expected;
    input.setAttribute("aria-invalid", String(!correct));
    feedback.classList.toggle("correct", correct);
    feedback.textContent = amount === null
      ? "Enter a dollar amount with up to two decimal places."
      : correct ? "That's correct." : "Not quite. Try again.";
    return correct;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (complete) return;

    const amounts = calculateAmounts(bet);
    const commissionCorrect = payoutOnly()
      || checkField(commissionInput, commissionFeedback, amounts.commission);
    const payoutCorrect = usesChips()
      ? checkChips(amounts.payout)
      : checkField(payoutInput, payoutFeedback, amounts.payout);

    if (!scored) {
      if (!payoutOnly()) recordResult(stats[mode].commission, commissionCorrect);
      recordResult(stats[mode].payout, payoutCorrect);
      if (!payoutOnly()) recordTime(timingStats[mode].commission, answerTimes.commission, includeInAverage);
      recordTime(timingStats[mode].payout, answerTimes.payout, includeInAverage);
      if (!payoutOnly()) {
        commissionTime.textContent = `Time: ${formatElapsed(answerTimes.commission)}`;
        commissionTime.hidden = false;
      }
      const payoutTimeElement = usesChips() ? chipTime : payoutTime;
      payoutTimeElement.textContent = `Time: ${formatElapsed(answerTimes.payout)}`;
      payoutTimeElement.hidden = false;
      scored = true;
      displayStats();
    }

    if (commissionCorrect && payoutCorrect) {
      complete = true;
      status.textContent = "Nicely done! You're ready for the next bet.";
      commissionInput.disabled = true;
      submitCommission.disabled = true;
      payoutInput.disabled = true;
      countInputs.forEach((input) => { input.disabled = true; });
      chipAddButtons.forEach((button) => { button.disabled = true; });
      chipRemoveButtons.forEach((button) => { button.disabled = true; });
      if (usesChips()) {
        displayBorrowableChips();
      }
      checkButton.hidden = true;
      nextButton.hidden = false;
      nextButton.focus();
    } else {
      commissionInput.disabled = false;
      submitCommission.disabled = false;
      submitCommission.textContent = "Submit";
      status.textContent = payoutOnly()
        ? "Check your payout and give it another try."
        : "Check each amount and give it another try.";
    }
  });

  function changeMode(event) {
    const custom = selected("range") === "custom";
    customRange.hidden = !custom;
    if (custom) {
      const range = parseBetRange(customMin.value, customMax.value);
      customError.hidden = range !== null;
      customMin.setAttribute("aria-invalid", String(range === null));
      customMax.setAttribute("aria-invalid", String(range === null));
      if (!range) {
        if (event.target === customMin || event.target === customMax) return;
      } else {
        activeRange = range;
        customMin.value = range.min;
        customMax.value = range.max;
      }
    }
    mode = currentMode();
    startRound();
  }

  modeInputs.forEach((input) => input.addEventListener("change", changeMode));
  borrowingAllowed.addEventListener("change", changeMode);
  [customMin, customMax].forEach((input) => input.addEventListener("change", changeMode));

  commissionInput.addEventListener("input", () => {
    noteAnswerTime("commission", commissionInput.value.trim() !== "");
  });
  submitCommission.addEventListener("click", () => {
    if (parseMoney(commissionInput.value) === null) {
      commissionInput.setAttribute("aria-invalid", "true");
      commissionFeedback.classList.remove("correct");
      commissionFeedback.textContent = "Enter a dollar amount with up to two decimal places.";
      commissionInput.focus();
      return;
    }
    noteAnswerTime("commission");
    clearFeedback(commissionInput, commissionFeedback);
    commissionFeedback.textContent = "Commission submitted. Check your answer to unlock it.";
    commissionInput.disabled = true;
    submitCommission.disabled = true;
    submitCommission.textContent = "Submitted";
    if (usesChips()) chipAddButtons[0].focus();
    else payoutInput.focus();
  });
  payoutInput.addEventListener("input", () => {
    noteAnswerTime("payout", payoutInput.value.trim() !== "");
  });

  nextButton.addEventListener("click", () => {
    startRound(true);
    if (payoutOnly()) {
      if (usesChips()) chipAddButtons[0].focus();
      else payoutInput.focus();
    } else {
      commissionInput.focus();
    }
  });

  mode = currentMode();
  startRound();
}
