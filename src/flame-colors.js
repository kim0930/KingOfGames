const samples = {
  Li: { name: '리튬', color: '진한 빨강', palette: ['#ee365c', '#ff8e9c', '#ffe1c4'] },
  Na: { name: '나트륨', alias: '소듐', color: '밝은 노랑', palette: ['#ffd32e', '#ffea6d', '#fff8c7'] },
  K: { name: '칼륨', alias: '포타슘', color: '연한 보라', palette: ['#b68aee', '#d9adff', '#f4deff'] },
  Ca: { name: '칼슘', color: '주황빛 빨강', palette: ['#ff793d', '#ffad6c', '#ffe2b4'] },
  Cu: { name: '구리', color: '청록색', palette: ['#22d3a7', '#65f0d2', '#bef8d7'] },
  Mg: { name: '마그네슘', color: '밝은 흰색', palette: ['#e2f4ff', '#f2fcff', '#ffffff'], burns: true },
};

export function hasFlameSample(symbol) {
  return Object.hasOwn(samples, symbol);
}

export function flameLink(symbol) {
  return hasFlameSample(symbol)
    ? '<button type="button" class="action quiet flame-link" data-action="learn-elem-flame" data-value="' + symbol
      + '">' + (samples[symbol].burns ? '연소 색 보기' : '불꽃 색 보기') + '</button>'
    : '';
}

export function flameComparison(symbol) {
  const sample = samples[symbol];
  const [outer, inner, core] = sample.palette;
  const choices = Object.entries(samples).map(([key, item]) =>
    '<button type="button" class="flame-choice" data-action="learn-elem-flame" data-value="' + key + '" aria-pressed="'
    + (key === symbol) + '" style="--swatch:' + item.palette[0] + '"><span class="flame-swatch" aria-hidden="true"></span><span><strong>'
    + item.name + ' (' + key + ')</strong><small>' + item.color + (item.burns ? ' · 연소' : '') + '</small></span></button>').join('');
  const kind = sample.burns ? '금속의 연소' : '불꽃 반응';
  const heading = sample.name + (sample.alias ? ' (' + sample.alias + ')' : '');
  const description = sample.burns
    ? '마그네슘 금속이 산소와 반응해 타면서 밝은 흰빛을 내요. 산화 마그네슘이 생겨요.'
    : '이 빛은 ' + sample.name + ' 화합물이 불꽃에서 가열될 때 나타나는 대표 색이에요.';
  const explanation = sample.burns
    ? '연소는 물질이 산소와 빠르게 반응하며 빛과 열을 내는 현상이에요.'
    : '열을 받은 전자가 원래 에너지 상태로 돌아오면서 빛이 나와요. 원소마다 그 빛의 색이 달라요.';
  const condition = symbol === 'Cu' ? '구리 화합물은 종류에 따라 파란빛이나 초록빛이 더 강하게 보일 수 있어요.' : '';
  return '<p class="learn-directions">원소를 골라 색을 비교해 보세요. 금속 화합물의 불꽃 반응과 마그네슘의 연소를 모형으로 볼 수 있어요.</p>'
    + '<div class="flame-choices" role="group" aria-label="불꽃 색 비교할 원소">' + choices + '</div>'
    + '<section class="flame-view" aria-labelledby="flame-label"><div class="flame-stage" role="img" aria-label="' + sample.name + ' '
    + sample.color + ' ' + kind + ' 모형" style="--flame-outer:' + outer + ';--flame-inner:' + inner + ';--flame-core:' + core + '">'
    + '<span class="flame-glow" aria-hidden="true"></span><div class="flame-shape" aria-hidden="true"><i></i><i></i><i></i></div>'
    + '<span class="flame-platform" aria-hidden="true"></span><span class="flame-stage-symbol" aria-hidden="true">' + symbol + '</span></div>'
    + '<div class="flame-reading"><p class="flame-kind">' + kind + '</p><h3 id="flame-label">' + heading + '</h3>'
    + '<p class="flame-color-name">' + sample.color + '</p><p>' + description + '</p><p>' + explanation + '</p>'
    + (condition ? '<p class="flame-condition">' + condition + '</p>' : '') + '</div></section>';
}
