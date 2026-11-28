import { renderFestival } from './adventure-panel.js';

export function expeditionModes(selected, guestOnly = false) {
  const entries = [['raids', '섬 원정'], ['treasure', '보물지도 원정']];
  if (!guestOnly) entries.push(['multiplayer', '마을 대전'], ['weekend', '주말 습격전'], ['festival', '클랜 마을 축제']);
  return '<nav class="expedition-modes" aria-label="탐험 모드">' + entries.map(([id, label]) =>
    '<button type="button" class="raid-filter" data-action="expedition-mode" data-value="' + id
    + '" aria-pressed="' + (id === selected) + '">' + label + '</button>').join('') + '</nav>';
}

export function renderOnlinePanel(type, data, { busy, error, signedIn, ready, art, action, card, safeText, n }) {
  const modes = expeditionModes(type);
  const feedback = error ? '<p class="account-error" role="alert">' + safeText(error) + '</p>' : '';
  if (!signedIn) {
    return modes + '<p class="dialog-context">' + (type === 'festival'
      ? '계정에 로그인하면 낚시, 배움 게임장, 원정으로 모은 재료를 클랜 공동 정원에 보낼 수 있어요.'
      : '계정으로 로그인하면 온라인 탐험을 할 수 있어요.') + '</p>'
      + action('로그인', 'modal', 'account-login', 'primary');
  }
  const refresh = action('새로고침', 'online-refresh', '', 'quiet', busy);
  if (!data) return modes + feedback + '<p class="dialog-context">' + (busy ? '불러오는 중이에요.' : '온라인 정보를 불러와 주세요.') + '</p>' + refresh;
  if (type === 'multiplayer') {
    const state = data.participating ? '내 마을 대전 참여 중' : '내 마을 대전 참여 꺼짐';
    const optIn = action(data.participating ? '대전 참여 끄기' : '대전 참여 켜기', 'online-opt-in', data.participating ? 'off' : 'on', 'quiet', busy);
    const villages = data.opponents.map(village => card(safeText(village.name), '성 Lv. ' + village.keepLevel,
      '건물 ' + n(village.buildingCount) + '개가 있는 마을이에요.', 'keep', '',
      action(ready ? '대전 시작' : '훈련 필요', 'online-attack', village.id, 'primary', busy || !ready))).join('');
    return modes + '<div class="online-intro"><strong>' + state + '</strong><p>참여를 켜면 다른 플레이어가 내 마을 배치로 대전할 수 있어요.</p>'
      + '<div class="online-actions">' + optIn + refresh + '</div></div>' + feedback
      + (villages || '<p class="dialog-context">지금 이 서버에서 대전을 기다리는 다른 마을이 없어요.</p>');
  }
  const clan = data.clan;
  const weekend = data.weekend;
  const festival = type === 'festival';
  const intro = festival ? '<div class="online-intro"><strong>클랜원과 함께 공동 정원을 꾸며요.</strong>'
    + '<p>물고기를 잡거나, 배움 게임장에서 한 판을 마치거나, 섬 원정에서 승리할 때마다 재료를 얻어요.</p></div>'
    : '<div class="online-intro"><strong>' + (weekend.open ? '이번 주 습격전 진행 중' : '다음 습격전은 금요일에 열려요') + '</strong>'
    + '<p>한국 시간 금요일 18시부터 월요일 0시까지 열려요. 클랜원이 남긴 피해를 이어받아 함께 공략해요.</p></div>';
  if (!clan) {
    const disabled = busy ? ' disabled' : '';
    return modes + intro + feedback + '<div class="clan-forms">'
      + '<form data-online-form="clan-create"><label>새 클랜 이름<input name="name" required minlength="2" maxlength="20"></label>'
      + '<button type="submit" class="action primary"' + disabled + '>클랜 만들기</button></form>'
      + '<form data-online-form="clan-join"><label>초대 코드<input name="code" required pattern="[A-Fa-f0-9]{10}" maxlength="10" autocapitalize="characters"></label>'
      + '<button type="submit" class="action quiet"' + disabled + '>클랜 가입</button></form></div>';
  }
  const clanHeader = '<div class="online-intro"><strong>' + safeText(clan.name) + ' · 클랜원 ' + n(clan.memberCount) + '명</strong>'
    + '<p>초대 코드 <code>' + safeText(clan.code) + '</code></p>';
  const clanActions = '<div class="online-actions">' + refresh
    + action('클랜 나가기', 'online-clan-leave', '', 'quiet', busy) + '</div></div>';
  if (festival) {
    return modes + intro + feedback + clanHeader + clanActions
      + renderFestival(clan, data.festival ?? { totals: {}, spent: {}, available: {} }, { art, action, busy, n });
  }
  const disabled = busy || !ready || !weekend.open || weekend.occupied || !weekend.remaining || !weekend.district;
  const hint = !weekend.open ? '금요일 18시에 시작' : weekend.occupied ? '클랜원이 출전 중' : !weekend.remaining ? '남은 공격 없음'
    : !ready ? '훈련 필요' : '습격 시작';
  const district = weekend.district ? card(safeText(weekend.district.name), '현재 클랜 습격지',
    '상대 성의 힘 ' + n(weekend.district.hp) + ' / ' + n(weekend.district.maximum), 'tower', '',
    action(hint, 'online-weekend-start', '', 'primary', disabled))
    : '<p class="dialog-context">클랜이 이번 주 습격지를 모두 공략했어요!</p>';
  return modes + intro + feedback + clanHeader + '<p>공략 ' + n(weekend.cleared) + ' / ' + n(weekend.total)
    + '곳 · 내 남은 공격 ' + n(weekend.remaining) + '회</p>' + clanActions + district;
}
