export function petTrickProps(kind, art) {
  if (kind === 'rabbit') return '<img class="pet-prop pet-pot" src="' + art('arcade/pot') + '" alt=""><span class="pet-prop pet-stars">✧ ✦ ✧</span>';
  if (kind === 'puppy') return '<img class="pet-prop pet-ball" src="' + art('arcade/ball') + '" alt="">';
  return '<span class="pet-prop pet-ripple"></span><span class="pet-prop pet-droplets"><i></i><i></i><i></i></span>';
}

export function startPetPerformance(stage, trick) {
  delete stage.dataset.trick;
  if (!trick) return;
  // Flush the resting pose before playing a trick again on the same stage.
  stage.getBoundingClientRect();
  stage.dataset.trick = trick.id;
}
