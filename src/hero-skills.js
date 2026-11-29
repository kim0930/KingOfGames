export const SIGNATURE_LEVEL = 2;

export const HERO_SKILLS = {
  knight: { name: '방패 돌진', icon: '⛨', range: 3.8, duration: 3, power: 66, powerStep: 13, oldPowerStep: 9,
    description: '가까운 상대에게 돌진해 피해를 주고 잠시 보호막을 얻어요. 방어 훈련에서는 성을 보호해요.' },
  mage: { name: '연쇄 번개', icon: 'ϟ', range: 3.7, radius: 2.35, targets: 3, power: 71, powerStep: 12, oldPowerStep: 8,
    description: '번개가 가까운 상대에서 주변 상대에게로 옮겨 가요. 첫 대상이 가장 큰 피해를 받아요.' },
  healer: { name: '생명의 원', icon: '✚', range: 3.25, aura: true, power: 64, powerStep: 14, oldPowerStep: 8,
    description: '넓은 범위 안에서 체력을 잃은 아군의 체력을 회복해요.' },
  archer: { name: '별화살비', icon: '➶', range: 4.25, radius: 1.55, power: 41, powerStep: 9, oldPowerStep: 6,
    description: '범위 안에서 상대가 가장 많이 모인 곳에 화살비를 내려 피해를 줘요.' },
  guardian: { name: '철벽 진형', icon: '⬡', range: 2.95, aura: true, duration: 8, durationStep: 1,
    description: '주변 아군에게 철벽 보호막을 씌워 받는 피해를 절반으로 줄여요.' },
  scout: { name: '질풍 난무', icon: '✧', range: 3.45, targets: 3, power: 51, powerStep: 11, oldPowerStep: 7,
    description: '빠르게 여러 상대를 차례로 공격하고 원래 자리로 돌아와요.' },
  druid: { name: '숲의 속박', icon: '❧', range: 3, aura: true, duration: 4, power: 20, powerStep: 5, oldPowerStep: 3,
    description: '주변 상대에게 피해를 줘요. 병사는 이동을 멈추고 방어 건물은 공격을 멈춰요.' },
  engineer: { name: '태엽 충격탄', icon: '⚙', range: 4.05, duration: 3, power: 86, powerStep: 15, oldPowerStep: 10,
    description: '공격하는 건물을 우선 겨냥해 큰 피해를 주고, 맞은 상대의 공격을 잠시 멈춰요.' },
  bard: { name: '용기의 노래', icon: '♫', range: 3.15, aura: true, duration: 6, durationStep: 1, attackBonus: 30,
    description: '노래가 닿은 아군의 일반 공격 피해를 잠시 높여요.' },
  elementalist: { name: '정령 파도', icon: '≋', range: 4, power: 47, powerStep: 10, oldPowerStep: 7,
    description: '가까운 상대 쪽으로 부채꼴 파도를 보내 그 방향의 상대에게 피해를 줘요.' },
};

export function signatureStats(job, level, grows = true) {
  const skill = HERO_SKILLS[job];
  const steps = level - SIGNATURE_LEVEL;
  const rank = grows ? Math.max(0, steps) : 0;
  return {
    rank,
    range: Number((skill.range + rank * .3).toFixed(2)),
    radius: skill.radius === undefined ? undefined : Number((skill.radius + rank * .2).toFixed(2)),
    targets: skill.targets === undefined ? undefined : skill.targets + Math.floor(rank / 2),
    power: skill.power === undefined ? undefined : skill.power + steps * (grows ? skill.powerStep : skill.oldPowerStep),
    duration: skill.duration === undefined ? undefined : skill.duration + rank * (skill.durationStep ?? .5),
    attackBonus: skill.attackBonus === undefined ? undefined : skill.attackBonus + rank * 5,
  };
}
