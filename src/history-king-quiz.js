import { shuffle } from './arcade-rules.js';
import { zoomableImage } from './arcade-image-viewer.js';
import { kingMedia } from './history-king-media.js';
import { dynasties } from './korean-history-topics.js';

const pictureQuestions = [
  ['goryeo-1', '관복을 입은 인물의 영정 모사본', '후삼국을 통일한 고려의 첫 왕이에요.'],
  ['goryeo-4', '나무가 우거진 언덕의 봉분과 석물을 찍은 흑백 사진', '이 능에 묻힌 고려 왕은 시험으로 관리를 뽑는 과거제를 시작했어요.'],
  ['goryeo-21', '연꽃무늬가 남아 있는 기와 조각', '이 기와 조각은 강화 석릉에서 나왔어요. 이 능에 묻힌 왕은 최충헌을 몰아내려 했어요.'],
  ['goryeo-23', '글자가 빼곡하게 새겨진 대장경 목판 복제품', '몽골의 침입을 피해 강화도로 도읍을 옮겼을 때 이 대장경을 만들었어요.'],
  ['goryeo-31', '왕과 왕비를 함께 그린 오래된 영정', '그림 속 왕비는 노국대장공주예요. 함께 그려진 고려 왕은 누구일까요?'],
  ['joseon-1', '푸른 곤룡포를 입고 어좌에 앉은 인물', '조선을 세우고 한양으로 도읍을 옮긴 왕이에요.'],
  ['joseon-4', '한자가 세로줄로 인쇄된 펼친 옛 책', '이 책에는 한글을 만든 까닭과 글자 쓰는 법이 실려 있어요. 한글을 만든 왕은 누구일까요?'],
  ['joseon-9', '돌길 끝에 왕릉의 제사 건물이 보이는 사진', '이 묘역에 묻힌 왕은 《경국대전》의 최종본을 시행했어요.'],
  ['joseon-15', '나무 사이에 봉분과 석물이 보이는 사진', '이 무덤에 묻힌 왕은 임진왜란이 끝난 뒤 경기도에서 대동법을 시작했어요.'],
  ['joseon-19', '돌담 안에 봉분 두 개와 석물이 보이는 사진', '인현왕후와 나란히 묻힌 왕이에요. 이 왕 때 상평통보가 널리 쓰이기 시작했어요.'],
  ['joseon-21', '붉은 곤룡포와 검은 관을 쓴 인물의 어진', '균역법을 시행해 백성이 내는 베의 부담을 줄였어요.'],
  ['joseon-22', '여러 아치로 된 수문 위로 누각이 보이는 사진', '수원 화성은 규장각에서 학문과 정책을 연구하게 한 왕의 재위 때 완성됐어요.'],
  ['joseon-25', '군복 차림의 인물을 그린 일부가 훼손된 어진', '강화도에 살다가 조선의 왕위에 올랐어요.'],
  ['joseon-26', '검은 관과 붉은 예복을 입은 인물의 어진', '조선의 왕으로 즉위했다가 대한제국의 첫 황제가 됐어요.'],
  ['joseon-27', '관과 예복을 입고 앉은 황제의 흑백 사진', '대한제국의 마지막 황제예요.'],
].map(([id, alt, clue]) => ({ id, alt, clue }));

const achievementQuestions = [
  ['goryeo-1', '고려를 세우고 후삼국을 통일했어요.'],
  ['goryeo-4', '노비안검법을 시행하고 과거제를 시작했어요.'],
  ['goryeo-6', '최승로의 건의를 받아들여 제도를 정비하고 주요 지방에 관리를 보냈어요.'],
  ['goryeo-9', '북쪽의 침입을 막기 위해 천리장성을 쌓기 시작했어요.'],
  ['goryeo-15', '해동통보 같은 동전을 발행하고 별무반을 조직했어요.'],
  ['goryeo-23', '강화도로 도읍을 옮겼고, 이 왕 때 팔만대장경을 만들었어요.'],
  ['goryeo-31', '신돈을 등용해 빼앗긴 토지와 노비 문제를 바로잡으려 했어요.'],
  ['joseon-1', '조선을 세우고 도읍을 한양으로 옮겼어요.'],
  ['joseon-4', '훈민정음을 만들고 널리 알렸어요.'],
  ['joseon-9', '나라의 법을 모은 《경국대전》의 최종본을 시행했어요.'],
  ['joseon-15', '경기도에서 공물을 쌀 등으로 내게 하는 대동법을 시작했어요.'],
  ['joseon-21', '균역법을 시행해 군역 대신 내는 베의 부담을 줄였어요.'],
  ['joseon-22', '규장각을 두어 학문과 정책을 연구하게 했고, 이 왕 때 수원 화성이 완성됐어요.'],
  ['joseon-26', '대한제국을 선포하고 황제가 됐어요.'],
].map(([id, achievement]) => ({ id, achievement }));

const quizTypes = {
  picture: { title: '사진 보고 왕 맞히기', questions: pictureQuestions },
  achievement: { title: '왕의 업적 맞히기', questions: achievementQuestions },
};

function ruler(id) {
  const [dynasty, order] = id.split('-');
  const [name, , detail] = dynasties[dynasty].kings[Number(order) - 1];
  const kingdom = dynasty === 'goryeo' ? '고려' : id === 'joseon-27' ? '대한제국' : '조선';
  const founder = name === '태조' ? (dynasty === 'goryeo' ? ' 왕건' : ' 이성계') : '';
  return { name: kingdom + ' ' + name + founder, detail };
}

function buildDeck(type, random) {
  const questions = quizTypes[type].questions;
  const goryeo = shuffle(questions.filter(item => item.id.startsWith('goryeo-')), random);
  const joseon = shuffle(questions.filter(item => item.id.startsWith('joseon-')), random);
  const [extra] = shuffle([...goryeo.slice(2), ...joseon.slice(2)], random);
  const selected = shuffle([...goryeo.slice(0, 2), ...joseon.slice(0, 2), extra], random);
  return selected.map(question => {
    const peers = question.id.startsWith('goryeo-') ? goryeo : joseon;
    const distractors = shuffle(peers.filter(item => item.id !== question.id), random).slice(0, 3);
    return {
      ...question,
      options: shuffle([question, ...distractors], random).map(item => ({
        id: item.id,
        label: type === 'picture' ? ruler(item.id).name : item.achievement,
      })),
    };
  });
}

export function createKingQuiz(art, control, mediaCaption, random = Math.random, finishQuiz = () => {}) {
  let round = null;

  function action(label, command, value = '', style = 'action quiet', disabled = false) {
    return control(label, 'history-king-quiz-' + command, value, style, disabled);
  }

  function reset() {
    round = null;
  }

  function handle(command, value) {
    if (command === 'start' && Object.hasOwn(quizTypes, value)) {
      round = { type: value, deck: buildDeck(value, random), index: 0, score: 0, picked: null };
      return;
    }
    if (command === 'back') {
      reset();
      return;
    }
    const question = round?.deck[round.index];
    if (!question) return;
    if (command === 'answer' && round.picked === null && question.options.some(item => item.id === value)) {
      round.picked = value;
      if (question.id === value) round.score++;
    } else if (command === 'next' && round.picked !== null) {
      round.index++;
      round.picked = null;
      if (round.index === round.deck.length) finishQuiz();
    }
  }

  function launch() {
    return '<div class="history-king-quiz-launch" role="group" aria-label="역대 왕 퀴즈">'
      + action(quizTypes.picture.title, 'start', 'picture', 'action primary')
      + action(quizTypes.achievement.title, 'start', 'achievement', 'action quiet') + '</div>';
  }

  function render() {
    if (!round) return '';
    const { deck, index, score, picked, type } = round;
    const question = deck[index];
    const title = quizTypes[type].title;
    const back = action('역대 왕 목록', 'back', '', 'history-topic-link');
    const header = '<div class="history-quiz-header"><h3>' + title + '</h3>' + back + '</div>';
    const section = '<section class="history-topic history-quiz" aria-label="' + title + '">';
    if (!question) {
      return section + header + '<div class="history-quiz-finish">'
        + '<h4 id="history-quiz-question" tabindex="-1">' + deck.length + '문제 중 ' + score + '문제를 맞혔어요!</h4>'
        + action('다시 풀기', 'start', type, 'action primary') + '</div></section>';
    }

    const answered = picked !== null;
    const { name, detail } = ruler(question.id);
    const picture = type === 'picture';
    const prompt = picture ? '이 사진과 관련된 왕은 누구일까요?' : name + ' 때 한 일은 무엇일까요?';
    const options = question.options.map(item => {
      const isAnswer = answered && item.id === question.id;
      const missed = answered && item.id === picked && !isAnswer;
      const note = isAnswer ? ' <small>정답</small>' : missed ? ' <small>내 선택</small>' : '';
      const style = 'history-quiz-option' + (isAnswer ? ' is-correct' : missed ? ' is-missed' : '');
      return action(item.label + note, 'answer', item.id, style, answered);
    }).join('');
    const feedback = answered ? '<div class="history-quiz-feedback" id="history-quiz-feedback" tabindex="-1">'
      + '<strong>' + (picked === question.id ? '맞았어요!' : '정답을 살펴봐요.') + '</strong>'
      + '<p>' + detail + '</p></div>'
      + action(index === deck.length - 1 ? '결과 보기' : '다음 문제', 'next', '', 'action primary') : '';

    let image = '';
    if (picture) {
      const media = kingMedia[question.id][0];
      const src = art('history/' + media.asset);
      image = '<figure class="history-illustration history-quiz-image">' + zoomableImage(src, question.alt)
        + (answered ? mediaCaption(media, src, media.kind) : '<figcaption><small>' + media.credit + ' · 크기·형식 조정</small></figcaption>')
        + '</figure>';
    }
    const hint = picture && !answered ? '<details class="history-quiz-hint"><summary>힌트 보기</summary><p>' + question.clue + '</p></details>' : '';
    return section + header + '<div class="learn-progress history-quiz-progress"><strong>' + (index + 1) + ' / ' + deck.length
      + ' 문제</strong><span>' + score + '개 맞힘</span></div>'
      + '<h4 id="history-quiz-question" tabindex="-1">' + prompt + '</h4>'
      + '<div class="history-quiz-body' + (picture ? ' has-picture' : '') + '">' + image
      + '<div class="history-quiz-choices">' + hint
      + '<div class="history-quiz-options" role="group" aria-label="답 고르기">' + options + '</div>' + feedback
      + '</div></div></section>';
  }

  return { reset, handle, launch, render };
}
