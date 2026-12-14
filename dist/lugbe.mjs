import {lugbeArc, lugbeContacts, lugbeEndings, lugbeWork} from './lugbeData.mjs';

const missions = new Map([...lugbeArc, lugbeWork].map(m => [m.id, m]));
const bound = (n, a, b) => Math.min(b, Math.max(a, n));
const result = (ok, text, target = null) => ({ok, text, target});
const append = (xs, x) => { if (!xs.includes(x)) xs.push(x); };

export const lugbeMission = id => missions.get(id);
export const lugbeStep = s => missions.get(s.run?.id)?.steps[s.run.step] ?? null;
export const lugbeTarget = s => lugbeContacts[lugbeStep(s)?.contact]?.site ?? null;
export const lugbeLiaison = c => (c.asokoro?.ending === 'review' ? 'tobi' : 'sadiq');
export const lugbeOpen = c => Boolean(c.asokoro?.ending);

export function reviveLugbe(src) {
  const done = [];
  for (const m of lugbeArc) {
    if (!Array.isArray(src?.done) || !src.done.includes(m.id)) break;
    done.push(m.id);
  }
  const next = lugbeArc[done.length]?.id ?? null;
  const stage = src?.run;
  const m = missions.get(stage?.id);
  const run =
    m && (m.id === next || (!next && m === lugbeWork)) && Object.hasOwn(m.steps, stage.step)
      ? {
          id: m.id,
          step: stage.step,
          deadline: Number.isFinite(stage.deadline) ? stage.deadline : null,
          condition: bound(Number.isFinite(stage.condition) ? stage.condition : 100, 0, 100),
        }
      : null;
  const ending = done.length === lugbeArc.length && Object.hasOwn(lugbeEndings, src?.ending) ? src.ending : null;
  const contacts = Array.isArray(src?.contacts) ? [...new Set(src.contacts.filter(id => Object.hasOwn(lugbeContacts, id)))] : [];
  return {
    version: 1,
    done,
    next,
    run,
    ending,
    contacts,
    failed: src?.failed === next || (!next && src?.failed === lugbeWork.id) ? src.failed : null,
    lastRunDay: Number.isSafeInteger(src?.lastRunDay) ? src.lastRunDay : 0,
    runs: Math.max(0, Number.isSafeInteger(src?.runs) ? src.runs : 0),
  };
}

export function lugbeOffer(c) {
  const s = c.lugbe;
  if (!lugbeOpen(c) || !s) return null;
  return missions.get(s.run?.id ?? s.next) ?? (s.lastRunDay < c.day ? lugbeWork : null);
}

export function lugbeInbox(c) {
  const s = c.lugbe;
  const m = lugbeOffer(c);
  if (!s) return null;
  if (s.run) return {sender: lugbeStep(s).contact, text: lugbeStep(s).objective + '.'};
  if (s.failed && m?.id === s.failed) return {sender: m.sender ?? lugbeLiaison(c), text: 'We can try again whenever your car is ready. Check the pinned Airport Road stop.'};
  if (!s.next && s.ending) return lugbeEndings[s.ending];
  if (!m) return null;
  const sender = m.sender ?? lugbeLiaison(c);
  return {
    sender,
    text:
      m === lugbeArc[0]
        ? sender === 'tobi'
          ? 'Hannah sent your Asokoro record to our Lugbe committee. Come by Federal Housing Yard off Airport Road.'
          : 'Kemi shared the redacted Asokoro notice with us. Swing by Lugbe Community Desk when you’re free.'
        : m.steps[m.from].line,
  };
}

export function startLugbe(c, busy = false) {
  const s = c.lugbe;
  const m = lugbeOffer(c);
  if (!m || !s || s.run || c.lakefront?.run || c.asokoro?.run || busy) {
    return result(false, 'Finish your current work before accepting another mission.');
  }
  s.run = {id: m.id, step: m.from ?? lugbeLiaison(c), deadline: null, condition: 100};
  s.failed = null;
  append(c.lakefront.unlocked_districts, 'lugbe');
  append(s.contacts, lugbeStep(s).contact);
  return result(true, m.title + ' accepted. ' + lugbeStep(s).objective + '.', lugbeTarget(s));
}

export function abandonLugbe(c, text = 'Mission on hold. You can retry from the phone.') {
  const s = c.lugbe;
  if (!s?.run) return null;
  s.failed = s.run.id;
  s.run = null;
  return result(false, text);
}

export function tickLugbe(c, clock) {
  if (c.lugbe?.run?.deadline != null && clock >= c.lugbe.run.deadline) {
    return abandonLugbe(c, 'The evening crew closed the bay. No payout. Retry from Logistics Bay.');
  }
  return null;
}

export function noteLugbeImpact(c, impact) {
  const s = c.lugbe;
  if (s?.run?.deadline == null || impact < 6) return null;
  s.run.condition = Math.max(0, s.run.condition - Math.min(30, Math.round(impact * 1.25)));
  if (s.run.condition < missions.get(s.run.id).delivery.minimum) {
    return abandonLugbe(c, 'The boards were bent in the crash. No payout. Retry from Logistics Bay.');
  }
  return result(true, 'Impact · board condition ' + s.run.condition + '%.');
}

export function lugbeAt(c, site, choice, clock, speed = 0) {
  const s = c.lugbe;
  const m = missions.get(s?.run?.id);
  const st = s ? lugbeStep(s) : null;
  if (!st || lugbeTarget(s) !== site) return result(false, 'No Airport Road handoff here.');
  const late = tickLugbe(c, clock);
  if (late) return late;
  const opt = st.choices.find(x => x.id === choice);
  if (!opt || Math.abs(speed) >= 2.45) return result(false, 'Stop and choose one of the options shown.');
  append(s.contacts, st.contact);
  if (opt.feedback) return {...result(false, opt.feedback, site), stay: true};
  if (opt.next) {
    s.run.step = opt.next;
    if (m.delivery && s.run.deadline == null) s.run.deadline = clock + m.delivery.seconds;
    return result(true, lugbeStep(s).objective + '.', lugbeTarget(s));
  }
  if (m === lugbeWork) {
    s.lastRunDay = c.day;
    s.runs++;
  } else {
    s.done.push(m.id);
    s.next = m.next;
    c.lakefront.respect++;
  }
  if (opt.ending) {
    s.ending = opt.id;
    if (!c.lakefront.story_flags.includes(opt.flag)) c.lakefront.story_flags.push(opt.flag);
    const f = opt.id === 'shared' ? 'cooperative' : 'estate';
    c.lakefront.faction_standing[f] = bound(c.lakefront.faction_standing[f] + 2, -10, 10);
  }
  s.run = null;
  s.failed = null;
  c.energy = Math.max(0, c.energy - m.energy);
  const repaid = Math.min(c.debt ?? 0, Math.floor(m.pay * 0.25));
  c.debt = (c.debt ?? 0) - repaid;
  c.cash += m.pay - repaid;
  c.history.unshift('Day ' + c.day + ' · ' + m.title + ' completed');
  c.history.splice(13);
  return {
    ...result(
      true,
      '₦' + (m.pay - repaid).toLocaleString('en-NG') + ' paid' + (repaid ? ' after debt repayment' : '') + (s.next || opt.ending ? '. New phone message.' : '.')
    ),
    finished: true,
  };
}
