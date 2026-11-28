import { ACTIVITY_SERIES } from './metal-activity.js';

const examples = {
  Mg: { charge: 2, color: '#a6b5c1' },
  Zn: { charge: 2, color: '#91a8b6' },
  Fe: { charge: 2, color: '#687e87' },
  Cu: { charge: 2, color: '#c47850' },
  Ag: { charge: 1, color: '#c0bcd2' },
};
const specimen = symbol => ACTIVITY_SERIES.find(item => item.symbol === symbol);
const ionName = (symbol, charge = examples[symbol].charge) => symbol + (charge === 1 ? '⁺' : '²⁺');
const kinds = { ions: '금속과 이온', rust: '철의 녹' };

export function displacementModel(rodSymbol, ionSymbol) {
  if (!Object.hasOwn(examples, rodSymbol) || !Object.hasOwn(examples, ionSymbol)) return null;
  const rod = specimen(rodSymbol);
  const ion = specimen(ionSymbol);
  const response = rod === ion ? 'same' : rod.rank < ion.rank ? 'deposit' : 'stable';
  return {
    rod, ion, response, ratio: examples[rodSymbol].charge / examples[ionSymbol].charge,
    outgoing: ionName(rodSymbol), incoming: ionName(ionSymbol),
  };
}

function particle(label, kind, from, to, delay = 0) {
  return '<span class="reaction-particle ' + kind + '" style="--from-x:' + from[0] + '%;--from-y:' + from[1]
    + '%;--to-x:' + to[0] + '%;--to-y:' + to[1] + '%;--lag:' + delay + 's">' + label + '</span>';
}

function scene(mode, label, rodLabel, pieces, run, style) {
  return '<div class="reaction-scene ' + mode + '" data-reaction-scene data-run="' + run + '" style="' + style
    + '" aria-hidden="true"><div class="reaction-liquid"><span>' + label + '</span></div>'
    + '<div class="reaction-rod"></div><span class="reaction-rod-label">' + rodLabel + '</span>' + pieces + '</div>';
}

function surfaceLayer(label) {
  return '<div class="reaction-layer"><i></i><i></i><i></i><i></i><i></i></div><span class="reaction-product">' + label + '</span>';
}

function steps(items) {
  return '<ol class="reaction-steps">' + items.map(text => '<li>' + text + '</li>').join('') + '</ol>';
}

function displacementView(pair, run) {
  const { rod, ion, response, ratio, outgoing, incoming } = pair;
  const style = '--metal-color:' + examples[rod.symbol].color + ';--coat-color:' + examples[ion.symbol].color
    + ';--water-color:' + (ion.symbol === 'Cu' ? '#8cdbeb' : '#d4edf4');
  let pieces = '';
  let description;
  if (response === 'deposit') {
    pieces = particle(incoming, 'incoming', [77, 51], [39, 63])
      + (ratio > 1 ? particle(incoming, 'incoming', [63, 74], [39, 74], .24) : '')
      + particle(outgoing, 'outgoing', [37, 66], [64, 81])
      + surfaceLayer(ion.name + ' 석출');
    const multiplier = ratio > 1 ? ratio : '';
    description = '<p class="reaction-outcome"><strong>석출</strong> · ' + ion.name + ' 금속이 막대 표면에 붙어요.</p>'
      + steps([
        '용액 속 ' + incoming + ' 이온이 막대 표면에 가까워져요.',
        rod.name + ' 원자가 표면에서 전자를 내주고 ' + outgoing + ' 이온이 되어 물속으로 퍼져요.',
        incoming + ' 이온은 표면에서 전자를 받아 ' + ion.name + ' 금속으로 붙어요.',
      ]) + '<p class="reaction-equation" aria-label="반응식">' + rod.symbol + ' + ' + multiplier + incoming + ' → '
      + outgoing + ' + ' + multiplier + ion.symbol + '</p>';
  } else {
    pieces = particle(incoming, 'floating', [56, 67], [54, 62]) + particle(incoming, 'floating', [80, 55], [82, 59], .3);
    description = '<p class="reaction-outcome"><strong>표면 그대로</strong> · 용액 속 이온은 물속에 머물러요.</p>'
      + '<p class="reaction-explanation">' + (response === 'same'
        ? '막대와 이온에 같은 원소를 골랐어요.'
        : '표에서 ' + ion.name + '(' + ion.symbol + ')이 ' + rod.name + '(' + rod.symbol + ')보다 앞에 있어요.') + '</p>';
  }
  return scene(response, ion.name + ' 이온 용액', rod.name + '(' + rod.symbol + ') 막대', pieces, run, style) + description;
}

function rustView(run) {
  const pieces = particle('O₂', 'oxygen', [80, 28], [54, 51])
    + particle('Fe²⁺', 'rust-ion', [36, 66], [54, 67])
    + surfaceLayer('붉은 갈색 녹');
  return scene('rust', '산소가 녹아 있는 물', '철(Fe) 표면', pieces, run, '--metal-color:#687e87;--coat-color:#a45129;--water-color:#d0edf1')
    + '<p class="reaction-outcome"><strong>녹</strong> · 철이 물과 산소를 만나면 표면에 붉은 갈색 녹이 생겨요.</p>'
    + steps(['공기 속 산소가 철에 닿은 물에 녹아요.', '철에서 생긴 철(Ⅱ) 이온 Fe²⁺가 물속으로 퍼져요.',
      '철 이온이 산소와 더 반응해 철 산화물 등을 포함한 녹이 만들어져요.']);
}

function modelSelect(role, label, selected) {
  return '<label for="reaction-' + role + '">' + label + '<select id="reaction-' + role + '" data-reaction-role="' + role + '">'
    + Object.keys(examples).map(symbol =>
      '<option value="' + symbol + '"' + (symbol === selected ? ' selected' : '') + '>' + specimen(symbol).name
      + ' (' + (role === 'ion' ? ionName(symbol) : symbol) + ')</option>').join('') + '</select></label>';
}

export function createReactionLab() {
  let model;
  reset();

  function reset() {
    model = { mode: 'ions', rod: 'Zn', ion: 'Cu', next: 'rod', run: 0 };
  }

  function chooseFromChart(symbol) {
    if (!Object.hasOwn(examples, symbol)) return;
    model[model.next] = symbol;
    model.next = model.next === 'rod' ? 'ion' : 'rod';
    model.mode = 'ions';
    model.run++;
  }

  function handle(action, value = '') {
    if (action === 'elem-lab-mode' && Object.hasOwn(kinds, value)) {
      model.mode = value;
      model.run++;
    } else if (action === 'elem-lab-replay' || action === 'elem-lab-show') {
      if (action === 'elem-lab-show' && value === 'rust') model.mode = 'rust';
      model.run++;
    } else if (action === 'elem-lab-choice') {
      const [role, symbol] = value.split(':');
      if ((role === 'rod' || role === 'ion') && Object.hasOwn(examples, symbol)) {
        model[role] = symbol;
        model.run++;
      }
    }
  }

  function render() {
    const tabs = Object.entries(kinds).map(([key, label]) =>
      '<button type="button" class="action quiet" data-action="learn-elem-lab-mode" data-value="' + key + '" aria-pressed="'
      + (key === model.mode) + '">' + label + '</button>').join('');
    const controls = model.mode === 'ions'
      ? '<div class="reaction-selects">' + modelSelect('rod', '막대 금속', model.rod) + modelSelect('ion', '용액 속 금속 이온', model.ion) + '</div>'
        + '<p class="reaction-guide">표의 Mg·Zn·Fe·Cu·Ag 칸을 눌러도 두 칸을 번갈아 골라요. 다음 선택 · '
        + (model.next === 'rod' ? '막대 금속' : '용액 속 금속 이온') + '</p>' : '';
    const view = model.mode === 'ions' ? displacementView(displacementModel(model.rod, model.ion), model.run) : rustView(model.run);
    return '<section class="reaction-lab" id="reaction-lab" tabindex="-1" aria-labelledby="reaction-title">'
      + '<div class="reaction-head"><h3 id="reaction-title">이온 이동과 녹 모형</h3><button type="button" class="action quiet"'
      + ' data-action="learn-elem-lab-replay">다시 재생</button></div><div class="reaction-tabs" role="group" aria-label="모형 종류">'
      + tabs + '</div>' + controls + view + '<p class="reaction-guide">입자의 이동과 표면 변화를 알아보기 쉽게 나타낸 모형이에요.</p></section>';
  }

  return { reset, chooseFromChart, handle, render };
}

export function createReactionPlayer() {
  let current = null;
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === current && entry.isIntersecting && entry.intersectionRatio >= .4) {
        current.dataset.playing = '';
        observer.unobserve(current);
      }
    }
  }, { threshold: .4 }) : null;

  return element => {
    if (element === current) return;
    if (current) observer?.unobserve(current);
    current = element;
    if (!element) return;
    if (observer) observer.observe(element);
    else element.dataset.playing = '';
  };
}
