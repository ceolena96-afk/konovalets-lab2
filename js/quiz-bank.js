/* Лабораторна №4, варіант 19. Банк: 15 різних запитань на кожен рівень.
   correct/accepted потрібні перевірці та підсумковому розбору, а не виконанню коду. */
(function (root) {
  'use strict';
  const bank = [];
  function choice(level, id, type, prompt, labels, correct, explanation, code = '') {
    bank.push({ id: level + '-' + id, level, type, prompt, code,
      options: labels.map((text, index) => ({ id: String(index), text })),
      correct: (Array.isArray(correct) ? correct : [correct]).map(String), explanation });
  }
  function written(level, id, type, prompt, code, accepted, explanation) {
    bank.push({ id: level + '-' + id, level, type, prompt, code, accepted,
      sampleAnswer: accepted[0], explanation });
  }
  function matching(level, id, prompt, pairs, explanation) {
    bank.push({ id: level + '-' + id, level, type: 'matching', prompt,
      pairs: pairs.map(([left, right], index) => ({ id: String(index), left, right })), explanation });
  }
  const b = 'beginner';
  choice(b, 1, 'radio', 'Який результат поверне map?', ['Новий масив [2, 4, 6]', 'Число 6', 'Початковий масив [1, 2, 3]', 'undefined'], 0, 'map створює новий масив із результатів callback для кожного елемента.', '[1, 2, 3].map(n => n * 2)');
  choice(b, 2, 'radio', 'Чому дорівнює значення result?', ['2', '3', '[2]', 'undefined'], 0, 'find повертає перший елемент, що задовольняє умову, а не його індекс.', 'const result = [1, 2, 4].find(n => n % 2 === 0);');
  choice(b, 3, 'checkbox', 'Оберіть усі методи, які змінюють сам масив.', ['push()', 'pop()', 'map()', 'filter()'], [0, 1], 'push додає елементи, pop видаляє останній. map і filter повертають нові масиви.');
  choice(b, 4, 'checkbox', 'Які значення залишаться після фільтрації? Оберіть усі.', ['2', '4', '1', '3'], [0, 1], 'filter залишає елементи, для яких callback повертає true.', '[1, 2, 3, 4].filter(n => n % 2 === 0)');
  choice(b, 5, 'select', 'Що повертає forEach після обходу масиву?', ['undefined', 'Новий масив', 'Останній елемент', 'Кількість елементів'], 0, 'forEach призначений для дій під час обходу; його результат завжди undefined.');
  choice(b, 6, 'select', 'Яке значення отримає sum?', ['6', '5', '123', '0'], 0, 'reduce накопичує 0 + 1 + 2 + 3.', 'const sum = [1, 2, 3].reduce((acc, n) => acc + n, 0);');
  written(b, 7, 'code', 'Введіть лише вираз із map та стрілковим callback n, що подвоює елементи nums. Використайте n * 2 або 2 * n.', 'const nums = [2, 4, 6];', ['nums.map(n => n * 2)', 'nums.map(n => 2 * n)'], 'map застосовує множення до кожного елемента без зміни nums.');
  written(b, 8, 'code', 'Введіть лише вираз із filter і стрілковим callback n, який залишає числа, строго більші за 3. Умова: n > 3 або 3 < n.', 'const nums = [1, 3, 5, 7];', ['nums.filter(n => n > 3)', 'nums.filter(n => 3 < n)'], 'Умова строгого порівняння виключає число 3.');
  written(b, 9, 'code', 'Введіть лише виклик методу push, який додає число 9 в кінець nums.', 'const nums = [1, 2];', ['nums.push(9)'], 'push змінює nums і повертає нову довжину масиву.');
  matching(b, 10, 'Зіставте метод із його призначенням.', [['map', 'Перетворити кожен елемент'], ['filter', 'Відібрати елементи за умовою'], ['find', 'Знайти перший відповідний елемент']], 'map перетворює, filter відбирає, find припиняє пошук на першому збігу.');
  matching(b, 11, 'Зіставте метод із місцем додавання або видалення.', [['push', 'Додати в кінець'], ['shift', 'Видалити з початку'], ['unshift', 'Додати на початок']], 'Назви методів допомагають розрізняти операції на початку та в кінці масиву.');
  written(b, 12, 'blank', 'Впишіть лише назву методу замість ____, щоб отримати довжини рядків.', "['Київ', 'Львів'].____(word => word.length)", ['map'], 'map поверне масив числових довжин рядків.');
  written(b, 13, 'blank', 'Впишіть лише назву властивості замість ____, щоб дізнатися кількість елементів.', 'const count = [10, 20, 30].____;', ['length'], 'length — властивість масиву, тому дужки виклику не потрібні.');
  written(b, 14, 'debug', 'Виправте вираз: потрібен масив подвоєних чисел, а не undefined. Введіть лише вираз, замінивши forEach на потрібний метод; callback залиште n => n * 2.', 'nums.forEach(n => n * 2)', ['nums.map(n => n * 2)'], 'forEach не збирає результати callback; для цього використовують map.');
  written(b, 15, 'debug', 'Виправте вираз: потрібні всі додатні числа. Введіть лише вираз, замінивши find на потрібний метод; callback залиште n => n > 0.', 'nums.find(n => n > 0)', ['nums.filter(n => n > 0)'], 'find повертає один елемент, filter — масив усіх збігів.');
  const m = 'intermediate';
  choice(m, 1, 'radio', 'Який результат числового сортування?', ['[2, 10, 30]', '[10, 2, 30]', '[30, 10, 2]', 'undefined'], 0, 'Компаратор a - b сортує числа за зростанням.', '[10, 2, 30].sort((a, b) => a - b)');
  choice(m, 2, 'radio', 'Що поверне find, коли відповідного елемента немає?', ['undefined', 'null', '-1', '[]'], 0, 'find повертає undefined без збігів; findIndex натомість повертає -1.', '[1, 3, 5].find(n => n % 2 === 0)');
  choice(m, 3, 'checkbox', 'Оберіть усі вирази, що створюють новий зовнішній масив, не змінюючи порядок у nums.', ['nums.slice()', '[...nums]', 'nums.sort()', 'nums.reverse()'], [0, 1], 'slice і spread створюють поверхневі копії. sort і reverse змінюють початковий масив.');
  choice(m, 4, 'checkbox', 'Оберіть усі істинні твердження про цей callback.', ['Він повертає булеве значення', 'Елементи з price = 10 залишаються', 'Він змінює price кожного товару', 'filter повертає перший товар'], [0, 1], 'Порівняння >= повертає boolean та включає межу 10; filter не змінює товари.', 'products.filter(item => item.price >= 10)');
  choice(m, 5, 'select', 'Який результат дає ланцюжок?', ['[6, 8]', '[2, 4]', '[4, 6, 8]', '14'], 0, 'Спершу filter залишить [3, 4], потім map подвоїть їх.', '[1, 2, 3, 4].filter(n => n > 2).map(n => n * 2)');
  choice(m, 6, 'select', 'Що поверне every для цього масиву?', ['false', 'true', '0', 'undefined'], 0, 'every вимагає, щоб умова виконувалася для всіх; число 0 її порушує.', '[2, 0, 4].every(n => n > 0)');
  written(m, 7, 'code', 'Введіть лише вираз reduce для суми nums. Стрілковий callback з параметрами acc, n; початкове значення 0. Використайте acc + n або n + acc.', 'const nums = [5, 8, 2];', ['nums.reduce((acc, n) => acc + n, 0)', 'nums.reduce((acc, n) => n + acc, 0)'], 'Початковий 0 робить суму визначеною навіть для порожнього масиву.');
  written(m, 8, 'code', 'Введіть лише вираз: копія nums через spread, потім sort зі стрілковим компаратором (a, b) => a - b.', 'const nums = [9, 2, 11];', ['[...nums].sort((a, b) => a - b)'], 'Копія ізолює зміни sort від початкового nums.');
  written(m, 9, 'code', 'Введіть лише вираз find зі стрілковим callback item, який шукає item.id === 7 (допускається 7 === item.id).', 'const items = [{id: 2}, {id: 7}];', ['items.find(item => item.id === 7)', 'items.find(item => 7 === item.id)'], 'find поверне посилання на об’єкт із потрібним id.');
  matching(m, 10, 'Зіставте метод із результатом, коли збігів немає.', [['find', 'undefined'], ['findIndex', '-1'], ['filter', 'Порожній масив']], 'Методи мають різні типи результату, тому й відсутність збігів позначають по-різному.');
  matching(m, 11, 'Зіставте вираз із результатом.', [['[1, 2].some(n => n > 1)', 'true'], ['[1, 2].every(n => n > 1)', 'false'], ['[1, 2].reduce((s, n) => s + n, 0)', '3']], 'some перевіряє хоча б один елемент, every — усі, reduce накопичує суму.');
  written(m, 12, 'blank', 'Впишіть лише початкове числове значення замість ____, щоб отримати добуток 24.', '[2, 3, 4].reduce((product, n) => product * n, ____) ', ['1'], 'Одиниця — нейтральний елемент множення; нуль обнулить результат.');
  written(m, 13, 'blank', 'Впишіть лише назву методу, який поверне true, якщо є хоча б одне від’ємне число.', 'nums.____(n => n < 0)', ['some'], 'some завершує перевірку після першого істинного результату callback.');
  written(m, 14, 'debug', 'У блочному callback пропущено return. Введіть увесь виправлений вираз із return або використайте стислий стрілковий callback n => n * 3.', 'nums.map(n => { n * 3; })', ['nums.map(n => { return n * 3; })', 'nums.map(n => { return n * 3 })', 'nums.map(n => n * 3)'], 'Блок зі фігурними дужками потребує явного return, інакше map збере undefined.');
  written(m, 15, 'debug', 'Виправте лексикографічне сортування на числове за зростанням. Введіть лише nums.sort зі стрілковим компаратором (a, b) => a - b.', 'nums.sort()', ['nums.sort((a, b) => a - b)'], 'Без компаратора sort порівнює рядкові подання чисел.');
  const a = 'advanced';
  choice(a, 1, 'radio', 'Скільки разів map викличе callback для розрідженого масиву?', ['1', '3', '0', '2'], 0, 'map пропускає порожні слоти, але зберігає довжину та розрідженість результату.', 'const nums = [ , 5, , ];\nnums.map(n => n * 2);');
  choice(a, 2, 'radio', 'Який результат після зміни об’єкта у поверхневій копії?', ['9', '1', 'undefined', 'Помилка'], 0, 'Spread копіює зовнішній масив, але обидва масиви посилаються на той самий вкладений об’єкт.', 'const original = [{ value: 1 }];\nconst copy = [...original];\ncopy[0].value = 9;\noriginal[0].value;');
  choice(a, 3, 'checkbox', 'Які твердження про порожній масив істинні?', ['[].every(Boolean) повертає true', '[].some(Boolean) повертає false', '[].reduce((a, b) => a + b) повертає 0', '[].map(Boolean) повертає undefined'], [0, 1], 'Для порожнього масиву every істинний, some хибний. reduce без початкового значення кидає TypeError; map повертає [].');
  choice(a, 4, 'checkbox', 'Оберіть усі правдиві твердження щодо результатів.', ['includes знаходить NaN', 'indexOf не знаходить NaN', 'indexOf знаходить NaN за індексом 0', 'includes повертає індекс'], [0, 1], 'includes застосовує SameValueZero, де NaN збігається із NaN; indexOf використовує строге порівняння.', 'const values = [NaN];');
  choice(a, 5, 'select', 'Який результат flatMap?', ['[1, 10, 2, 20]', '[[1, 10], [2, 20]]', '[11, 22]', '[1, 2]'], 0, 'flatMap виконує map і вирівнює один рівень вкладеності.', '[1, 2].flatMap(n => [n, n * 10])');
  choice(a, 6, 'select', 'Яким буде результат обчислення?', ['6', '9', '3', 'TypeError'], 0, 'reduce без initialValue починає з елемента 1; callback виконується для 2 і 3.', '[1, 2, 3].reduce((acc, n) => acc + n)');
  written(a, 7, 'code', 'Введіть лише ланцюжок: filter зі стрілковим callback n => n > 0, потім reduce із (sum, n) => sum + n та initialValue 0. Допускається n + sum.', 'const nums = [-2, 5, 0, 7];', ['nums.filter(n => n > 0).reduce((sum, n) => sum + n, 0)', 'nums.filter(n => n > 0).reduce((sum, n) => n + sum, 0)'], 'Фільтрація відсікає недодатні числа, а reduce обчислює суму залишку.');
  written(a, 8, 'code', 'Введіть лише вираз map, що створює для кожного item новий об’єкт через spread і замінює active на true. Стрілковий callback: item => ({ ...item, active: true }).', 'const items = [{id: 1, active: false}];', ['items.map(item => ({ ...item, active: true }))'], 'Новий зовнішній масив і нові об’єкти не змінюють початкові items; пізніша властивість перекриває active зі spread.');
  written(a, 9, 'code', 'Введіть лише flatMap із callback row => row.values, щоб зібрати values в один масив.', 'const rows = [{values: [1, 2]}, {values: [3]}];', ['rows.flatMap(row => row.values)'], 'flatMap вирівнює масиви values рівно на один рівень.');
  matching(a, 10, 'Зіставте операцію з її поведінкою для порожніх слотів (звичайні масиви).', [['map', 'Пропускає слот; зберігає його в результаті'], ['filter', 'Пропускає слот; ущільнює результат'], ['spread [...array]', 'Перетворює слот на undefined']], 'map і filter не викликають callback для порожніх слотів; ітератор spread читає їх як undefined.');
  matching(a, 11, 'Зіставте вираз зі складністю проходу в найгіршому випадку для n елементів (callback O(1)).', [['array.find(test)', 'O(n)'], ['array.map(x => array.find(test))', 'O(n²)'], ['array[0]', 'O(1)']], 'Вкладений повний пошук усередині map може виконати n × n перевірок.');
  written(a, 12, 'blank', 'Впишіть лише оператор для сортування чисел за спаданням у наведеному компараторі.', 'nums.sort((a, b) => b ____ a)', ['-'], 'Різниця b - a ставить більше число перед меншим.');
  written(a, 13, 'blank', 'Впишіть лише літерал початкового значення, щоб reduce повернув 0 навіть для порожнього масиву.', 'nums.reduce((sum, {price}) => sum + price, ____) ', ['0'], 'Початковий 0 також визначає числовий тип акумулятора.');
  written(a, 14, 'debug', 'Виправте стрілковий callback: він має повертати літерал об’єкта. Введіть лише вираз items.map(item => ({ id: item.id })).', 'items.map(item => { id: item.id })', ['items.map(item => ({ id: item.id }))'], 'Без круглих дужок фігурні дужки сприймаються як тіло функції, а id: — як мітка.');
  written(a, 15, 'debug', 'Виправте callback reduce: він має повертати акумулятор. Введіть увесь вираз із return acc + n у блоці або скорочений (acc, n) => acc + n; initialValue 0.', 'nums.reduce((acc, n) => { acc + n; }, 0)', ['nums.reduce((acc, n) => { return acc + n; }, 0)', 'nums.reduce((acc, n) => { return acc + n }, 0)', 'nums.reduce((acc, n) => acc + n, 0)'], 'Callback без return передає undefined у наступну ітерацію замість суми.');
  const api = { bank, levels: { beginner: 'Початковий', intermediate: 'Середній', advanced: 'Складний' } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ArrayQuizBank = api;
})(typeof window !== 'undefined' ? window : globalThis);
