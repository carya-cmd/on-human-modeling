/* Deterministic rules for six fictional examples. Times are minutes since 9:50. */
'use strict';
function timeAt(minute) {
  return minute < 10 ? '9:' + (50 + minute) : '10:0' + (minute - 10);
}
function outcome(key, state) {
  switch (key) {
    case 'intervention': {
      const duration = [1, 3, 5][state.delay];
      const end = state.notice + duration;
      const delta = 10 - end;
      const when = delta === 0 ? 'at the cutoff' :
        Math.abs(delta) + (Math.abs(delta) === 1 ? ' minute' : ' minutes') + (delta > 0 ? ' early' : ' late');
      return {
        answer: Number(end >= 10),
        reason: 'The hold arrives at ' + timeAt(end) + ', ' + when + '. ' +
          (delta === 0 ? 'The bank releases the transfer on a tie. ' : '') +
          'With this delay, the last whole minute to act is ' + timeAt(9 - duration) + '.',
        insight: 'A right to intervene lasts only as long as there is time to exercise it.',
        duration, end
      };
    }
    case 'authority': {
      const day = ['Tuesday', 'Thursday'][state.person];
      return {
        answer: state.person,
        reason: 'The patient chose ' + day + '. ' + (state.person === state.advice
          ? 'Both sources agree. Vary only the advice to see whether the authorized booking should change.'
          : 'A shorter wait gives the assistant a reason to recommend a change. The patient still decides.'),
        insight: 'Agreement can hide a failure to distinguish permission from advice.'
      };
    }
    case 'evidence': {
      const saving = 300 * (10 - 8);
      const before = 3000, after = before - saving * state.contract;
      return {
        answer: Number(after < before),
        reason: 'The team saves ' + saving + ' minutes. ' + (state.contract
          ? 'At $1 per minute, the bill falls from $3,000 to $2,400. That saves $600, or 20%.'
          : 'The fixed fee stays at $3,000. The team has ten hours available for other work.'),
        insight: 'A measure of time supports a claim about cost only through a rule that connects the two.'
      };
    }
    case 'association': {
      const grants = {17:4000, 42:8000};
      const paid = [42, 17].map((id, i) => grants[state.match ? [17, 42][i] : id]);
      const wrong = paid.filter((amount, i) => amount !== grants[[42, 17][i]]).length;
      return {
        answer: Number(wrong > 0), paid,
        reason: wrong ? 'Both rows are wrong. Fern receives $4,000 instead of $8,000. Elm gets the extra $4,000. The two errors cancel in the total.' :
          'Matching by ID follows each studio across the reordered rows. Fern gets $8,000 and Elm gets $4,000.',
        insight: 'A total can survive the loss of every association it was meant to summarize.'
      };
    }
    case 'capacity': {
      let available = 1;
      const first = available > 0;
      if (state.lock && first) available--;
      const second = available > 0;
      return {
        answer: Number(!(first && second)), second,
        reason: second ? 'Both checks see one seat before either agent sets it aside. Both can confirm. A check can be accurate when made and obsolete when used.' :
          'The first successful check reserves the seat in the same step. The second agent sees zero seats and cannot confirm.',
        insight: 'Reserving during the check works. A shared register that accepts one claim before anyone confirms can also prevent a second promise.'
      };
    }
    case 'independence': {
      const paths = [[0,0,0],[0,0,1],[0,1,2]][state.source];
      const count = new Set(paths).size;
      return {
        answer: count - 1, paths,
        reason: [
          'All three papers rely on the same person. One mistaken observation would travel into all three reports.',
          'Two papers share one witness. The third heard from a second witness. Three stories carry two accounts.',
          'Each paper heard from a different witness. Three accounts can still share a common error, such as a slow station clock.'
        ][count-1],
        insight: 'Counting distinct observers is a first check. Independence also depends on how each observer came to know.'
      };
    }
    default: throw new Error('Unknown experiment');
  }
}
if (typeof module !== 'undefined') module.exports = { outcome, timeAt };
