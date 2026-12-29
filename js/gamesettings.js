const applyPad = () => {
  const s = $('pad').style;
  s.setProperty('--bs', opt.size);
  s.setProperty('--bo', opt.alpha);
  $('pad').classList.toggle('lefty', opt.lefty);
};
const applyOpt = () => {
  store.set('gb_opt', opt);
  if (bgmGain) bgmGain.gain.value = opt.bgm * .55;
  applyPad();
};
const glassOpt = () => opt;
DPQuality.onChange(resize);
DPSettings.setup({
  theme: { bg: '#fff1cf', text: '#2b2118', accent: '#ff5a2c', accentText: '#fff', line: '#2b2118', off: '#c9b68e' },
  onChange: applyOpt,
  onOpen: () => { paused = true; },
  onClose: () => { paused = false; },
  rows: [
    setRow('sound', 'range', '배경음', glassOpt, 'bgm'),
    setRow('sound', 'range', '효과음', glassOpt, 'sfx', { done: () => { initAudio(); play(snd.coin, 1, 1); } }),
    setFlag('screen', '특수 효과', () => GFX, 'on', { hint: '꺼지면 화면이 단순해지고 배터리를 아낍니다' }),
    setFlag('screen', '화면 흔들림', glassOpt, 'shake'),
    setFlag('screen', '빛 번짐', glassOpt, 'bloom'),
    setFlag('screen', '번쩍임', glassOpt, 'flash', { hint: '눈이 부시면 끄세요' }),
    setRow('control', 'range', '조준 감도', glassOpt, 'sens', { min: .6, max: 1.6, step: .1 }),
    setRow('control', 'range', '버튼 크기', glassOpt, 'size', { min: .8, max: 1.4, step: .1 }),
    setRow('control', 'range', '버튼 진하기', glassOpt, 'alpha', { min: .3, max: 1, step: .1 }),
    setFlag('control', '왼손 모드', glassOpt, 'lefty', { hint: '조이스틱과 발사 버튼 자리를 바꿉니다' }),
    setFlag('control', '진동', glassOpt, 'vib', { when: () => !!navigator.vibrate }),
    { tab: 'game', type: 'button', label: '세이브 코드', hint: '다른 기기로 기록을 옮깁니다', text: '열기', close: true, run: () => exportSave() }
  ]
});
applyPad();
resize();
