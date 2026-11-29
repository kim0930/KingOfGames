const results = { breached: '방어 실패', held: '방어 성공', retreated: '공격자 철수' };
const koreanDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul',
});

export function defenseResult(outcome) {
  return results[outcome] ?? '전투 종료';
}

export function renderDefenseHistory(history, signedIn, { action, n, safeText }) {
  if (!signedIn) {
    return {
      body: '<p class="dialog-context">로그인하면 내 마을의 온라인 대전 방어 기록을 볼 수 있어요.</p>',
      footer: action('로그인', 'modal', 'account-login', 'primary'),
    };
  }
  const { records, busy, error } = history;
  const feedback = error ? '<p class="account-error" role="alert">' + safeText(error) + '</p>' : '';
  const loading = busy ? '<p class="dialog-context" role="status">' + (busy === 'list' ? '기록을 불러오는 중이에요.'
    : busy === 'scout' ? '상대 마을을 불러오는 중이에요.' : '전투를 불러오는 중이에요.') + '</p>' : '';
  const entries = records?.map(record => {
    const { id, attacker, at, outcome, damage, destroyed, buildings, keepHp, keepMaxHp, revengeBlock } = record;
    const hintId = revengeBlock ? 'revenge-hint-' + id : '';
    return '<li class="defense-record"><div class="defense-record-head"><div><time datetime="' + new Date(at).toISOString() + '">'
      + koreanDate.format(at) + '</time><h3>' + safeText(attacker) + '</h3></div><span class="defense-result" data-result="' + outcome + '">'
      + defenseResult(outcome) + '</span></div><dl><div><dt>성의 힘</dt><dd>' + n(keepHp) + ' / ' + n(keepMaxHp)
      + '</dd></div><div><dt>파괴된 건물</dt><dd>' + n(destroyed) + ' / ' + n(buildings)
      + '</dd></div><div><dt>받은 피해</dt><dd>' + n(damage) + '</dd></div></dl>'
      + '<div class="defense-record-actions">' + action('전투 다시 보기', 'watch-defense-record', id, 'quiet', Boolean(busy))
      + action('복수하러 가기', 'scout-revenge', id, 'primary', Boolean(revengeBlock || busy), hintId) + '</div>'
      + (revengeBlock ? '<small id="' + hintId + '">' + safeText(revengeBlock) + '</small>' : '') + '</li>';
  }).join('');
  return {
    body: '<p class="dialog-context">최근 마을 대전 방어 기록을 최대 20개까지 볼 수 있어요.</p>'
      + feedback + loading + (entries ? '<ul class="defense-records">' + entries + '</ul>'
        : records && !busy ? '<p class="defense-empty">아직 완료된 방어 기록이 없어요.</p>' : ''),
    footer: action('기록 새로고침', 'refresh-defense-history', '', 'quiet', Boolean(busy)),
  };
}
