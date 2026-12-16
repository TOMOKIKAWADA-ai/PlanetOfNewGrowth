// A61（2026-12-16）: 倒した敵が次の孵化ですぐ戻らないよう、卵から孵る補充の速さに上限をかける。
// 卵は孵れないと毎フレームのように孵ろうとし直すので、場が上限に張り付いていると、バーストで 20 体倒しても 1 秒ほどで元に戻る
// （A60 の計測: 90 秒以降は孵ろうとした回数の 7〜10 割が上限で止まる）。ここでは「孵してよい数」を水のように溜めて使う:
// 1 秒に perSecond 体分ずつ溜まり、burst 体分まで溜めておける。ふだんの 1 体ずつの撃破なら溜まった分で間に合い、
// 一度に大勢を倒したときだけ、空いた場がゆっくり埋まる（息をつける）。
// 押し寄せ（緩急 A5 の surge）の間は surgeScale 倍の速さで溜まる。ボス・波・鳴きなど、卵の孵化以外で出る敵には掛けない。

export function createRefillLimiter(cfg) {
  return { tokens: cfg?.burst ?? 0 };
}

export function refillRate(cfg, phase) {
  return cfg.perSecond * (phase === 'surge' ? cfg.surgeScale ?? 1 : 1);
}

export function tickRefillLimiter(limiter, cfg, dt, phase) {
  if (!cfg?.enabled) return limiter;
  limiter.tokens = Math.min(cfg.burst, limiter.tokens + refillRate(cfg, phase) * dt);
  return limiter;
}

// 卵から 1 体孵してよいか。よければ 1 体分を使う。
export function takeRefillToken(limiter, cfg) {
  if (!cfg?.enabled) return true;
  if (limiter.tokens < 1) return false;
  limiter.tokens -= 1;
  return true;
}
