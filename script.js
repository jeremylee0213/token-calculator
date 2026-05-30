(() => {
  'use strict';

  /* ===== Constants ===== */
  const EXCHANGE_RATE = 1507.42;          // $1 = ₩1,507.42
  const INPUT_RATIO = 0.8;               // 입력 80%
  const OUTPUT_RATIO = 0.2;              // 출력 20%

  // 1억 토큰당 비용 (₩)
  const COST_PER_100M = {
    '5.4': 754000,     // ₩75.4만
    '5.5': 1507000,    // ₩150.7만
  };

  /* ===== DOM Elements ===== */
  const els = {
    tokenInput: document.getElementById('tokenInput'),
    slider: document.getElementById('ratioSlider'),
    sliderFillLeft: document.getElementById('sliderFillLeft'),
    sliderFillRight: document.getElementById('sliderFillRight'),
    pct54: document.getElementById('pct54'),
    pct55: document.getElementById('pct55'),
    presetBtns: document.querySelectorAll('.preset-btn'),
    // Result - 5.4
    tokens54: document.getElementById('tokens54'),
    cost54: document.getElementById('cost54'),
    // Result - 5.5
    tokens55: document.getElementById('tokens55'),
    cost55: document.getElementById('cost55'),
    // Total
    totalKRW: document.getElementById('totalKRW'),
    totalUSD: document.getElementById('totalUSD'),
  };

  /* ===== State ===== */
  let state = {
    totalTokens: 144.2,  // 억 단위
    ratio55: 50,          // GPT-5.5 비율 (%)
  };

  /* ===== Formatters ===== */
  const fmtKRW = (value) => {
    if (value === 0) return '₩0';
    // 1억 이상이면 억 단위로 표시
    if (Math.abs(value) >= 100000000) {
      const eok = value / 100000000;
      return `₩${eok.toFixed(2)}억`;
    }
    // 1만 이상이면 만 단위로 표시
    if (Math.abs(value) >= 10000) {
      const man = value / 10000;
      return `₩${man.toLocaleString('ko-KR', { maximumFractionDigits: 0 })}만`;
    }
    return `₩${value.toLocaleString('ko-KR', { maximumFractionDigits: 0 })}`;
  };

  const fmtUSD = (value) => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const fmtTokens = (eok) => {
    if (eok === 0) return '0';
    if (eok >= 1) return `${eok.toFixed(1)}억`;
    // 만 단위
    const man = eok * 10000;
    return `${man.toLocaleString('ko-KR', { maximumFractionDigits: 0 })}만`;
  };

  /* ===== Calculation ===== */
  function calculate() {
    const totalTokens = state.totalTokens;  // 억 단위
    const ratio55 = state.ratio55 / 100;
    const ratio54 = 1 - ratio55;

    // 각 모델 토큰 수 (억 단위)
    const tokens54 = totalTokens * ratio54;
    const tokens55 = totalTokens * ratio55;

    // 비용 계산: 토큰수(억 단위) × 1억 토큰당 비용
    const costKRW54 = tokens54 * COST_PER_100M['5.4'];
    const costKRW55 = tokens55 * COST_PER_100M['5.5'];
    const totalCostKRW = costKRW54 + costKRW55;
    const totalCostUSD = totalCostKRW / EXCHANGE_RATE;

    return { tokens54, tokens55, costKRW54, costKRW55, totalCostKRW, totalCostUSD };
  }

  /* ===== Render ===== */
  function render() {
    const { tokens54, tokens55, costKRW54, costKRW55, totalCostKRW, totalCostUSD } = calculate();

    // Slider percentages
    const pct54 = 100 - state.ratio55;
    const pct55 = state.ratio55;

    els.pct54.textContent = `${pct54}%`;
    els.pct55.textContent = `${pct55}%`;

    // Slider fill
    els.sliderFillLeft.style.width = `${pct54}%`;
    els.sliderFillRight.style.width = `${pct55}%`;

    // Result cards
    els.tokens54.textContent = fmtTokens(tokens54);
    els.tokens55.textContent = fmtTokens(tokens55);
    els.cost54.textContent = fmtKRW(costKRW54);
    els.cost55.textContent = fmtKRW(costKRW55);

    // Total
    els.totalKRW.textContent = fmtKRW(totalCostKRW);
    els.totalUSD.textContent = `(${fmtUSD(totalCostUSD)})`;

    // Update preset active states
    updatePresetState();
  }

  /* ===== Preset Button State ===== */
  function updatePresetState() {
    els.presetBtns.forEach((btn) => {
      const val = parseInt(btn.dataset.ratio, 10);
      btn.classList.toggle('active', val === state.ratio55);
    });
  }

  /* ===== Event Handlers ===== */

  // Token input
  els.tokenInput.addEventListener('input', (e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, '');
    const parsed = parseFloat(raw);
    state.totalTokens = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    render();
  });

  // Slider
  els.slider.addEventListener('input', (e) => {
    state.ratio55 = parseInt(e.target.value, 10);
    render();
  });

  // Preset buttons
  els.presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ratio = parseInt(btn.dataset.ratio, 10);
      state.ratio55 = ratio;
      els.slider.value = ratio;
      render();
    });
  });

  // Keyboard: Enter to blur input
  els.tokenInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.target.blur();
    }
  });

  /* ===== Init ===== */
  els.tokenInput.value = state.totalTokens;
  els.slider.value = state.ratio55;
  render();
})();
