export function mnemonicToggle(letters, selected, active) {
  const phrase = active
    ? letters.map((letter, index) => '<span class="mnemonic-letter' + (index === selected ? ' selected' : '') + '">' + letter + '</span>').join('')
    : letters.join('');
  return '<button type="button" class="mnemonic-toggle" data-action="learn-elem-mnemonic" aria-pressed="' + active
    + '" aria-label="암기 구절 ' + letters.join(' ') + ', 앞글자 강조">'
    + '<span class="mnemonic-title">암기 구절</span><strong class="mnemonic-phrase">' + phrase
    + '</strong><span class="mnemonic-indicator">' + (active ? '강조 켜짐' : '앞글자 강조') + '</span></button>';
}

export function highlightInitial(name, letter, active) {
  if (!active || !name.startsWith(letter)) return name;
  return '<mark class="mnemonic-initial">' + letter + '</mark>' + name.slice(letter.length);
}
