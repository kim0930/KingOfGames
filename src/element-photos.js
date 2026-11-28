import { zoomableImage } from './arcade-image-viewer.js';

const photos = {
  H: ['빛나는 수소 기체가 든 유리관', 'Jurii', 'CC BY 3.0', 'Hydrogenglow.jpg'],
  He: ['빛나는 헬륨 기체가 든 유리관', 'Jurii', 'CC BY 3.0', 'Helium-glow.jpg'],
  Li: ['아르곤 속에 보관한 리튬 조각', 'Hi-Res Images of Chemical Elements', 'CC BY 3.0', '0.5 grams lithium under argon.jpg'],
  Be: ['베릴륨 금속 조각', 'Hi-Res Images of Chemical Elements', 'CC BY 3.0', 'Beryllium (Be).jpg'],
  B: ['붕소 결정', 'Jurii', 'CC BY 3.0', 'Boron.jpg'],
  C: ['고체 탄소 표본', 'Texas Lane', 'CC BY-SA 4.0', 'Pure Carbon.png'],
  N: ['빛나는 질소 기체가 든 유리관', 'Jurii', 'CC BY 3.0', 'Nitrogen-glow.jpg'],
  O: ['비커에 담긴 액체 산소', 'Nika Glover, U.S. Air Force', 'Public domain', 'Liquid oxygen in a beaker (cropped and retouched).jpg'],
  F: ['연한 노란색의 액체 플루오린', 'Fulvio314', 'CC BY-SA 3.0', 'Fluoro liquido a -196°C 1.jpg'],
  Ne: ['주황빛이 나는 네온 기체 유리관', 'Jurii', 'CC BY 3.0', 'Neon-glow.jpg'],
  Na: ['금속 상태의 소듐(나트륨)', 'Dnn87', 'CC BY-SA 3.0', 'Na (Sodium).jpg'],
  Mg: ['마그네슘 결정 덩어리', 'Warut Roonguthai', 'CC BY-SA 3.0', 'Magnesium crystals.jpg'],
  Al: ['구겨 놓은 알루미늄 포일', 'Jurii', 'CC BY 3.0', 'Aluminium.jpg'],
  Si: ['고순도 규소 조각', 'Jurii', 'CC BY 3.0', 'Silicon.jpg'],
  P: ['보라색 인 표본', 'Jurii', 'CC BY 3.0', 'Phosphorus-purple.jpg'],
  S: ['노란 자연 황 결정', 'James St. John', 'CC BY 2.0', 'Native sulfur (Vodinskoe Deposit; quarry near Samara, Russia) 9.jpg'],
  Cl: ['염소 기체가 든 용기', 'Benjah-bmm27, 편집 Materialscientist', 'Public domain', 'Chlorine-sample-flip.jpg'],
  Ar: ['빛나는 아르곤 기체가 든 유리관', 'Jurii', 'CC BY 3.0', 'Argon-glow.jpg'],
  K: ['금속 상태의 포타슘(칼륨)', 'Dnn87', 'CC BY 3.0', 'Potassium.JPG'],
  Ca: ['칼슘 금속 알갱이', 'Jurii', 'CC BY 3.0', 'Calcium.jpg'],
  Fe: ['철이 많이 들어 있는 운석 조각', 'Images of Elements', 'CC BY 3.0', 'https://images-of-elements.com/iron.php', '포함 물질'],
  Ni: ['니켈 금속 덩어리', 'Materialscientist', 'CC BY-SA 3.0', 'Nickel chunk.jpg'],
  Cu: ['자연에서 나온 구리 표본', 'Jonathan Zander (Digon3), 편집 Materialscientist', 'CC BY-SA 3.0', 'NatCopper.jpg'],
  Zn: ['아연 금속 조각', 'Hi-Res Images of Chemical Elements', 'CC BY 3.0', 'Zinc (30 Zn).jpg'],
  Ag: ['자연에서 나온 은 덩어리', 'Jurii', 'CC BY 3.0', 'Silver-nugget.jpg'],
  Sn: ['주석 금속 덩어리', 'Jurii', 'CC BY 3.0', 'Tin-2.jpg'],
  Pt: ['백금 결정', 'Periodictableru', 'CC BY 3.0', 'Platinum crystals.jpg'],
  Au: ['얇게 펼친 금박', 'Hi-Res Images of Chemical Elements', 'CC BY 3.0', 'Gold (79 Au).jpg'],
  Hg: ['은빛의 액체 수은', 'Hi-Res Images of Chemical Elements', 'CC BY 3.0', 'Hydrargyrum (80 Hg).jpg'],
  Pb: ['납 금속 조각', 'Chemical Elements', 'CC BY 3.0', 'Lead-2.jpg'],
};

const licenseURLs = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

export function elementPhoto(symbol) {
  if (!Object.hasOwn(photos, symbol)) return '';
  const [caption, creator, license, reference, kind = '원소 표본'] = photos[symbol];
  const source = reference.startsWith('https://') ? reference
    : 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(reference.replaceAll(' ', '_'));
  const link = (url, label) => '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
  return '<figure class="element-photo">' + zoomableImage('./assets/elements/' + symbol.toLowerCase() + '.webp', caption)
    + '<figcaption><small>' + kind + '</small><strong>' + caption + '</strong>'
    + '<span class="element-photo-credit">' + creator + ' · ' + link(source, '사진 원본') + ' · '
    + (licenseURLs[license] ? link(licenseURLs[license], license) : '퍼블릭 도메인') + '</span></figcaption></figure>';
}
