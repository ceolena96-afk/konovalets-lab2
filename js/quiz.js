/* Лабораторна №4: DOM, події, класи, наслідування, форми та localStorage.
   Введений код НЕ виконується: перевірка порівнює лексеми з оголошеними форматами.
   Файл також експортує чисту логіку для Node без DOM і сторонніх бібліотек. */
(function (root) {
  'use strict';
  const source = typeof module !== 'undefined' && module.exports ? require('./quiz-bank.js') : root.ArrayQuizBank;
  const { bank, levels } = source;
  const TYPES = ['radio', 'checkbox', 'select', 'code', 'matching', 'blank', 'debug'];
  const TYPE_LABELS = { radio: 'Одна відповідь', checkbox: 'Кілька відповідей — оберіть усі правильні', select: 'Вибір зі списку', code: 'Написання коду', matching: 'Встановлення відповідності', blank: 'Заповнення пропуску', debug: 'Виправлення помилки' };
  const STORAGE_KEY = 'konovalets.lab4.arrayQuiz.history.v1';

  // Fisher–Yates: копія зберігає вихідний банк незмінним.
  function shuffle(values, random = Math.random) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function sampleQuestions(level, random = Math.random) {
    const pool = bank.filter(question => question.level === level);
    if (pool.length < 10) throw new Error('Невідомий рівень або замалий банк.');
    const chosen = TYPES.map(type => {
      const candidates = pool.filter(question => question.type === type);
      if (!candidates.length) throw new Error('У банку відсутній тип: ' + type);
      return shuffle(candidates, random)[0];
    });
    const ids = new Set(chosen.map(question => question.id));
    return shuffle([...chosen, ...shuffle(pool.filter(question => !ids.has(question.id)), random).slice(0, 3)], random);
  }

  /* Лексичне порівняння відрізняє ++ від + + та не видаляє пробіли всередині
     рядків. Підтримує пробіли, кінцеву ;, зовнішні дужки, (n) => замість n =>.
     Оператори й літерали залишаються значущими. */
  function codeTokens(value) {
    if (typeof value !== 'string') return null;
    const tokens = [];
    const pattern = /\s+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(?:\d+(?:\.\d+)?)|(?:[$\p{L}_][$\p{L}\p{N}_]*)|(?:===|!==|=>|\.\.\.|==|!=|<=|>=|\+\+|--|&&|\|\||\?\?|\*\*|\+=|-=|\*=|\/=)|[()[\]{}.,;:+*\/%<>=!?&|^-]/uy;
    let position = 0;
    while (position < value.length) {
      pattern.lastIndex = position;
      const match = pattern.exec(value);
      if (!match) return null;
      position = pattern.lastIndex;
      if (!/^\s+$/.test(match[0])) tokens.push(match[0]);
    }
    if (tokens[tokens.length - 1] === ';') tokens.pop();
    // Забираємо лише дужки, які охоплюють цілий вираз.
    while (tokens[0] === '(' && tokens[tokens.length - 1] === ')') {
      let depth = 0;
      let wraps = true;
      for (let index = 0; index < tokens.length - 1; index += 1) {
        if (tokens[index] === '(') depth += 1;
        if (tokens[index] === ')') depth -= 1;
        if (depth === 0) { wraps = false; break; }
      }
      if (!wraps) break;
      tokens.shift(); tokens.pop();
    }
    for (let index = tokens.length - 5; index >= 0; index -= 1) {
      if (tokens[index] === '(' && /^[$\p{L}_][$\p{L}\p{N}_]*$/u.test(tokens[index + 1]) && tokens[index + 2] === ')' && tokens[index + 3] === '=>') tokens.splice(index, 3, tokens[index + 1]);
    }
    return tokens;
  }
  function sameCode(actual, expected) {
    const left = codeTokens(actual);
    const right = codeTokens(expected);
    return left !== null && right !== null && JSON.stringify(left) === JSON.stringify(right);
  }
  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }
  function labelFor(input, text) {
    const label = element('label', 'field-label', text);
    label.htmlFor = input.id;
    return label;
  }
  class Question {
    constructor(data, random = Math.random) {
      this.data = data;
      this.answer = null;
      this.options = data.options ? shuffle(data.options, random) : [];
    }
    isAnswered() { return typeof this.answer === 'string' && this.answer.trim().length > 0; }
    isCorrect() { return false; }
    answerText() { return this.answer === null ? 'Немає відповіді' : String(this.answer); }
    correctText() { return this.data.sampleAnswer || ''; }
    render(host, onChange) {
      const fieldset = element('fieldset', 'quiz-question');
      const legend = element('legend', '', this.data.prompt);
      legend.id = 'current-question'; legend.tabIndex = -1;
      fieldset.append(legend);
      if (this.data.code) fieldset.append(element('pre', 'quiz-code', this.data.code));
      this.renderControl(fieldset, onChange);
      host.replaceChildren(element('p', 'quiz-type', TYPE_LABELS[this.data.type]), fieldset);
    }
  }
  class RadioQuestion extends Question {
    isAnswered() { return this.options.some(option => option.id === this.answer); }
    isCorrect() { return this.isAnswered() && this.answer === this.data.correct[0]; }
    answerText() { return this.options.find(option => option.id === this.answer)?.text || 'Немає відповіді'; }
    correctText() { return this.data.options.find(option => option.id === this.data.correct[0]).text; }
    renderControl(fieldset, onChange) {
      const choices = element('div', 'quiz-options');
      this.options.forEach(option => {
        const label = element('label', 'quiz-choice');
        const input = element('input');
        input.type = 'radio'; input.name = 'answer'; input.value = option.id;
        input.checked = this.answer === option.id;
        label.append(input, element('span', '', option.text)); choices.append(label);
      });
      // Делегування: один слухач для всіх radio/checkbox у контейнері.
      choices.addEventListener('change', event => { this.answer = event.target.value; onChange(); });
      fieldset.append(choices);
    }
  }
  class CheckboxQuestion extends RadioQuestion {
    constructor(data, random) { super(data, random); this.answer = []; }
    isAnswered() { return Array.isArray(this.answer) && this.answer.length > 0 && this.answer.every(id => this.options.some(option => option.id === id)); }
    isCorrect() {
      const actual = [...new Set(this.answer)].sort();
      return this.isAnswered() && JSON.stringify(actual) === JSON.stringify([...this.data.correct].sort());
    }
    answerText() { return this.answer.length ? this.options.filter(option => this.answer.includes(option.id)).map(option => option.text).join('; ') : 'Немає відповіді'; }
    correctText() { return this.data.options.filter(option => this.data.correct.includes(option.id)).map(option => option.text).join('; '); }
    renderControl(fieldset, onChange) {
      const choices = element('div', 'quiz-options');
      this.options.forEach(option => {
        const label = element('label', 'quiz-choice');
        const input = element('input'); input.type = 'checkbox'; input.name = 'answer'; input.value = option.id;
        input.checked = this.answer.includes(option.id);
        label.append(input, element('span', '', option.text)); choices.append(label);
      });
      choices.addEventListener('change', () => { this.answer = [...choices.querySelectorAll('input:checked')].map(input => input.value); onChange(); });
      fieldset.append(choices);
    }
  }
  class SelectQuestion extends RadioQuestion {
    renderControl(fieldset, onChange) {
      const select = element('select'); select.id = 'question-select'; select.name = 'answer';
      select.append(new Option('Оберіть відповідь', ''));
      this.options.forEach(option => select.append(new Option(option.text, option.id)));
      select.value = this.answer ?? '';
      select.addEventListener('change', () => { this.answer = select.value; onChange(); });
      fieldset.append(labelFor(select, 'Ваша відповідь'), select);
    }
  }
  class CodeQuestion extends Question {
    isCorrect() { return this.isAnswered() && this.data.accepted.some(expected => sameCode(this.answer, expected)); }
    renderControl(fieldset, onChange) {
      const input = element('textarea', 'quiz-written'); input.id = 'question-code'; input.name = 'answer';
      input.spellcheck = false; input.maxLength = 2000; input.value = this.answer || '';
      input.setAttribute('aria-describedby', 'code-format code-status');
      const hint = element('p', 'field-hint', 'Дотримуйтеся формату в умові. Пробіли, кінцева крапка з комою, зовнішні дужки та дужки навколо одного параметра callback не впливають на перевірку.');
      hint.id = 'code-format';
      const status = element('p', 'quiz-check-status'); status.id = 'code-status'; status.setAttribute('aria-live', 'polite');
      const update = () => {
        status.textContent = !this.isAnswered() ? 'Перевірка з’явиться під час введення.' : this.isCorrect() ? 'Вираз відповідає умові.' : 'Вираз ще не відповідає формату або умові. Перевірте метод, оператори та параметри.';
        status.dataset.correct = String(this.isCorrect());
      };
      input.addEventListener('input', () => { this.answer = input.value; update(); onChange(); });
      update(); fieldset.append(labelFor(input, 'Ваш виправлений вираз / код'), input, hint, status);
    }
  }
  class BlankQuestion extends Question {
    isCorrect() { return this.isAnswered() && this.data.accepted.includes(this.answer.trim()); }
    renderControl(fieldset, onChange) {
      const input = element('input'); input.id = 'question-blank'; input.name = 'answer'; input.type = 'text';
      input.maxLength = 80; input.autocomplete = 'off'; input.spellcheck = false; input.value = this.answer || '';
      input.addEventListener('input', () => { this.answer = input.value; onChange(); });
      fieldset.append(labelFor(input, 'Значення замість пропуску'), input);
    }
  }
  class DebugQuestion extends CodeQuestion {}
  class MatchingQuestion extends Question {
    constructor(data, random) { super(data, random); this.answer = {}; this.tokens = shuffle(data.pairs, random); }
    setMatch(rowId, tokenId) {
      if (!this.data.pairs.some(pair => pair.id === rowId) || (tokenId !== '' && !this.tokens.some(pair => pair.id === tokenId))) return false;
      Object.keys(this.answer).forEach(key => { if (key !== rowId && this.answer[key] === tokenId) delete this.answer[key]; });
      if (tokenId) this.answer[rowId] = tokenId; else delete this.answer[rowId];
      return true;
    }
    isAnswered() { return this.data.pairs.every(pair => this.tokens.some(token => token.id === this.answer[pair.id])) && new Set(Object.values(this.answer)).size === this.data.pairs.length; }
    isCorrect() { return this.isAnswered() && this.data.pairs.every(pair => this.answer[pair.id] === pair.id); }
    answerText() { return this.data.pairs.map(pair => pair.left + ' → ' + (this.tokens.find(token => token.id === this.answer[pair.id])?.right || 'не обрано')).join('\n'); }
    correctText() { return this.data.pairs.map(pair => pair.left + ' → ' + pair.right).join('\n'); }
    renderControl(fieldset, onChange) {
      const hint = element('p', 'field-hint', 'Перетягніть картки до рядків або скористайтеся списками з клавіатури чи телефона. Кожну відповідь можна використати один раз: повторний вибір перенесе її з попереднього рядка.');
      fieldset.append(hint);
      const tokenHost = element('div', 'quiz-tokens');
      const rows = element('div');
      const selects = new Map();
      const sync = () => {
        selects.forEach((select, rowId) => { select.value = this.answer[rowId] || ''; });
        [...tokenHost.children].forEach(token => { token.dataset.used = String(Object.values(this.answer).includes(token.dataset.token)); });
      };
      this.tokens.forEach(token => {
        const card = element('span', 'quiz-token', token.right); card.draggable = true; card.dataset.token = token.id;
        card.addEventListener('dragstart', event => { event.dataTransfer.setData('text/plain', this.data.id + ':' + token.id); event.dataTransfer.effectAllowed = 'move'; });
        tokenHost.append(card);
      });
      this.data.pairs.forEach(pair => {
        const row = element('div', 'quiz-match-row'); const select = element('select');
        select.id = 'match-' + pair.id; select.name = 'match-' + pair.id;
        select.append(new Option('Оберіть відповідність', ''));
        this.tokens.forEach(token => select.append(new Option(token.right, token.id)));
        selects.set(pair.id, select);
        select.addEventListener('change', () => { this.setMatch(pair.id, select.value); sync(); onChange(); });
        row.addEventListener('dragover', event => { event.preventDefault(); row.dataset.dragover = 'true'; event.dataTransfer.dropEffect = 'move'; });
        row.addEventListener('dragleave', () => { delete row.dataset.dragover; });
        row.addEventListener('drop', event => {
          event.preventDefault(); delete row.dataset.dragover;
          const value = event.dataTransfer.getData('text/plain'); const prefix = this.data.id + ':';
          if (!value.startsWith(prefix)) return;
          if (this.setMatch(pair.id, value.slice(prefix.length))) { sync(); onChange(); }
        });
        row.append(labelFor(select, pair.left), select); rows.append(row);
      });
      sync(); fieldset.append(tokenHost, rows);
    }
  }
  const CLASS_BY_TYPE = { radio: RadioQuestion, checkbox: CheckboxQuestion, select: SelectQuestion, code: CodeQuestion, blank: BlankQuestion, debug: DebugQuestion, matching: MatchingQuestion };
  class Quiz {
    constructor(level, participant, random = Math.random) {
      this.level = level; this.participant = { ...participant }; this.index = 0;
      this.questions = sampleQuestions(level, random).map(data => Quiz.createQuestion(data, random));
    }
    static createQuestion(data, random = Math.random) { return new CLASS_BY_TYPE[data.type](data, random); }
    get current() { return this.questions[this.index]; }
    answeredCount() { return this.questions.filter(question => question.isAnswered()).length; }
    score() { return this.questions.reduce((sum, question) => sum + Number(question.isCorrect()), 0); }
    next() { if (!this.current.isAnswered()) return false; if (this.index < this.questions.length - 1) this.index += 1; return true; }
    previous() { if (this.index > 0) this.index -= 1; }
    summary() { return { name: this.participant.name, group: this.participant.group, level: this.level, score: this.score(), date: new Date().toISOString() }; }
  }

  function validRecord(record) {
    return record && typeof record === 'object' && typeof record.name === 'string' && record.name.trim().replace(/\s/g, '').length >= 2 && record.name.length <= 80 && typeof record.group === 'string' && record.group.trim().length > 0 && record.group.length <= 30 && Object.hasOwn(levels, record.level) && Number.isInteger(record.score) && record.score >= 0 && record.score <= 10 && typeof record.date === 'string' && Number.isFinite(Date.parse(record.date));
  }
  // var свідомо ізольовано у функції адаптера старого формату: має function scope.
  function legacyHistoryArray(parsed) {
    var records = Array.isArray(parsed) ? parsed : [];
    return records;
  }
  class AttemptHistory {
    constructor(storage) { this.storage = storage; this.available = Boolean(storage); this.corrupt = false; this.records = []; this.read(); }
    read() {
      if (!this.available) return;
      try {
        const raw = this.storage.getItem(STORAGE_KEY);
        if (raw === null) return;
        const parsed = JSON.parse(raw);
        const records = legacyHistoryArray(parsed);
        this.corrupt = !Array.isArray(parsed) || records.some(record => !validRecord(record));
        this.records = records.filter(validRecord).map(({ name, group, level, score, date }) => ({ name, group, level, score, date })).sort((left, right) => Date.parse(right.date) - Date.parse(left.date)).slice(0, 20);
      } catch (error) { if (error instanceof SyntaxError) this.corrupt = true; else this.available = false; }
    }
    add(record) {
      if (!validRecord(record)) return false;
      this.records = [record, ...this.records].slice(0, 20);
      if (!this.available) return false;
      try { this.storage.setItem(STORAGE_KEY, JSON.stringify(this.records)); this.corrupt = false; return true; }
      catch { this.available = false; return false; }
    }
    clear() {
      if (!this.available) { this.records = []; return false; }
      try { this.storage.removeItem(STORAGE_KEY); this.records = []; this.corrupt = false; return true; }
      catch { this.available = false; return false; }
    }
  }

  function boot() {
    const get = id => document.getElementById(id);
    if (!get('setup-form')) return;
    let storage;
    try { storage = root.localStorage; } catch { storage = null; }
    const history = new AttemptHistory(storage);
    let quiz = null;
    let finished = false;
    const setup = get('setup-form'); const nameInput = get('participant-name'); const groupInput = get('participant-group');
    function validateParticipant() {
      const nameValid = nameInput.value.replace(/\s/g, '').length >= 2;
      const groupValid = groupInput.value.trim().length > 0;
      nameInput.setCustomValidity(nameValid ? '' : 'Введіть ім’я: щонайменше два непробільні символи.');
      groupInput.setCustomValidity(groupValid ? '' : 'Введіть назву вашої групи.');
      get('name-error').textContent = nameValid ? '' : nameInput.validationMessage;
      get('group-error').textContent = groupValid ? '' : groupInput.validationMessage;
      nameInput.setAttribute('aria-invalid', String(!nameValid)); groupInput.setAttribute('aria-invalid', String(!groupValid));
      return nameValid && groupValid;
    }
    [nameInput, groupInput].forEach(input => {
      input.addEventListener('input', validateParticipant);
      input.addEventListener('invalid', () => { get(input === nameInput ? 'name-error' : 'group-error').textContent = input.validationMessage; });
    });
    function renderHistory() {
      const list = get('history-list'); list.replaceChildren();
      history.records.slice(0, 5).forEach(record => {
        const item = element('li');
        item.append(element('strong', '', record.name + ' · ' + record.group), element('span', '', ' — ' + record.score + '/10'), element('small', '', levels[record.level] + ' · ' + new Date(record.date).toLocaleString('uk-UA')));
        list.append(item);
      });
      get('history-status').textContent = !history.available ? 'Локальне сховище недоступне. Спроби цього сеансу можуть відображатися нижче, але не збережуться після закриття сторінки.' : history.corrupt ? 'Пошкоджені записи історії пропущено. Коректні спроби, якщо вони є, наведено нижче.' : history.records.length ? 'Результати збережено на цьому пристрої.' : 'Збережених спроб поки немає. Завершіть перший тест, щоб побачити свій прогрес.';
      get('clear-history-button').disabled = !history.records.length && !history.corrupt;
    }
    function updateProgress() {
      const count = quiz.answeredCount();
      get('answered-counter').textContent = 'Заповнено: ' + count + ' / 10';
      get('quiz-progress').setAttribute('aria-valuenow', String(count));
      get('quiz-progress-fill').style.width = count * 10 + '%';
      get('answer-error').textContent = '';
    }
    function renderQuestion(focus = true) {
      get('question-counter').textContent = 'Запитання ' + (quiz.index + 1) + ' / 10';
      quiz.current.render(get('question-host'), updateProgress);
      get('previous-button').disabled = quiz.index === 0;
      get('next-button').textContent = quiz.index === 9 ? 'Завершити тест' : 'Далі →';
      updateProgress();
      if (focus) get('current-question').focus();
    }
    setup.addEventListener('submit', event => {
      event.preventDefault();
      if (!validateParticipant() || !setup.reportValidity()) return;
      quiz = new Quiz(get('difficulty').value, { name: nameInput.value.trim(), group: groupInput.value.trim() }); finished = false;
      get('setup-panel').hidden = true; get('results-panel').hidden = true; get('quiz-panel').hidden = false;
      get('attempt-label').textContent = quiz.participant.name + ' · ' + quiz.participant.group + ' · ' + levels[quiz.level];
      renderQuestion();
    });
    get('previous-button').addEventListener('click', () => { if (quiz && !finished) { quiz.previous(); renderQuestion(); } });
    get('answer-form').addEventListener('submit', event => {
      event.preventDefault(); if (!quiz || finished) return;
      if (!quiz.current.isAnswered()) {
        get('answer-error').textContent = quiz.current.data.type === 'matching' ? 'Установіть усі відповідності перед продовженням.' : 'Дайте відповідь на це запитання перед продовженням.';
        get('question-host').querySelector('input, select, textarea')?.focus(); return;
      }
      if (quiz.index < 9) { quiz.next(); renderQuestion(); return; }
      if (quiz.answeredCount() !== 10) { quiz.index = quiz.questions.findIndex(question => !question.isAnswered()); renderQuestion(); return; }
      finished = true; renderResults();
    });
    function renderResults() {
      get('quiz-panel').hidden = true; get('results-panel').hidden = false;
      const score = quiz.score();
      get('result-person').textContent = quiz.participant.name + ' · ' + quiz.participant.group + ' · ' + levels[quiz.level];
      get('result-score').textContent = score + ' / 10'; get('result-percentage').textContent = score * 10 + '% правильних відповідей';
      get('result-message').textContent = score >= 8 ? 'Упевнене володіння методами масивів. Пояснення допоможуть закріпити нюанси.' : score >= 5 ? 'Основа є. Перегляньте помилки й спробуйте ще один набір.' : 'Почніть із пояснень: вони показують, як працює кожен метод.';
      const saved = history.add(quiz.summary());
      get('save-status').textContent = saved ? 'Підсумок додано до локальної історії.' : 'Результат обчислено. Зберегти його в браузері не вдалося; він доступний на цій сторінці.';
      const review = get('review-list'); review.replaceChildren();
      quiz.questions.forEach((question, index) => {
        const correct = question.isCorrect(); const item = element('article', 'quiz-review-item'); item.dataset.correct = String(correct);
        item.append(element('p', 'quiz-type', (correct ? 'Правильно' : 'Потребує уваги') + ' · ' + Number(correct) + ' / 1 бал'), element('h3', '', (index + 1) + '. ' + question.data.prompt));
        if (question.data.code) item.append(element('pre', 'quiz-code', question.data.code));
        const actual = element('p'); actual.append(element('strong', '', 'Ваша відповідь: '), element('span', 'quiz-answer-value', question.answerText()));
        const expected = element('p'); expected.append(element('strong', '', 'Правильна відповідь: '), element('span', 'quiz-answer-value', question.correctText()));
        item.append(actual, expected, element('p', '', question.data.explanation)); review.append(item);
      });
      renderHistory(); get('results-title').focus();
    }
    get('restart-button').addEventListener('click', () => {
      get('results-panel').hidden = true; get('setup-panel').hidden = false; quiz = null;
      get('difficulty').focus();
    });
    get('clear-history-button').addEventListener('click', () => {
      const cleared = history.clear(); renderHistory();
      if (!cleared) get('history-status').textContent = 'Не вдалося видалити історію зі сховища браузера. Перевірте дозвіл на локальні дані.';
    });
    get('start-button').disabled = false;
    renderHistory();
  }
  const api = { Question, RadioQuestion, CheckboxQuestion, SelectQuestion, CodeQuestion, MatchingQuestion, BlankQuestion, DebugQuestion, Quiz, AttemptHistory, STORAGE_KEY, TYPES, shuffle, sampleQuestions, codeTokens, sameCode, validRecord };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ArrayQuiz = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
