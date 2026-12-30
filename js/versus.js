'use strict';
function versusStage(m) {
  save = null;
  slot = 0;
  auto = false;
  duelOn = false;
  play_('time', m.seed % 40);
  timeLeft = 1e6;
  paused = true;
}
Versus.setup({
  game: 'GlassBreak', title: '염소 박치기 대전', desc: '60초 동안 유리성을 더 많이 부순 염소가 이깁니다. 4만 점마다 상대 화면에 건초가 쏟아집니다.',
  rule: 'score', time: 60, aiScore: [110000, 220000, 400000], aiStep: 100, attackEvery: 40000, attackText: '건초가 쏟아집니다',
  theme: { accent: '#ff5a2c', accentInk: '#fff', bg: '#fff1cf', ink: '#2b2118', line: '#2b2118', font: 'system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif' },
  getScore: () => score,
  onPrepare: versusStage,
  onStart: () => { paused = false; },
  onAttack: (n) => { Versus.splat('🌾', Math.min(12, 6 + n * 2)); play(snd.boom, .5, .7); },
  onEnd: () => { paused = true; },
  onExit: () => { paused = false; save = null; goTitle(); }
});
Versus.button('', '⚔️ 염소끼리 대전', $('bStart'));
Versus.rotateTitle($('title'));
