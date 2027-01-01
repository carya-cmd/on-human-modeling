/* All decisions, answers and notes stay in the current page. */
'use strict';
(() => {
  const id = name => document.getElementById(name);
  const questions = Array.from(document.querySelectorAll('.question'));
  const notes = Array.from(document.querySelectorAll('.note textarea'));
  const findings = Array.from(document.querySelectorAll('.finding'));
  const selected = q => q.querySelector('input:checked');
  const choice = input => input.parentElement.lastElementChild.textContent;
  const results = id('results');
  let previous = null;
  const reveal = el => {
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'center'});
  };
  function refresh() {
    const count = questions.filter(selected).length;
    id('progress').textContent = count + ' of 4 answered';
    id('status').textContent = '';
    results.hidden = true;
    id('undo').hidden = !previous;
  }
  function invalidate() {
    previous = null;
    refresh();
  }
  questions.forEach(q => q.addEventListener('change', invalidate));
  notes.forEach(t => t.addEventListener('input', () => {
    previous = null;
    id('undo').hidden = true;
  }));
  id('check-results').addEventListener('click', () => {
    const first = questions.find(q => !selected(q));
    if (first) {
      id('status').textContent = 'Choose an answer for question ' + (questions.indexOf(first)+1) + '.';
      reveal(first.querySelector('input'));
      return;
    }
    let count = 0;
    questions.forEach((q, i) => {
      const picked = selected(q);
      const correct = picked.value === q.dataset.key;
      if (correct) count++;
      findings[i].classList.toggle('correct',correct);
      findings[i].querySelector('.judgment').textContent = correct ? 'Correct' : 'Review · You chose ' + picked.value;
    });
    id('total').textContent = count + ' of 4 correct';
    results.hidden = false;
    id('total').focus({preventScroll:true});
    results.scrollIntoView({block:'start'});
  });
  id('restart').addEventListener('click', () => {
    const picked = questions.map(selected).filter(Boolean);
    if (picked.length || notes.some(n => n.value)) {
      previous = {picked, notes:notes.map(n=>n.value)};
    }
    picked.forEach(input => input.checked=false);
    notes.forEach(n=>n.value='');
    refresh();
    reveal(questions[0].querySelector('input'));
  });
  id('undo').addEventListener('click', () => {
    if (!previous) return;
    previous.picked.forEach(input => input.checked = true);
    notes.forEach((n,i) => n.value = previous.notes[i]);
    invalidate();
    id('check-results').focus();
  });
  id('print').addEventListener('click', () => window.print());
  id('save').addEventListener('click', () => {
    const rows = [id('headline').textContent, 'On Human Modeling · Alexandra Cary · v2.0.0',
      document.querySelector('link[rel=canonical]').href, ''];
    questions.forEach((q,i) => {
      const answer = selected(q);
      rows.push(q.querySelector('legend').textContent,
        'My answer: ' + (answer ? answer.value + ' · ' + choice(answer) : 'Unanswered'));
      if (i%2) {
        const note = notes[(i-1)/2];
        rows.push(note.previousElementSibling.textContent, note.value, '');
      }
    });
    if (!results.hidden) {
      rows.push(id('total').textContent, id('results').querySelector('.thesis').textContent);
      findings.forEach(f=>rows.push(f.querySelector('h3').textContent, f.lastElementChild.textContent));
    }
    rows.push('', 'Sources and papers');
    document.querySelectorAll('.record a, .reading a.paper').forEach(a=>rows.push(a.textContent, a.href));
    const file = URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=file;
    a.download='on-human-modeling-'+document.body.dataset.case+'-notes.txt';
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(file),30000);
  });
  window.addEventListener('pageshow',e=>{
    if (!e.persisted) refresh();
  });
  refresh();
})();
