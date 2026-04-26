document.addEventListener('DOMContentLoaded', () => {

    const toolRegistry = {
        'text-tab-pane': [],
        'generators-tab-pane': [],
        'converters-tab-pane': [],
        'testers-tab-pane': [],
        'diff-tab-pane': '',
        'sql-tab-pane': [],
        'json-tab-pane': [],
        'http-tab-pane': [],
        'graphics-tab-pane': [],
        'eth-tab-pane': [],
        'btc-tab-pane': [],
    };

    function createToolHTML(cardId, title, content, colClasses = "col-xl-4 col-lg-6 col-md-12") {
        return `
            <div class="${colClasses} mb-4" data-tool-id="${cardId}">
                <div class="card h-100">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start">
                            <h5 class="card-title mb-2">${title}</h5>
                            <button class="btn btn-sm btn-outline-secondary favorite-toggle-btn" data-tool-id="${cardId}">
                                <span class="favorite-star">☆</span>
                            </button>
                        </div>
                        <div id="${cardId}" class="d-flex flex-column flex-grow-1">
                            ${content}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function getCardElements(cardId, ...elementIds) {
        const card = document.getElementById(cardId);
        const elements = {};
        for (const id of elementIds) {
            elements[id] = card.querySelector(`#${id}`);
        }
        return elements;
    }
    
    async function apiCall(url, body, method = 'POST') {
        try {
            const options = {
                method,
                headers: { 'Content-Type': 'application/json' },
            };
            if (body) {
                options.body = JSON.stringify(body);
            }
            const response = await fetch(url, options);
            if (!response.ok) {
                const errorText = await response.text();
                return { error: `HTTP error ${response.status}: ${errorText}`};
            }
            return await response.json();
        } catch (e) {
            return { error: e.message };
        }
    }
    
    // --- Tool Definitions ---

    // 1. Текст
    toolRegistry['text-tab-pane'].push({
        id: 'encoding-fixer-card', title: 'Исправление кодировки (Mojibake)',
        keywords: ['encoding', 'fix', 'mojibake', 'windows-1251', 'utf8', 'кодировка', 'кракозябры'],
        content: `
            <textarea id="encoding-fixer-input" class="form-control mb-2" placeholder="Вставьте текст с неправильной кодировкой..." rows="4"></textarea>
            <div class="mb-2">
                <button data-action="encoding-fix" data-strategy="auto" class="btn btn-primary btn-sm" title="Попробовать угадать правильное исправление">Авто</button>
                <button data-action="encoding-fix" data-strategy="utf8-to-win1251" class="btn btn-secondary btn-sm" title="Исправить 'РїСЂРёРІРµС‚' в 'привет'">UTF-8 → Win-1251</button>
                <button data-action="encoding-fix" data-strategy="win1251-to-utf8" class="btn btn-secondary btn-sm" title="Исправить 'ïðèâåò' в 'привет'">Win-1251 → UTF-8</button>
            </div>
            <div class="modal-btn-container"><pre id="encoding-fixer-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['text-tab-pane'].push({
        id: 'csv-formatter-card', title: 'Форматирование CSV в таблицу',
        keywords: ['csv', 'table', 'format', 'formatter', 'таблица', 'формат'],
        content: `
            <textarea id="csv-format-input" class="form-control mb-2" placeholder="Вставьте CSV данные..." rows="5"></textarea>
            <div class="mb-2">
                <button data-action="csv-format" class="btn btn-primary btn-sm">Отформатировать</button>
            </div>
            <div class="modal-btn-container">
                <div id="csv-format-output" class="table-responsive" style="max-height: 300px; overflow-y: auto;"></div>
            </div>
        `
    });

    toolRegistry['text-tab-pane'].push({
        id: 'case-converter-card', title: 'Конвертер регистра',
        keywords: ['case', 'converter', 'регистр', 'camelcase', 'pascalcase', 'snake_case', 'kebab-case'],
        content: `
            <textarea id="case-converter-input" class="form-control mb-2" placeholder="Введите текст..." rows="3"></textarea>
            <div class="mb-2">
                <button data-action="case-converter-camel" class="btn btn-primary btn-sm">camelCase</button>
                <button data-action="case-converter-pascal" class="btn btn-primary btn-sm">PascalCase</button>
                <button data-action="case-converter-snake" class="btn btn-primary btn-sm">snake_case</button>
                <button data-action="case-converter-kebab" class="btn btn-primary btn-sm">kebab-case</button>
            </div>
            <div class="modal-btn-container"><pre id="case-converter-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['text-tab-pane'].push({
        id: 'highlighter-card', title: 'Подсветка текста',
        keywords: ['highlight', 'text', 'подсветка', 'выделение', 'log', 'лог'],
        content: `
            <textarea id="highlighter-input" class="form-control mb-2" placeholder="Введите текст для подсветки..." rows="5"></textarea>
            <div id="highlighter-mappings" class="mb-2 row g-2"></div>
            <div class="mb-2">
                <button data-action="add-mapping" class="btn btn-secondary btn-sm">Добавить цвет</button>
            </div>
            <div class="d-flex justify-content-between align-items-center mb-2">
                <button data-action="highlight-text" class="btn btn-primary btn-sm">Подсветить</button>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" role="switch" id="highlighter-case-insensitive">
                    <label class="form-check-label" for="highlighter-case-insensitive">Не учитывать регистр</label>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="highlighter-output" class="form-control bg-light flex-grow-1" style="white-space: pre-wrap;"></pre></div>
            <div id="highlighter-chart-container" class="mt-3"></div>
        `,
        colClasses: 'col-xl-8 col-lg-12 col-md-12 mb-8'
    });
    
    // 2. Генераторы
    toolRegistry['generators-tab-pane'].push({
        id: 'uuid-card', title: 'Генератор UUID',
        keywords: ['uuid', 'generator', 'guid', 'ууид', 'гуид', 'id'],
        content: `
            <p class="form-text">Нажмите, чтобы сгенерировать новый UUID v4.</p>
            <div class="mb-2">
                <button data-action="uuid-generate" class="btn btn-primary btn-sm">Сгенерировать UUID</button>
            </div>
            <div class="modal-btn-container"><pre id="uuid-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
    toolRegistry['generators-tab-pane'].push({
        id: 'hmac-card', title: 'HMAC Генератор',
        keywords: ['hmac', 'generator', 'sha1', 'sha256', 'sha512', 'hash', 'хеш'],
        content: `
            <textarea id="hmac-input" class="form-control mb-2" placeholder="Строка для подписи" rows="2"></textarea>
            <input type="text" id="hmac-secret" class="form-control mb-2" placeholder="Секретный ключ">
            <div class="mb-2">
                <button data-action="hmac-sha1" class="btn btn-primary btn-sm">SHA1</button>
                <button data-action="hmac-sha256" class="btn btn-primary btn-sm">SHA256</button>
                <button data-action="hmac-sha512" class="btn btn-primary btn-sm">SHA512</button>
            </div>
            <div class="modal-btn-container"><pre id="hmac-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
     toolRegistry['generators-tab-pane'].push({
        id: 'lorem-ipsum-card', title: 'Генератор Lorem Ipsum',
        keywords: ['lorem', 'ipsum', 'generator', 'text', 'рыба', 'текст'],
        content: `
            <div class="form-text">Сгенерировать "рыбный" текст.</div>
            <div class="input-group my-2">
                <input type="number" id="lorem-length" class="form-control" value="500" min="10">
                <span class="input-group-text">символов</span>
                <button data-action="lorem-generate" class="btn btn-primary">Сгенерировать</button>
            </div>
            <div class="modal-btn-container"><pre id="lorem-output" class="form-control bg-light flex-grow-1" style="white-space: pre-wrap; word-wrap: break-word; min-height: 120px;"></pre></div>
        `
    });
    toolRegistry['generators-tab-pane'].push({
        id: 'hash-card', title: 'Хеши',
        keywords: ['hash', 'md5', 'sha1', 'sha256', 'хеш'],
        content: `
            <input type="text" id="hash-input" class="form-control mb-2" placeholder="Строка для хеширования">
            <div class="mb-2">
                <button data-action="hash-md5" class="btn btn-primary btn-sm">MD5</button>
                <button data-action="hash-sha1" class="btn btn-primary btn-sm">SHA1</button>
                <button data-action="hash-sha256" class="btn btn-primary btn-sm">SHA256</button>
            </div>
            <div class="modal-btn-container"><pre id="hash-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['generators-tab-pane'].push({
        id: 'password-card', title: 'Генератор паролей',
        keywords: ['password', 'generator', 'пароль', 'генератор'],
        content: `
            <div class="form-text">Сгенерируйте надежный пароль.</div>
            <div class="row g-2 my-2">
                <div class="col-md-6">
                    <label for="pass-length" class="form-label">Длина</label>
                    <input type="number" id="pass-length" class="form-control form-control-sm" value="16" min="4" max="128">
                </div>
                <div class="col-md-6 d-flex align-items-end">
                    <button data-action="pass-generate" class="btn btn-primary btn-sm w-100">Сгенерировать</button>
                </div>
            </div>
            <div class="mb-2 d-flex flex-wrap gap-3">
                 <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-upper" checked>
                    <label class="form-check-label" for="pass-upper">Верхний регистр (A-Z)</label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-lower" checked>
                    <label class="form-check-label" for="pass-lower">Нижний регистр (a-z)</label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-numbers" checked>
                    <label class="form-check-label" for="pass-numbers">Цифры (0-9)</label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-symbols">
                    <label class="form-check-label" for="pass-symbols">Символы (!@#$...)</label>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="password-output" class="form-control bg-light flex-grow-1"></pre></div>
            <div class="mt-2">
                <label class="form-label">Сложность:</label>
                <div class="progress" style="height: 20px;">
                    <div id="password-strength-bar" class="progress-bar" role="progressbar" style="width: 0%;" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
                <small id="password-strength-text" class="form-text"></small>
            </div>
        `
    });

    toolRegistry['generators-tab-pane'].push({
        id: 'bcrypt-card', title: 'Генератор/Валидатор хэшей Bcrypt',
        keywords: ['bcrypt', 'generator', 'validator', 'hash', 'хеш', 'пароль', 'password'],
        content: `
            <textarea id="bcrypt-input" class="form-control mb-2" placeholder="Пароль..." rows="2"></textarea>
            <div class="mb-2">
                <button data-action="bcrypt-generate" class="btn btn-primary btn-sm">Сгенерировать</button>
            </div>
            <textarea id="bcrypt-hash" class="form-control mb-2" placeholder="Хэш для сравнения..." rows="3"></textarea>
            <div class="mb-2">
                <button data-action="bcrypt-validate" class="btn btn-secondary btn-sm">Проверить</button>
            </div>
            <div class="modal-btn-container"><pre id="bcrypt-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['generators-tab-pane'].push({
        id: 'cron-generator-card', title: 'Генератор Cron выражений',
        keywords: ['cron', 'generator', 'job', 'scheduler', 'крон', 'планировщик'],
        content: `
            <div class="form-text mb-2">Создайте cron выражение с помощью полей ниже.</div>
            <div class="row g-2 mb-2">
                <div class="col-md-2"><label for="cron-minute" class="form-label">Минута</label><input type="text" id="cron-minute" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-hour" class="form-label">Час</label><input type="text" id="cron-hour" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-day-month" class="form-label">День (месяц)</label><input type="text" id="cron-day-month" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-month" class="form-label">Месяц</label><input type="text" id="cron-month" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-day-week" class="form-label">День (неделя)</label><input type="text" id="cron-day-week" class="form-control" value="*"></div>
            </div>
            <div class="modal-btn-container"><pre id="cron-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    // 3. Конверторы
    toolRegistry['converters-tab-pane'].push({
        id: 'base64-card', title: 'Base64',
        keywords: ['base64', 'encode', 'decode', 'кодировать', 'декодировать'],
        content: `
            <textarea id="base64-input" class="form-control mb-2" placeholder="Введите строку..." rows="3"></textarea>
            <div class="mb-2">
                <button data-action="base64-encode" class="btn btn-primary btn-sm">Кодировать</button>
                <button data-action="base64-decode" class="btn btn-secondary btn-sm">Декодировать</button>
            </div>
            <div class="modal-btn-container"><pre id="base64-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
    toolRegistry['converters-tab-pane'].push({
        id: 'php-serialize-card', title: 'PHP Serialize',
        keywords: ['php', 'serialize', 'unserialize', 'json', 'сериализация', 'десериализация'],
        content: `
            <textarea id="php-input" class="form-control mb-2" placeholder='{"key":"value"}' rows="3"></textarea>
            <div class="mb-2">
                <button data-action="php-serialize" class="btn btn-primary btn-sm">Сериализовать (в PHP)</button>
                <button data-action="php-unserialize" class="btn btn-secondary btn-sm">Десериализовать (из PHP)</button>
                <button data-action="php-unserialize-fix" class="btn btn-warning btn-sm">Восстановить</button>
                <button data-action="php-rand-gen" class="btn btn-success btn-sm">RandGen</button>
            </div>
            <div class="modal-btn-container"><pre id="php-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['converters-tab-pane'].push({
        id: 'timestamp-card', title: 'Timestamp',
        keywords: ['timestamp', 'date', 'time', 'unix', 'время', 'дата'],
        content: `
            <input type="text" id="ts-input" class="form-control mb-2" placeholder="1740000000 или 2025-02-19T12:00:00Z">
            <div class="mb-2">
                <button data-action="ts-to-time" class="btn btn-primary btn-sm">Unix → Дата</button>
                <button data-action="ts-to-timestamp" class="btn btn-secondary btn-sm">Дата → Unix</button>
                <button data-action="ts-now" class="btn btn-info btn-sm">Сейчас</button>
            </div>
            <div class="row g-2 mb-2">
                <div class="col-md-4">
                    <input type="number" id="ts-manipulate-value" class="form-control" value="1">
                </div>
                <div class="col-md-4">
                    <select id="ts-manipulate-unit" class="form-select">
                        <option value="seconds">Секунд</option>
                        <option value="minutes">Минут</option>
                        <option value="hours">Часов</option>
                        <option value="days">Дней</option>
                        <option value="weeks">Недель</option>
                        <option value="months">Месяцев</option>
                        <option value="years">Лет</option>
                    </select>
                </div>
                <div class="col-md-4 d-flex">
                    <button data-action="ts-add" class="btn btn-success btn-sm flex-grow-1 me-1">➕</button>
                    <button data-action="ts-subtract" class="btn btn-danger btn-sm flex-grow-1">➖</button>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="ts-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['converters-tab-pane'].push({
        id: 'data-obfuscator-card', title: 'Анонимизация данных',
        keywords: ['obfuscate', 'anonymize', 'data', 'privacy', 'анонимизация', 'обфускация', 'данные', 'приватность'],
        content: `
            <textarea id="obfuscator-input" class="form-control mb-2" placeholder="Вставьте текст или JSON с приватными данными..." rows="6"></textarea>
            <div class="d-flex flex-wrap gap-3 mb-2">
                 <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="obfuscate-email" checked>
                    <label class="form-check-label" for="obfuscate-email">Email</label>
                </div>
                 <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="obfuscate-phone">
                    <label class="form-check-label" for="obfuscate-phone">Телефоны</label>
                </div>
            </div>
            <button data-action="obfuscate-run" class="btn btn-primary btn-sm">Анонимизировать</button>
            <div class="modal-btn-container"><pre id="obfuscator-output" class="form-control bg-light flex-grow-1 mt-2"></pre></div>
        `
    });

    toolRegistry['converters-tab-pane'].push({
        id: 'json-to-code-card', title: 'JSON в Код (Struct/Class)',
        keywords: ['json', 'code', 'struct', 'class', 'generate', 'конвертер', 'генерация', 'класс', 'структура'],
        content: `
            <textarea id="json-to-code-input" class="form-control mb-2" placeholder="Вставьте валидный JSON..." rows="8"></textarea>
            <div class="input-group mb-2">
                <select id="json-to-code-lang" class="form-select">
                    <option value="go" selected>Go Struct</option>
                    <option value="typescript">TypeScript Interface</option>
                    <option value="python">Python Dataclass</option>
                </select>
                <button data-action="json-to-code-run" class="btn btn-primary">Конвертировать</button>
            </div>
            <div class="modal-btn-container"><pre id="json-to-code-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['converters-tab-pane'].push({
        id: 'unit-converter-card', title: 'Конвертер величин',
        keywords: ['unit', 'converter', 'length', 'weight', 'temp', 'area', 'volume', 'speed', 'единицы', 'величины'],
        content: `
            <div class="row g-2 mb-2">
                <div class="col-12">
                    <select id="unit-category" class="form-select">
                        <option value="length">Длина</option>
                        <option value="weight">Вес (Масса)</option>
                        <option value="temperature">Температура</option>
                        <option value="area">Площадь</option>
                        <option value="volume">Объем</option>
                        <option value="speed">Скорость</option>
                    </select>
                </div>
            </div>
            <div class="row g-2 align-items-center">
                <div class="col-5">
                    <input type="number" id="unit-input-from" class="form-control" value="1">
                </div>
                <div class="col-7">
                    <select id="unit-select-from" class="form-select"></select>
                </div>
                 <div class="col-5">
                    <input type="number" id="unit-input-to" class="form-control">
                </div>
                <div class="col-7">
                    <select id="unit-select-to" class="form-select"></select>
                </div>
            </div>
        `
    });

    toolRegistry['converters-tab-pane'].push({
        id: 'number-base-converter-card', title: 'Конвертер систем счисления',
        keywords: ['number', 'base', 'converter', 'hex', 'bin', 'dec', 'oct', 'система', 'счисления'],
        content: `
            <div class="form-text mb-2">Конвертируйте числа между системами счисления.</div>
            <div class="row g-2 mb-2">
                <div class="col-md-6"><label for="number-base-dec" class="form-label">Десятичная</label><input type="text" id="number-base-dec" class="form-control" data-base="10"></div>
                <div class="col-md-6"><label for="number-base-hex" class="form-label">Шестнадцатеричная</label><input type="text" id="number-base-hex" class="form-control" data-base="16"></div>
                <div class="col-md-6"><label for="number-base-bin" class="form-label">Двоичная</label><input type="text" id="number-base-bin" class="form-control" data-base="2"></div>
                <div class="col-md-6"><label for="number-base-oct" class="form-label">Восьмеричная</label><input type="text" id="number-base-oct" class="form-control" data-base="8"></div>
            </div>
        `
    });

    // 4. Тестировщики
    toolRegistry['testers-tab-pane'].push({
        id: 'jwt-card', title: 'JWT Кодер/Декодер',
        keywords: ['jwt', 'token', 'encode', 'decode', 'json', 'web', 'token', 'токен'],
        content: `
            <ul class="nav nav-pills nav-fill mb-2">
                <li class="nav-item">
                    <a class="nav-link active" data-bs-toggle="pill" href="#jwt-decode-pane">Декодировать</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" data-bs-toggle="pill" href="#jwt-encode-pane">Сгенерировать</a>
                </li>
            </ul>
            <div class="tab-content">
                <div class="tab-pane container active" id="jwt-decode-pane">
                    <div class="form-text mb-1">Token</div>
                    <textarea id="jwt-input" class="form-control mb-2" placeholder="Введите JWT токен..." rows="4"></textarea>
                    <div class="form-text mb-1">Secret (необязательно, для проверки подписи)</div>
                    <input type="text" id="jwt-decode-secret" class="form-control mb-2" placeholder="Your-256-bit-secret">
                    <div class="mb-2">
                        <button data-action="jwt-decode" class="btn btn-primary btn-sm">Декодировать</button>
                    </div>
                </div>
                <div class="tab-pane container" id="jwt-encode-pane">
                    <div class="form-text mb-1">Payload (JSON)</div>
                    <textarea id="jwt-payload" class="form-control mb-2" rows="4">{ "user_id": 1, "role": "admin" }</textarea>
                    <div class="form-text mb-1">Secret</div>
                    <input type="text" id="jwt-secret" class="form-control mb-2" placeholder="Your-256-bit-secret">
                     <div class="form-text mb-1">Algorithm</div>
                    <select id="jwt-algorithm" class="form-select mb-2">
                        <option value="HS256" selected>HS256</option>
                        <option value="HS384">HS384</option>
                        <option value="HS512">HS512</option>
                    </select>
                    <div class="mb-2">
                        <button data-action="jwt-encode" class="btn btn-primary btn-sm">Сгенерировать</button>
                    </div>
                </div>
            </div>
            <div class="form-text text-muted mt-2">Результат:</div>
            <div class="modal-btn-container"><pre id="jwt-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
    toolRegistry['testers-tab-pane'].push({
        id: 'regex-card', title: 'Тестировщик RegEx',
        keywords: ['regex', 'regexp', 'regular', 'expression', 'регулярное', 'выражение'],
        content: `
            <div class="form-text mb-2">Тестирование регулярных выражений JavaScript.</div>
            <div class="input-group mb-2">
               <span class="input-group-text">/</span>
               <input type="text" id="regex-pattern" class="form-control" placeholder="Ваш шаблон...">
               <span class="input-group-text">/</span>
               <input type="text" id="regex-flags" class="form-control" placeholder="flags (g, i, m)" value="gi" style="max-width: 120px;">
            </div>
            <textarea id="regex-input" class="form-control mb-2" placeholder="Строка для теста..." rows="4"></textarea>
            <div class="form-text text-muted">Результат совпадений:</div>
            <div class="modal-btn-container"><pre id="regex-output" class="form-control bg-light flex-grow-1" style="white-space: pre-wrap; word-break: break-all;"></pre></div>
        `
    });
    toolRegistry['testers-tab-pane'].push({
        id: 'cc-validator-card', title: 'Валидатор и генератор карт',
        keywords: ['credit', 'card', 'validator', 'generator', 'luhn', 'visa', 'mastercard', 'amex', 'карта', 'валидатор'],
        content: `
            <ul class="nav nav-pills nav-fill mb-2">
                <li class="nav-item">
                    <a class="nav-link active" data-bs-toggle="pill" href="#cc-validate-pane">Проверить</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" data-bs-toggle="pill" href="#cc-generate-pane">Сгенерировать</a>
                </li>
            </ul>
            <div class="tab-content">
                <div class="tab-pane container active p-0" id="cc-validate-pane">
                    <div class="form-text mb-2">Проверка номера карты по алгоритму Луна и определение типа.</div>
                    <div class="input-group mb-2">
                        <input type="text" id="cc-input" class="form-control" placeholder="Введите номер карты...">
                    </div>
                    <div id="cc-output" class="form-text fw-bold"></div>
                </div>
                <div class="tab-pane container p-0" id="cc-generate-pane">
                     <div class="form-text mb-2">Генерация валидного номера карты для тестов.</div>
                     <div class="input-group mb-2">
                        <select id="cc-gen-type" class="form-select">
                            <option value="visa" selected>Visa</option>
                            <option value="mastercard">Mastercard</option>
                            <option value="amex">American Express</option>
                            <option value="discover">Discover</option>
                            <option value="mir">МИР</option>
                            <option value="unionpay">UnionPay</option>
                        </select>
                        <button class="btn btn-primary" type="button" data-action="cc-generate">Сгенерировать</button>
                    </div>
                    <textarea id="cc-gen-output" class="form-control" rows="4" placeholder="Здесь появятся сгенерированные номера..."></textarea>
                </div>
            </div>
        `
    });

    toolRegistry['testers-tab-pane'].push({
        id: 'semver-validator-card', title: 'Валидатор SemVer',
        keywords: ['semver', 'semantic', 'versioning', 'validator', 'версия', 'валидатор'],
        content: `
            <div class="form-text mb-2">Проверьте, соответствует ли строка стандарту семантического версионирования.</div>
            <input type="text" id="semver-input" class="form-control mb-2" placeholder="1.0.0-alpha+001">
            <div id="semver-output" class="form-text fw-bold"></div>
        `
    });

    // 5. Сравнение текста
    toolRegistry['diff-tab-pane'] = [{
        id: 'diff-card', title: 'Сравнение текста',
        keywords: ['diff', 'compare', 'text', 'сравнение', 'текст'],
        content: `
        <div class="card">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <h5 class="card-title mb-2">Сравнение текста</h5>
                    <button class="btn btn-sm btn-outline-secondary favorite-toggle-btn" data-tool-id="diff-card">
                        <span class="favorite-star">☆</span>
                    </button>
                </div>
                <div id="diff-card-content">
                    <div class="form-text mb-2">Сравните два блока текста и увидьте различия.</div>
                    <div class="row g-2 mb-2">
                        <div class="col-md-6">
                            <textarea id="diff-a" class="form-control" rows="12" placeholder="Оригинальный текст..."></textarea>
                        </div>
                        <div class="col-md-6">
                            <textarea id="diff-b" class="form-control" rows="12" placeholder="Измененный текст..."></textarea>
                        </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <button data-action="diff-run" class="btn btn-primary btn-sm">Сравнить</button>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="diff-case-insensitive">
                            <label class="form-check-label" for="diff-case-insensitive">Не учитывать регистр</label>
                        </div>
                    </div>
                    <div class="form-text text-muted">Результат сравнения:</div>
                    <div class="modal-btn-container"><pre id="diff-output" class="form-control bg-light" style="white-space: pre-wrap; min-height: 200px;"></pre></div>
                    <div id="diff-stats" class="mt-2 form-text"></div>
                </div>
            </div>
        </div>
    `
    }];

    // 6. SQL
    toolRegistry['sql-tab-pane'].push({
        id: 'sql-constructor-card', title: 'Простой SQL-конструктор',
        keywords: ['sql', 'constructor', 'builder', 'select', 'insert', 'update', 'delete', 'query', 'запрос'],
        content: `
            <div class="form-text mb-2">Постройте простой SQL-запрос.</div>
            <div class="row g-2 mb-2">
                <div class="col-md-3">
                    <label for="sql-type" class="form-label">Тип запроса</label>
                    <select id="sql-type" class="form-select">
                        <option value="select" selected>SELECT</option>
                        <option value="insert">INSERT</option>
                        <option value="update">UPDATE</option>
                        <option value="delete">DELETE</option>
                    </select>
                </div>
                <div class="col-md-9">
                    <label for="sql-table" class="form-label">Таблица</label>
                    <input type="text" id="sql-table" class="form-control" placeholder="users">
                </div>
            </div>
            <div id="sql-fields-container" class="row g-2 mb-2">
                <div class="col-12">
                    <label for="sql-fields" class="form-label">Поля (через запятую)</label>
                    <input type="text" id="sql-fields" class="form-control" placeholder="id, name, email">
                </div>
            </div>
            <div id="sql-values-container" class="row g-2 mb-2" style="display: none;">
                <div class="col-12">
                    <label for="sql-values" class="form-label">Значения (через запятую)</label>
                    <input type="text" id="sql-values" class="form-control" placeholder="'1', 'John Doe', 'john@example.com'">
                </div>
            </div>
            <div id="sql-where-container" class="row g-2 mb-2">
                <div class="col-12">
                    <label for="sql-where" class="form-label">Условие WHERE</label>
                    <input type="text" id="sql-where" class="form-control" placeholder="id = 1">
                </div>
            </div>
            <div id="sql-select-advanced-container" class="row g-2 mb-2" style="display: none;">
                <div class="col-md-6">
                    <label for="sql-groupby" class="form-label">GROUP BY</label>
                    <input type="text" id="sql-groupby" class="form-control" placeholder="field1, field2">
                </div>
                <div class="col-md-6">
                    <label for="sql-having" class="form-label">HAVING</label>
                    <input type="text" id="sql-having" class="form-control" placeholder="COUNT(id) > 1">
                </div>
                <div class="col-md-3">
                    <label for="sql-limit" class="form-label">LIMIT</label>
                    <input type="number" id="sql-limit" class="form-control" placeholder="10" min="0">
                </div>
                <div class="col-md-3">
                    <label for="sql-offset" class="form-label">OFFSET</label>
                    <input type="number" id="sql-offset" class="form-control" placeholder="0" min="0">
                </div>
            </div>
            <div class="mt-3">
                <label for="sql-import" class="form-label">Импорт из SQL/JSON</label>
                <textarea id="sql-import" class="form-control mb-2" rows="3" placeholder="Вставьте SQL-запрос или JSON-объект..."></textarea>
                <div class="btn-group btn-group-sm mb-2" role="group">
                    <button data-action="sql-import-parse" class="btn btn-secondary">Заполнить форму</button>
                    <button data-action="sql-rand-gen" class="btn btn-success">RandGen</button>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="sql-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `,
        colClasses: "col-lg-6 col-md-12"
    });

    // 7. JSON, XML, YAML
    toolRegistry['json-tab-pane'].push({
        id: 'json-card', title: 'JSON',
        keywords: ['json', 'pretty', 'minify', 'validate', 'format', 'формат', 'проверка'],
        content: `
            <textarea id="json-input" class="form-control mb-2" placeholder='{"a":1,"b":2}' rows="3"></textarea>
            <div class="mb-2">
                <button data-action="json-pretty" class="btn btn-primary btn-sm">Форматировать</button>
                <button data-action="json-minify" class="btn btn-secondary btn-sm">Минифицировать</button>
                <button data-action="json-validate" class="btn btn-info btn-sm">Проверить</button>
                <button data-action="json-rand-gen" class="btn btn-success btn-sm">RandGen</button>
            </div>
            <div id="json-validation-output" class="form-text mb-2"></div>
            <div class="modal-btn-container"><pre id="json-output" class="form-control bg-light flex-grow-1"></pre></div>
        `,
        colClasses: "col-lg-6 col-md-12"
    });
    toolRegistry['json-tab-pane'].push({
        id: 'php-json-converter-card', title: 'PHP массив <=> JSON',
        keywords: ['php', 'json', 'array', 'массив', 'конвертер'],
        content: `
            <div class="form-text mb-2">Конвертируйте PHP-массив (синтаксис array() или []) в JSON и обратно.</div>
             <div class="row g-2 mb-2 flex-grow-1">
                <div class="col-md-6 d-flex flex-column">
                    <label for="php-array-input" class="form-label">PHP Массив</label>
                    <textarea id="php-array-input" class="form-control flex-grow-1" rows="8" placeholder="['key' => 'value', 'key2' => 123]"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="php-json-output" class="form-label">JSON</label>
                    <textarea id="php-json-output" class="form-control flex-grow-1" rows="8" placeholder='{"key":"value","key2":123}'></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="php-array-to-json" class="btn btn-primary btn-sm">PHP → JSON</button>
                <button data-action="json-to-php-array" class="btn btn-secondary btn-sm">JSON → PHP</button>
                <button data-action="php-json-rand-gen" class="btn btn-success btn-sm">RandGen</button>
            </div>
        `,
        colClasses: "col-lg-6 col-md-12"
    });
    toolRegistry['json-tab-pane'].push({
        id: 'yaml-json-card', title: 'YAML <=> JSON Конвертер',
        keywords: ['yaml', 'json', 'converter', 'конвертер'],
        content: `
             <div class="row g-2 mb-2 flex-grow-1">
                <div class="col-md-6 d-flex flex-column">
                    <label for="yaml-input" class="form-label">YAML</label>
                    <textarea id="yaml-input" class="form-control flex-grow-1" rows="10"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="yaml-json-output" class="form-label">JSON</label>
                    <textarea id="yaml-json-output" class="form-control flex-grow-1" rows="10"></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="yaml-to-json" class="btn btn-primary btn-sm">YAML → JSON</button>
                <button data-action="json-to-yaml" class="btn btn-secondary btn-sm">JSON → YAML</button>
                <button data-action="yaml-rand-gen" class="btn btn-success btn-sm">RandGen</button>
            </div>
        `,
        colClasses: "col-lg-6 col-md-12"
    });
    toolRegistry['json-tab-pane'].push({
        id: 'xml-json-card', title: 'XML <=> JSON Конвертер',
        keywords: ['xml', 'json', 'converter', 'конвертер'],
        content: `
            <div class="row g-2 mb-2 flex-grow-1">
                <div class="col-md-6 d-flex flex-column">
                    <label for="xml-input" class="form-label">XML</label>
                    <textarea id="xml-input" class="form-control flex-grow-1" rows="10" placeholder="<root><key>value</key></root>"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="xml-json-output" class="form-label">JSON</label>
                    <textarea id="xml-json-output" class="form-control flex-grow-1" rows="10" placeholder='{"root":{"key":"value"}}'></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="xml-to-json" class="btn btn-primary btn-sm">XML → JSON</button>
                <button data-action="json-to-xml" class="btn btn-secondary btn-sm">JSON → XML</button>
                <button data-action="xml-json-rand-gen" class="btn btn-success btn-sm">RandGen</button>
            </div>
        `,
        colClasses: "col-lg-6 col-md-12"
    });
    toolRegistry['json-tab-pane'].push({
        id: 'csv-json-card', title: 'Конвертер CSV ↔ JSON',
        keywords: ['csv', 'json', 'converter', 'конвертер', 'comma', 'separated', 'values'],
        content: `
            <div class="row g-2 mb-2 flex-grow-1">
                <div class="col-md-6 d-flex flex-column">
                    <label for="csv-input" class="form-label">CSV</label>
                    <textarea id="csv-input" class="form-control flex-grow-1" rows="10" placeholder="key1,key2\nvalue1,value2"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="csv-json-output" class="form-label">JSON</label>
                    <textarea id="csv-json-output" class="form-control flex-grow-1" rows="10" placeholder='[{"key1":"value1","key2":"value2"}]'></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="csv-to-json" class="btn btn-primary btn-sm">CSV → JSON</button>
                <button data-action="json-to-csv" class="btn btn-secondary btn-sm">JSON → CSV</button>
            </div>
        `,
        colClasses: "col-lg-6 col-md-12"
    });

    // 8. HTTP
    toolRegistry['http-tab-pane'].push({
        id: 'url-card', title: 'URL Encode/Decode',
        keywords: ['url', 'encode', 'decode', 'кодировать', 'декодировать', 'ссылка'],
        content: `
            <input type="text" id="url-input" class="form-control mb-2" placeholder="https://example.com/?a=1&b=2">
            <div class="mb-2">
                <button data-action="url-encode" class="btn btn-primary btn-sm">Кодировать</button>
                <button data-action="url-decode" class="btn btn-secondary btn-sm">Декодировать</button>
            </div>
            <div class="modal-btn-container"><pre id="url-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
     toolRegistry['http-tab-pane'].push({
        id: 'slugify-card', title: 'Генератор "slug" URL',
        keywords: ['slug', 'url', 'seo', 'ЧПУ', 'слаг'],
        content: `
            <input type="text" id="slugify-input" class="form-control mb-2" placeholder="Введите строку для slug...">
            <div class="mb-2">
                <button data-action="slugify" class="btn btn-primary btn-sm">Создать slug</button>
            </div>
            <div class="modal-btn-container"><pre id="slugify-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
    toolRegistry['http-tab-pane'].push({
        id: 'html-card', title: 'HTML Entities',
        keywords: ['html', 'entities', 'кодировать', 'декодировать', 'сущности'],
        content: `
            <textarea id="html-input" class="form-control mb-2" placeholder="<p>Введите текст...</p>" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="html-encode" class="btn btn-primary btn-sm">Кодировать</button>
                <button data-action="html-decode" class="btn btn-secondary btn-sm">Декодировать</button>
            </div>
            <div class="modal-btn-container"><pre id="html-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
    toolRegistry['http-tab-pane'].push({
        id: 'websocket-client-card', title: 'WebSocket Клиент',
        keywords: ['websocket', 'ws', 'wss', 'client', 'клиент', 'вебсокет'],
        content: `
            <div class="input-group mb-2">
                <input type="text" id="ws-url" class="form-control" placeholder="wss://your-socket-url.com">
                <button class="btn btn-primary" id="ws-connect-btn">Подключиться</button>
                <button class="btn btn-danger" id="ws-disconnect-btn" disabled>Отключиться</button>
            </div>
            <div id="ws-status" class="form-text mb-2">Статус: не подключено</div>
            <div class="row g-2">
                <div class="col-md-6">
                    <label for="ws-messages" class="form-label">Лог сообщений</label>
                    <pre id="ws-messages" class="form-control bg-light" style="height: 200px; overflow-y: scroll;"></pre>
                </div>
                <div class="col-md-6">
                    <label for="ws-message-input" class="form-label">Отправить сообщение</label>
                    <textarea id="ws-message-input" class="form-control mb-2" rows="5" placeholder='{"event":"ping"}' disabled></textarea>
                    <button id="ws-send-btn" class="btn btn-secondary w-100" disabled>Отправить</button>
                </div>
            </div>
        `,
        colClasses: "col-lg-8 col-md-12"
    });

    // 9. Графика
    toolRegistry['graphics-tab-pane'].push({
        id: 'color-converter-card', title: 'Конвертер Цветов',
        keywords: ['color', 'converter', 'rgb', 'hex', 'hsl', 'цвет', 'конвертер'],
        content: `
            <div class="row">
                <div class="col-md-8">
                    <input type="text" id="color-input" class="form-control mb-2" placeholder="#RRGGBB, rgb(r,g,b), hsl(h,s%,l%)">
                    <div class="mb-2">
                        <button data-action="color-convert" class="btn btn-primary btn-sm">Конвертировать</button>
                    </div>
                    <div class="modal-btn-container"><pre id="color-output" class="form-control bg-light flex-grow-1"></pre></div>
                </div>
                <div class="col-md-4">
                    <div id="color-picker-container"></div>
                </div>
            </div>
        `
    });
    toolRegistry['graphics-tab-pane'].push({
        id: 'image-to-base64-card', title: 'Изображение в Base64',
        keywords: ['image', 'base64', 'picture', 'photo', 'dataurl', 'картинка', 'изображение'],
        content: `
            <div class="form-text mb-2">Выберите файл изображения, чтобы получить его Data URL (Base64).</div>
            <div class="input-group mb-2">
                <input type="file" id="img-to-base64-input" class="form-control" accept="image/*">
            </div>
            <div id="img-to-base64-preview" class="mb-2" style="max-height: 200px; overflow: hidden;"></div>
            <div class="modal-btn-container"><pre id="image-to-base64-output" class="form-control bg-light flex-grow-1" style="word-break: break-all;"></pre></div>
        `
    });
    toolRegistry['graphics-tab-pane'].push({
        id: 'svg-tools-card', title: 'Инструменты для SVG',
        keywords: ['svg', 'minify', 'optimize', 'data-uri', 'vector', 'свг', 'оптимизация', 'вектор'],
        content: `
            <textarea id="svg-input" class="form-control mb-2" placeholder="Вставьте SVG код..." rows="7"></textarea>
            <div class="mb-2">
                <button data-action="svg-minify" class="btn btn-primary btn-sm">Оптимизировать (Minify)</button>
                <button data-action="svg-to-data-uri" class="btn btn-secondary btn-sm">В Data URI</button>
            </div>
            <div class="modal-btn-container"><pre id="svg-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });
    toolRegistry['graphics-tab-pane'].push({
        id: 'qr-code-generator-card', title: 'Генератор QR-кодов',
        keywords: ['qr', 'code', 'generator', 'куар', 'код', 'генератор'],
        content: `
            <textarea id="qr-input" class="form-control mb-2" placeholder="Введите текст или URL для QR-кода..." rows="3"></textarea>
            <div class="text-center">
                 <button data-action="qr-generate" class="btn btn-primary btn-sm mb-2">Сгенерировать</button>
                 <div id="qr-output" class="d-flex justify-content-center align-items-center bg-light" style="min-height: 220px;">
                    <span class="text-muted">Здесь будет QR-код</span>
                 </div>
            </div>
        `
    });


    // 10. Blockchain
    toolRegistry['eth-tab-pane'].push({
        id: 'keccak-card', title: 'Keccak-256 Хеш',
        keywords: ['keccak256', 'hash', 'eth', 'ethereum', 'хеш'],
        content: `
            <input type="text" id="keccak-input" class="form-control mb-2" placeholder="Строка для хеширования">
            <div class="mb-2">
                <button data-action="keccak256" class="btn btn-primary btn-sm">Рассчитать</button>
            </div>
            <div class="modal-btn-container"><pre id="keccak-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
    });

    toolRegistry['eth-tab-pane'].push({
        id: 'mnemonic-card', title: 'Генератор Mnemonic-фраз (BIP39)',
        keywords: ['mnemonic', 'bip39', 'seed', 'phrase', 'eth', 'btc', 'wallet', 'кошелек', 'фраза'],
        content: `
            <div class="form-text mb-2">Сгенерировать новую мнемоническую фразу.</div>
            <div class="row g-2 mb-2">
                <div class="col-md-6">
                    <label for="mnemonic-length" class="form-label">Количество слов</label>
                    <select id="mnemonic-length" class="form-select">
                        <option value="128" selected>12 слов</option>
                        <option value="160">15 слов</option>
                        <option value="192">18 слов</option>
                        <option value="224">21 слов</option>
                        <option value="256">24 слова</option>
                    </select>
                </div>
                <div class="col-md-6 d-flex align-items-end">
                    <button data-action="mnemonic-generate" class="btn btn-primary btn-sm w-100">Сгенерировать</button>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="mnemonic-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
    });

    toolRegistry['eth-tab-pane'].push({
        id: 'hd-path-builder-card', title: 'HD Wallet Конструктор Пути Деривации',
        keywords: ['hd', 'wallet', 'path', 'derivation', 'bip44', 'eth', 'btc', 'путь', 'деривация'],
        content: `
            <form id="hd-path-builder-form">
                <div class="form-text mb-2">Сконструируйте путь деривации (derivation path) по стандарту BIP44.</div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">m /</span></div>
                    <!-- Purpose -->
                    <div class="col-3">
                        <input type="number" id="path-purpose" class="form-control form-control-sm" value="44" title="Purpose (стандарт)">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-purpose-hardened" checked title="Усиленная деривация">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted">Purpose (обычно 44)</small></div>
                </div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">/</span></div>
                    <!-- Coin Type -->
                    <div class="col-3">
                         <select id="path-coin-type" class="form-select form-select-sm">
                            <option value="60" selected>Ethereum (60)</option>
                            <option value="0">Bitcoin (0)</option>
                            <option value="1">Bitcoin Testnet (1)</option>
                            <option value="195">TRON (195)</option>
                            <option value="714">Binance (714)</option>
                            <option value="other">Другой...</option>
                        </select>
                        <input type="number" id="path-coin-type-other" class="form-control form-control-sm mt-1" style="display: none;" placeholder="Введите номер">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-coin-type-hardened" checked title="Усиленная деривация">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted">Тип монеты</small></div>
                </div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">/</span></div>
                    <!-- Account -->
                    <div class="col-3">
                        <input type="number" id="path-account" class="form-control form-control-sm" value="0" min="0">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-account-hardened" checked title="Усиленная деривация">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted">Счет (аккаунт)</small></div>
                </div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">/</span></div>
                    <!-- Change -->
                    <div class="col-3">
                        <input type="number" id="path-change" class="form-control form-control-sm" value="0" min="0" max="1">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-change-hardened">
                        </div>
                    </div>
                     <div class="col-7"><small class="text-muted">0=Внешний, 1=Сдача</small></div>
                </div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">/</span></div>
                    <!-- Address Index -->
                    <div class="col-3">
                        <input type="number" id="path-address-index" class="form-control form-control-sm" value="0" min="0">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-address-index-hardened">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted">Индекс адреса</small></div>
                </div>
                 <div class="mt-3">
                    <label for="hd-path-output" class="form-label fw-bold">Итоговый путь:</label>
                    <input type="text" id="hd-path-output" class="form-control bg-light" readonly>
                </div>
            </form>
        `
    });

    toolRegistry['eth-tab-pane'].push({
        id: 'hd-wallet-card', title: 'HD Wallet Генератор Адресов',
        keywords: ['hd', 'wallet', 'address', 'generator', 'eth', 'btc', 'адрес', 'кошелек', 'генератор'],
        content: `
            <div class="form-text mb-2">Сгенерировать адрес из мнемонической фразы и пути деривации.</div>
            <textarea id="hd-mnemonic" class="form-control mb-2" placeholder="Введите мнемоническую фразу..." rows="3"></textarea>
            <input type="text" id="hd-password" class="form-control mb-2" placeholder="Пароль (если есть)">
            <input type="text" id="hd-path" class="form-control mb-2" value="m/44'/60'/0'/0/0">
            <div class="mb-2">
                <button data-action="hd-wallet-generate" class="btn btn-primary btn-sm">Сгенерировать</button>
            </div>
            <div class="modal-btn-container"><pre id="hd-wallet-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
    });

    toolRegistry['eth-tab-pane'].push({
        id: 'eth-address-validator-card', title: 'Валидатор Адресов Ethereum',
        keywords: ['eth', 'ethereum', 'address', 'validator', 'адрес', 'валидатор', 'проверка'],
        content: `
            <input type="text" id="eth-address-input" class="form-control mb-2" placeholder="0x...">
            <button data-action="eth-address-validate" class="btn btn-primary btn-sm">Проверить</button>
            <div id="eth-address-output" class="form-text fw-bold"></div>
        `
    });

    toolRegistry['eth-tab-pane'].push({
        id: 'gas-price-card', title: 'Оценка Цены Газа (Ethereum)',
        keywords: ['eth', 'ethereum', 'gas', 'price', 'fee', 'газ', 'цена', 'комиссия'],
        content: `
            <div class="form-text mb-2">Получить актуальные цены на газ.</div>
            <div class="mb-2">
                <button data-action="eth-gas-price" class="btn btn-primary btn-sm">Получить</button>
            </div>
            <div class="modal-btn-container"><pre id="gas-price-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
    });
    
    toolRegistry['btc-tab-pane'].push({
        id: 'btc-wallet-generator-card', title: 'Генератор Bitcoin Кошелька',
        keywords: ['btc', 'bitcoin', 'wallet', 'generator', 'address', 'биткоин', 'кошелек', 'адрес'],
        content: `
            <div class="form-text mb-2">Создать новый случайный Bitcoin-кошелек.</div>
            <div class="row g-2 mb-2">
                <div class="col-md-7">
                    <label for="btc-addr-type" class="form-label">Тип адреса</label>
                    <select id="btc-addr-type" class="form-select form-select-sm">
                        <option value="bech32" selected>Native SegWit (Bech32, bc1...)</option>
                        <option value="segwit">SegWit (P2SH, 3...)</option>
                        <option value="legacy">Legacy (P2PKH, 1...)</option>
                    </select>
                </div>
                <div class="col-md-5 d-flex align-items-end">
                    <button data-action="btc-wallet-generate" class="btn btn-primary btn-sm w-100">Сгенерировать</button>
                </div>
            </div>
            <div class="mt-3">
                <label class="form-label">Адрес:</label>
                <div class="modal-btn-container"><pre id="btc-address-gen-output" class="form-control bg-light"></pre></div>
                <label class="form-label mt-2">Публичный ключ (Hex):</label>
                <div class="modal-btn-container"><pre id="btc-pubkey-gen-output" class="form-control bg-light"></pre></div>
                <label class="form-label mt-2">Приватный ключ (WIF):</label>
                <div class="modal-btn-container"><pre id="btc-privkey-gen-output" class="form-control bg-light"></pre></div>
            </div>
        `
    });

    toolRegistry['btc-tab-pane'].push({
        id: 'btc-address-validator-card', title: 'Валидатор Адресов Bitcoin',
        keywords: ['btc', 'bitcoin', 'address', 'validator', 'биткоин', 'адрес', 'валидатор'],
        content: `
            <input type="text" id="btc-address-input" class="form-control mb-2" placeholder="1...">
            <button data-action="btc-address-validate" class="btn btn-primary btn-sm">Проверить</button>
            <div id="btc-address-output" class="form-text fw-bold"></div>
        `
    });

    toolRegistry['btc-tab-pane'].push({
        id: 'btc-fee-estimator-card', title: 'Оценка Комиссий (Bitcoin)',
        keywords: ['btc', 'bitcoin', 'fee', 'estimator', 'комиссия', 'оценка'],
        content: `
            <div class="form-text mb-2">Получить актуальные комиссии за транзакции.</div>
            <div class="mb-2">
                <button data-action="btc-fee-estimator" class="btn btn-primary btn-sm">Получить</button>
            </div>
            <div class="modal-btn-container"><pre id="btc-fee-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
    });

    // --- Render Tools ---
    const parser = new DOMParser();
    for (const paneId in toolRegistry) {
        const target = document.querySelector(`#${paneId}`);
        if (!target) continue;

        if (paneId === 'diff-tab-pane') {
             // Special handling for diff tool, which is not in a grid.
            const tool = toolRegistry[paneId][0];
            const toolNode = parser.parseFromString(tool.content, 'text/html').body.firstChild;
             if(toolNode) {
                target.appendChild(toolNode);
            }
        } else if (Array.isArray(toolRegistry[paneId])) {
            const row = target.querySelector('.row');
            if (!row) continue;

            toolRegistry[paneId].forEach(tool => {
                const colClasses = tool.colClasses || "col-xl-4 col-lg-6 col-md-12";
                const toolHtml = createToolHTML(tool.id, tool.title, tool.content, colClasses);
                const toolNode = parser.parseFromString(toolHtml, 'text/html').body.firstChild;
                if(toolNode) {
                    row.appendChild(toolNode);
                }
            });
        }
    }

    // --- Setup Listeners ---

    // Unit Converter
    const unitConverterCard = document.getElementById('unit-converter-card');
    if (unitConverterCard) {
        const categorySelect = unitConverterCard.querySelector('#unit-category');
        const fromInput = unitConverterCard.querySelector('#unit-input-from');
        const toInput = unitConverterCard.querySelector('#unit-input-to');
        const fromUnitSelect = unitConverterCard.querySelector('#unit-select-from');
        const toUnitSelect = unitConverterCard.querySelector('#unit-select-to');

        const units = {
            length: {
                "Метры (m)": 1,
                "Километры (km)": 1000,
                "Сантиметры (cm)": 0.01,
                "Миллиметры (mm)": 0.001,
                "Мили (mi)": 1609.34,
                "Ярды (yd)": 0.9144,
                "Футы (ft)": 0.3048,
                "Дюймы (in)": 0.0254,
            },
            weight: {
                "Граммы (g)": 1,
                "Килограммы (kg)": 1000,
                "Миллиграммы (mg)": 0.001,
                "Тонны (t)": 1000000,
                "Фунты (lb)": 453.592,
                "Унции (oz)": 28.3495,
            },
            temperature: {
                "Цельсий (°C)": "celsius",
                "Фаренгейт (°F)": "fahrenheit",
                "Кельвин (K)": "kelvin",
            },
            area: {
                "Кв. метры (m²)": 1,
                "Кв. километры (km²)": 1000000,
                "Гектары (ha)": 10000,
                "Акры (acre)": 4046.86,
                "Кв. футы (ft²)": 0.092903,
            },
            volume: {
                "Литры (l)": 1,
                "Миллилитры (ml)": 0.001,
                "Куб. метры (m³)": 1000,
                "Галлоны (gal)": 3.78541,
                "Пинты (pt)": 0.473176,
            },
            speed: {
                "Метры/сек (m/s)": 1,
                "Километры/час (km/h)": 0.277778,
                "Мили/час (mph)": 0.44704,
                "Узлы (knot)": 0.514444,
            },
        };

        function populateUnits(category) {
            fromUnitSelect.innerHTML = '';
            toUnitSelect.innerHTML = '';
            const categoryUnits = units[category];
            for (const unit in categoryUnits) {
                fromUnitSelect.add(new Option(unit, categoryUnits[unit]));
                toUnitSelect.add(new Option(unit, categoryUnits[unit]));
            }
            // Set default different values
            fromUnitSelect.selectedIndex = 0;
            toUnitSelect.selectedIndex = 1;
        }

        function convert() {
            const category = categorySelect.value;
            const fromValue = parseFloat(fromInput.value);
            const fromUnit = fromUnitSelect.value;
            const toUnit = toUnitSelect.value;
            let result;

            if (isNaN(fromValue)) {
                toInput.value = '';
                return;
            }

            if (category === 'temperature') {
                // Special handling for temperature
                let tempInCelsius;
                if (fromUnit === 'celsius') tempInCelsius = fromValue;
                else if (fromUnit === 'fahrenheit') tempInCelsius = (fromValue - 32) * 5/9;
                else if (fromUnit === 'kelvin') tempInCelsius = fromValue - 273.15;

                if (toUnit === 'celsius') result = tempInCelsius;
                else if (toUnit === 'fahrenheit') result = (tempInCelsius * 9/5) + 32;
                else if (toUnit === 'kelvin') result = tempInCelsius + 273.15;
            } else {
                // Standard conversion
                const fromFactor = parseFloat(fromUnit);
                const toFactor = parseFloat(toUnit);
                const valueInBase = fromValue * fromFactor;
                result = valueInBase / toFactor;
            }
            
            toInput.value = parseFloat(result.toPrecision(10));
        }
        
        function convertBack() {
             const category = categorySelect.value;
            const toValue = parseFloat(toInput.value);
            const fromUnit = fromUnitSelect.value;
            const toUnit = toUnitSelect.value;
            let result;

            if (isNaN(toValue)) {
                fromInput.value = '';
                return;
            }

            if (category === 'temperature') {
                let tempInCelsius;
                if (toUnit === 'celsius') tempInCelsius = toValue;
                else if (toUnit === 'fahrenheit') tempInCelsius = (toValue - 32) * 5/9;
                else if (toUnit === 'kelvin') tempInCelsius = toValue - 273.15;

                if (fromUnit === 'celsius') result = tempInCelsius;
                else if (fromUnit === 'fahrenheit') result = (tempInCelsius * 9/5) + 32;
                else if (fromUnit === 'kelvin') result = tempInCelsius + 273.15;
            } else {
                const fromFactor = parseFloat(fromUnit);
                const toFactor = parseFloat(toUnit);
                const valueInBase = toValue * toFactor;
                result = valueInBase / fromFactor;
            }
            
            fromInput.value = parseFloat(result.toPrecision(10));
        }

        categorySelect.addEventListener('change', () => {
            populateUnits(categorySelect.value);
            convert();
        });

        fromInput.addEventListener('input', convert);
        toInput.addEventListener('input', convertBack);
        fromUnitSelect.addEventListener('change', convert);
        toUnitSelect.addEventListener('change', convert);

        // Initial setup
        populateUnits(categorySelect.value);
        convert();
    }

    // --- New Tools Logic ---

    // Data Obfuscator
    const obfuscatorCard = document.getElementById('data-obfuscator-card');
    if (obfuscatorCard) {
        obfuscatorCard.querySelector('[data-action="obfuscate-run"]').addEventListener('click', () => {
            const inputEl = obfuscatorCard.querySelector('#obfuscator-input');
            const outputEl = obfuscatorCard.querySelector('#obfuscator-output');
            const shouldObfuscateEmail = obfuscatorCard.querySelector('#obfuscate-email').checked;
            const shouldObfuscatePhone = obfuscatorCard.querySelector('#obfuscate-phone').checked;
            
            let text = inputEl.value;

            if (shouldObfuscateEmail) {
                const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
                let i = 0;
                text = text.replace(emailRegex, () => `user${++i}@example.com`);
            }
            if (shouldObfuscatePhone) {
                const phoneRegex = /(\+?[1-9]?\s?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2})/g;
                let i = 0;
                text = text.replace(phoneRegex, () => `+7(999)555-0${++i % 10}-0${++i % 10}`);
            }

            outputEl.textContent = text;
        });
    }

    // SVG Tools
    const svgCard = document.getElementById('svg-tools-card');
    if (svgCard) {
        svgCard.querySelector('[data-action="svg-to-data-uri"]').addEventListener('click', () => {
            const input = svgCard.querySelector('#svg-input').value;
            const outputEl = svgCard.querySelector('#svg-output');
            if (!input.trim()) {
                outputEl.textContent = 'SVG код не может быть пустым.';
                return;
            }
            const encoded = encodeURIComponent(input
                .replace(/[\r\n%#()<>?[\\\]^`{|}]/g, '')
                .replace(/"/g, "'")
                .replace(/\s+/g, ' ')
            );
            outputEl.textContent = `data:image/svg+xml,${encoded}`;
        });
    }
    
    // QR Code Generator
    const qrCard = document.getElementById('qr-code-generator-card');
    if (qrCard) {
        qrCard.querySelector('[data-action="qr-generate"]').addEventListener('click', async () => {
            const input = qrCard.querySelector('#qr-input').value;
            const outputEl = qrCard.querySelector('#qr-output');
            if (!input.trim()) {
                outputEl.innerHTML = '<span class="text-muted">Введите данные для генерации.</span>';
                return;
            }
            
            outputEl.innerHTML = '<span class="text-muted">Генерация...</span>';
            
            const res = await apiCall('/api/qr/generate', { input: input });

            if (res.error) {
                outputEl.innerHTML = `<span class="text-danger">${res.error}</span>`;
                return;
            }

            const img = new Image();
            img.src = res.output; // The data URI from the backend
            img.alt = `QR Code for ${input}`;
            img.style.width = '200px';
            img.style.height = '200px';
            
            outputEl.innerHTML = '';
            outputEl.appendChild(img);
        });
    }
    
    // WebSocket Client
    const wsCard = document.getElementById('websocket-client-card');
    if (wsCard) {
        let socket = null;
        const urlInput = wsCard.querySelector('#ws-url');
        const connectBtn = wsCard.querySelector('#ws-connect-btn');
        const disconnectBtn = wsCard.querySelector('#ws-disconnect-btn');
        const statusEl = wsCard.querySelector('#ws-status');
        const messagesEl = wsCard.querySelector('#ws-messages');
        const messageInput = wsCard.querySelector('#ws-message-input');
        const sendBtn = wsCard.querySelector('#ws-send-btn');
        
        const logMessage = (message, type = 'info') => {
            const time = new Date().toLocaleTimeString();
            const logLine = document.createElement('div');
            logLine.innerHTML = `<small class="text-muted">${time}</small> <span class="text-${type}">${message}</span>`;
            messagesEl.appendChild(logLine);
            messagesEl.scrollTop = messagesEl.scrollHeight;
        };

        connectBtn.addEventListener('click', () => {
            const url = urlInput.value;
            if (!url) {
                logMessage('URL не может быть пустым.', 'danger');
                return;
            }

            socket = new WebSocket(url);
            logMessage(`Подключение к ${url}...`, 'info');
            
            socket.onopen = () => {
                logMessage('Соединение установлено.', 'success');
                statusEl.textContent = `Статус: подключено к ${url}`;
                statusEl.className = 'form-text mb-2 text-success';
                connectBtn.disabled = true;
                disconnectBtn.disabled = false;
                messageInput.disabled = false;
                sendBtn.disabled = false;
            };

            socket.onmessage = (event) => {
                logMessage(`RX: ${event.data}`, 'primary');
            };

            socket.onclose = (event) => {
                let reason = event.reason ? `Причина: ${event.reason}` : 'Соединение закрыто.';
                logMessage(`Соединение закрыто (Код: ${event.code}). ${reason}`, 'warning');
                statusEl.textContent = 'Статус: не подключено';
                statusEl.className = 'form-text mb-2';
                connectBtn.disabled = false;
                disconnectBtn.disabled = true;
                messageInput.disabled = true;
                sendBtn.disabled = true;
                socket = null;
            };
            
            socket.onerror = (error) => {
                logMessage('Произошла ошибка WebSocket.', 'danger');
                console.error("WebSocket Error:", error);
            };
        });

        disconnectBtn.addEventListener('click', () => {
            if (socket) {
                socket.close();
            }
        });

        sendBtn.addEventListener('click', () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                const message = messageInput.value;
                if (!message) return;
                socket.send(message);
                logMessage(`TX: ${message}`, 'info');
                messageInput.value = '';
            } else {
                logMessage('Невозможно отправить, сокет не подключен.', 'danger');
            }
        });
    }

    // --- Client-side only tools ---
    document.body.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;
        const card = target.closest('.card');
        if (!card) return;

        if (action === 'php-json-rand-gen') {
            const outputEl = card.querySelector('#php-json-output');
            if (outputEl) {
                outputEl.value = JSON.stringify(generateRandomObject(), null, 2);
            }
            return;
        }

        if (action === 'xml-json-rand-gen') {
            const outputEl = card.querySelector('#xml-json-output');
            if (outputEl) {
                outputEl.value = JSON.stringify(generateRandomObject(), null, 2);
            }
            return;
        }
        
        if (action.startsWith('case-converter-')) {
            const inputEl = card.querySelector('#case-converter-input');
            const outputEl = card.querySelector('#case-converter-output');
            if (!inputEl || !outputEl) return;
            
            const input = inputEl.value;
            // Improved regex to split into words
            const words = input.match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g);

            if (!words) {
                outputEl.textContent = '';
                return;
            }
            
            const lowercasedWords = words.map(x => x.toLowerCase());

            let result = '';
            switch(action) {
                case 'case-converter-camel':
                    result = lowercasedWords.map((word, index) => {
                        if (index === 0) return word;
                        return word.charAt(0).toUpperCase() + word.slice(1);
                    }).join('');
                    // copy from another textarea
                    inputEl.value = result;
                    break;
                case 'case-converter-pascal':
                    result = lowercasedWords.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
                    break;
                case 'case-converter-snake':
                    result = lowercasedWords.join('_');
                    break;
                case 'case-converter-kebab':
                    result = lowercasedWords.join('-');
                    break;
            }
            outputEl.textContent = result;
            // copy from another textarea
            inputEl.value = result;
        }

        if (action === 'diff-run') {
            if (typeof JsDiff === 'undefined') {
                alert('Diff.js library not found.'); return;
            }
            const inputA = card.querySelector('#diff-a');
            const inputB = card.querySelector('#diff-b');
            const outputEl = card.querySelector('#diff-output');
            const statsEl = card.querySelector('#diff-stats');
            const isCaseInsensitive = card.querySelector('#diff-case-insensitive').checked;

            const originalA = inputA.value;
            const originalB = inputB.value;

            const textA = isCaseInsensitive ? originalA.toLowerCase() : originalA;
            const textB = isCaseInsensitive ? originalB.toLowerCase() : originalB;

            const diff = JsDiff.diffChars(textA, textB);
            const fragment = document.createDocumentFragment();
            let addedChars = 0;
            let removedChars = 0;
            let ptrA = 0;
            let ptrB = 0;

            diff.forEach((part) => {
                const span = document.createElement('span');
                const len = part.value.length;
                let originalText;

                if (part.added) {
                    addedChars += len;
                    originalText = originalB.substring(ptrB, ptrB + len);
                    ptrB += len;
                    span.style.color = 'green';
                    span.style.fontWeight = 'bold';
                    span.style.backgroundColor = '#e6ffed';
                } else if (part.removed) {
                    removedChars += len;
                    originalText = originalA.substring(ptrA, ptrA + len);
                    ptrA += len;
                    span.style.color = 'red';
                    span.style.textDecoration = 'line-through';
                    span.style.backgroundColor = '#ffeef0';
                } else {
                    originalText = originalA.substring(ptrA, ptrA + len);
                    ptrA += len;
                    ptrB += len;
                    span.style.color = 'grey';
                }
                span.appendChild(document.createTextNode(originalText));
                fragment.appendChild(span);
            });
            outputEl.innerHTML = '';
            outputEl.appendChild(fragment);

            statsEl.textContent = `Статистика: Добавлено ${addedChars} симв., Удалено ${removedChars} симв.`;
        }

        if (action === 'csv-format') {
            const inputEl = card.querySelector('#csv-format-input');
            const outputEl = card.querySelector('#csv-format-output');
            if (!inputEl || !outputEl) return;

            const csv = inputEl.value.trim();
            if (!csv) {
                outputEl.innerHTML = '';
                return;
            }

            try {
                const result = Papa.parse(csv, {
                    skipEmptyLines: true,
                    header: false, // Treat all rows as arrays
                    dynamicTyping: true
                });

                if (result.errors.length > 0) {
                    outputEl.innerHTML = `<div class="alert alert-danger">Ошибка парсинга CSV: ${result.errors[0].message}</div>`;
                    return;
                }

                const data = result.data;
                if (data.length === 0) {
                    outputEl.innerHTML = '<div class="alert alert-info">Нет данных для отображения.</div>';
                    return;
                }

                const table = document.createElement('table');
                table.className = 'table table-striped table-bordered table-sm';

                // First row is the header
                const headers = data.shift();
                const thead = table.createTHead();
                const headerRow = thead.insertRow();
                for (const headerText of headers) {
                    const th = document.createElement('th');
                    th.textContent = headerText;
                    headerRow.appendChild(th);
                }

                // The rest is the body
                const tbody = table.createTBody();
                for (const rowData of data) {
                    const row = tbody.insertRow();
                    for (let i = 0; i < headers.length; i++) {
                        const cell = row.insertCell();
                        cell.textContent = rowData[i] !== undefined ? rowData[i] : '';
                    }
                }

                outputEl.innerHTML = '';
                outputEl.appendChild(table);

            } catch (e) {
                outputEl.innerHTML = `<div class="alert alert-danger">Ошибка: ${e.message}</div>`;
            }
        }
    });

    // CSV <=> JSON Converter
    const csvJsonCard = document.getElementById('csv-json-card');
    if (csvJsonCard) {
        const csvInput = csvJsonCard.querySelector('#csv-input');
        const jsonOutput = csvJsonCard.querySelector('#csv-json-output');

        csvJsonCard.querySelector('[data-action="csv-to-json"]').addEventListener('click', () => {
            const csv = csvInput.value.trim();
            if (!csv) {
                jsonOutput.value = '';
                return;
            }

            // PapaParse logic for robust CSV parsing
            try {
                 const result = Papa.parse(csv, {
                    header: true,
                    skipEmptyLines: true,
                    dynamicTyping: true
                });

                if (result.errors.length > 0) {
                    console.error("CSV parsing errors:", result.errors);
                     jsonOutput.value = "Ошибка парсинга CSV: " + result.errors.map(e => e.message).join('; ');
                     return;
                }

                jsonOutput.value = JSON.stringify(result.data, null, 2);

            } catch (e) {
                jsonOutput.value = `Ошибка конвертации: ${e.message}`;
            }
        });

        csvJsonCard.querySelector('[data-action="json-to-csv"]').addEventListener('click', () => {
            const json = jsonOutput.value.trim();
            if (!json) {
                csvInput.value = '';
                return;
            }
            try {
                const data = JSON.parse(json);
                if (!Array.isArray(data)) {
                    throw new Error('JSON должен быть массивом объектов.');
                }
                if (data.length === 0) {
                    csvInput.value = '';
                    return;
                }
                // Use PapaParse to unparse JSON to CSV
                const csv = Papa.unparse(data);
                csvInput.value = csv;
            } catch (e) {
                csvInput.value = `Ошибка конвертации: ${e.message}`;
            }
        });
    }

    // API-based tools
    document.body.addEventListener('click', async (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        
        const action = target.dataset.action;
        const card = target.closest('[id$="-card"]');
        if (!card) return;

        let res = {};
        switch(action) {
            case 'base64-encode': res = await apiCall('/api/base64/encode', {input: card.querySelector('#base64-input').value}); break;
            case 'base64-decode': res = await apiCall('/api/base64/decode', {input: card.querySelector('#base64-input').value}); break;
            case 'url-encode': res = await apiCall('/api/url/encode', {input: card.querySelector('#url-input').value}); break;
            case 'url-decode': res = await apiCall('/api/url/decode', {input: card.querySelector('#url-input').value}); break;
            case 'html-encode': res = await apiCall('/api/html/encode', {input: card.querySelector('#html-input').value}); break;
            case 'html-decode': res = await apiCall('/api/html/decode', {input: card.querySelector('#html-input').value}); break;
            case 'slugify': res = await apiCall('/api/slugify', {input: card.querySelector('#slugify-input').value}); break;
            case 'uuid-generate': res = await apiCall('/api/uuid/generate', null, 'GET'); break;
            case 'php-serialize': res = await apiCall('/api/php/serialize', {input: card.querySelector('#php-input').value}); break;
            case 'php-unserialize': res = await apiCall('/api/php/unserialize', {input: card.querySelector('#php-input').value}); break;
            case 'php-unserialize-fix': res = await apiCall('/api/php/unserialize/fix', {input: card.querySelector('#php-input').value}); break;
            case 'php-array-to-json': {
                const input = card.querySelector('#php-array-input').value;
                res = await apiCall('/api/php/array-to-json', { input });
                const outputEl = card.querySelector('#php-json-output');
                if (res.error) {
                    outputEl.value = res.error;
                } else {
                    outputEl.value = res.output;
                }
                return; // Prevent default output handling
            }
            case 'json-to-php-array': {
                const input = card.querySelector('#php-json-output').value;
                res = await apiCall('/api/json-to-php-array', { input });
                const outputEl = card.querySelector('#php-array-input');
                if (res.error) {
                    outputEl.value = res.error;
                } else {
                    outputEl.value = res.output;
                }
                return; // Prevent default output handling
            }
            case 'xml-to-json': {
                const input = card.querySelector('#xml-input').value;
                res = await apiCall('/api/xml-to-json', { input });
                const outputEl = card.querySelector('#xml-json-output');
                if (res.error) {
                    outputEl.value = res.error;
                } else {
                    outputEl.value = res.output;
                }
                return;
            }
            case 'json-to-xml': {
                const input = card.querySelector('#xml-json-output').value;
                res = await apiCall('/api/json-to-xml', { input });
                const outputEl = card.querySelector('#xml-input');
                if (res.error) {
                    outputEl.value = res.error;
                } else {
                    outputEl.value = res.output;
                }
                return;
            }
            case 'json-pretty': 
            case 'json-minify': {
                const outputEl = card.querySelector('#json-output');
                const validationOutputEl = card.querySelector('#json-validation-output');
                const apiPath = action === 'json-pretty' ? '/api/json/pretty' : '/api/json/minify';

                res = await apiCall(apiPath, {input: card.querySelector('#json-input').value});
                
                if (res.error) {
                    validationOutputEl.textContent = res.error;
                    validationOutputEl.classList.remove('text-success');
                    validationOutputEl.classList.add('text-danger');
                    outputEl.textContent = '';
                } else {
                    outputEl.textContent = res.output;
                    validationOutputEl.textContent = ''; // Clear validation message on success
                }
                return; // Prevent default output handling
            }
            case 'json-validate': {
                const validationOutputEl = card.querySelector('#json-validation-output');
                res = await apiCall('/api/json/validate', {input: card.querySelector('#json-input').value});
                if (res.error) {
                    validationOutputEl.textContent = res.error;
                    validationOutputEl.classList.remove('text-success');
                    validationOutputEl.classList.add('text-danger');
                } else {
                    validationOutputEl.textContent = res.output;
                    validationOutputEl.classList.remove('text-danger');
                    validationOutputEl.classList.add('text-success');
                }
                // Clear the main output for this action
                const outputEl = card.querySelector('#json-output');
                if(outputEl) outputEl.textContent = '';
                return; // Prevent default output handling
            }
            case 'ts-now': {
                const tsInput = card.querySelector('#ts-input');
                tsInput.value = Math.floor(Date.now() / 1000);
                res = await apiCall('/api/timestamp/to-time', {input: tsInput.value});
                break;
            }
            case 'ts-to-time': res = await apiCall('/api/timestamp/to-time', {input: card.querySelector('#ts-input').value}); break;
            case 'ts-to-timestamp': res = await apiCall('/api/timestamp/to-timestamp', {input: card.querySelector('#ts-input').value}); break;
            case 'ts-add':
            case 'ts-subtract':
                const manipulateValue = card.querySelector('#ts-manipulate-value').value;
                const manipulateUnit = card.querySelector('#ts-manipulate-unit').value;
                const operation = action === 'ts-add' ? 'add' : 'subtract';
                res = await apiCall('/api/timestamp/manipulate', {
                    input: card.querySelector('#ts-input').value,
                    value: parseInt(manipulateValue, 10),
                    unit: manipulateUnit,
                    operation: operation
                });
                if (!res.error) {
                    card.querySelector('#ts-input').value = res.timestamp;
                    card.querySelector('#ts-output').textContent = res.output;
                }
                break;
            case 'color-convert': res = await apiCall('/api/color/convert', {input: card.querySelector('#color-input').value}); break;
            case 'keccak256': res = await apiCall('/api/keccak256', {input: card.querySelector('#keccak-input').value}); break;
            case 'mnemonic-generate': res = await apiCall(`/api/mnemonic/generate?length=${card.querySelector('#mnemonic-length').value}`, null, 'GET'); break;
            case 'hd-wallet-generate': 
                res = await apiCall('/api/hd-wallet/generate', {
                    mnemonic: card.querySelector('#hd-mnemonic').value,
                    password: card.querySelector('#hd-password').value,
                    path: card.querySelector('#hd-path').value
                }); 
                break;
            case 'eth-address-validate': 
                const ethAddrInput = card.querySelector('#eth-address-input');
                const ethAddrOutput = card.querySelector('#eth-address-output');
                res = await apiCall('/api/eth/address/validate', {input: ethAddrInput.value}); 
                if (res.error) {
                    ethAddrOutput.textContent = res.error;
                    ethAddrOutput.className = 'form-text fw-bold text-danger';
                } else {
                    ethAddrOutput.textContent = res.output;
                    ethAddrOutput.className = 'form-text fw-bold text-success';
                }
                return;
            case 'btc-address-validate': 
                const btcAddrInput = card.querySelector('#btc-address-input');
                const btcAddrOutput = card.querySelector('#btc-address-output');
                res = await apiCall('/api/btc/address/validate', {input: btcAddrInput.value}); 
                if (res.error) {
                    btcAddrOutput.textContent = res.error;
                    btcAddrOutput.className = 'form-text fw-bold text-danger';
                } else {
                    btcAddrOutput.textContent = res.output;
                    btcAddrOutput.className = 'form-text fw-bold text-success';
                }
                return;
            case 'btc-wallet-generate':
                const addrType = card.querySelector('#btc-addr-type').value;
                const addrOut = card.querySelector('#btc-address-gen-output');
                const pubKeyOut = card.querySelector('#btc-pubkey-gen-output');
                const privKeyOut = card.querySelector('#btc-privkey-gen-output');

                addrOut.textContent = 'Генерация...';
                pubKeyOut.textContent = '';
                privKeyOut.textContent = '';

                res = await apiCall('/api/btc/wallet/generate', { type: addrType });
                
                if (res.error) {
                    addrOut.textContent = res.error;
                } else {
                    addrOut.textContent = res.address;
                    pubKeyOut.textContent = res.public_key_hex;
                    privKeyOut.textContent = res.private_key_wif;
                }
                return;
            case 'eth-gas-price':
                const gasPriceOutput = card.querySelector('#gas-price-output');
                gasPriceOutput.textContent = 'делаем запрос...';
                res = await apiCall('/api/eth/gas-price', null, 'GET');
                if (res.error) {
                    gasPriceOutput.textContent = res.error;
                } else {
                    gasPriceOutput.textContent = res.output;
                }
                return;
            case 'btc-fee-estimator':
                const btcFeeOutput = card.querySelector('#btc-fee-output');
                btcFeeOutput.textContent = 'делаем запрос...';
                res = await apiCall('/api/btc/fee-estimator', null, 'GET');
                if (res.error) {
                    btcFeeOutput.textContent = res.error;
                } else {
                    btcFeeOutput.textContent = res.output;
                }
                return;
            case 'jwt-decode': 
                res = await apiCall('/api/jwt/decode', {
                    input: card.querySelector('#jwt-input').value,
                    secret: card.querySelector('#jwt-decode-secret').value
                }); 
                break;
            case 'jwt-encode': 
                res = await apiCall('/api/jwt/encode', {
                    payload: card.querySelector('#jwt-payload').value,
                    secret: card.querySelector('#jwt-secret').value,
                    algorithm: card.querySelector('#jwt-algorithm').value,
                });
                break;
            case 'hash-md5': res = await apiCall('/api/hash', {input: card.querySelector('#hash-input').value, type: 'md5'}); break;
            case 'hash-sha1': res = await apiCall('/api/hash', {input: card.querySelector('#hash-input').value, type: 'sha1'}); break;
            case 'hash-sha256': res = await apiCall('/api/hash', {input: card.querySelector('#hash-input').value, type: 'sha256'}); break;
            case 'hmac-sha1': res = await apiCall('/api/hmac/generate', {input: card.querySelector('#hmac-input').value, secret: card.querySelector('#hmac-secret').value, type: 'sha1'}); break;
            case 'hmac-sha256': res = await apiCall('/api/hmac/generate', {input: card.querySelector('#hmac-input').value, secret: card.querySelector('#hmac-secret').value, type: 'sha256'}); break;
            case 'hmac-sha512': res = await apiCall('/api/hmac/generate', {input: card.querySelector('#hmac-input').value, secret: card.querySelector('#hmac-secret').value, type: 'sha512'}); break;
            case 'bcrypt-generate': res = await apiCall('/api/bcrypt/generate', {input: card.querySelector('#bcrypt-input').value}); break;
            case 'bcrypt-validate':
                res = await apiCall('/api/bcrypt/validate', {
                    password: card.querySelector('#bcrypt-input').value,
                    hash: card.querySelector('#bcrypt-hash').value
                });
                break;
            case 'encoding-fix':
                const strategy = target.dataset.strategy;
                res = await apiCall('/api/encoding/fix', {
                    input: card.querySelector('#encoding-fixer-input').value,
                    strategy: strategy
                });
                break;
            case 'json-to-code-run':
                const lang = card.querySelector('#json-to-code-lang').value;
                const jsonInput = card.querySelector('#json-to-code-input').value;
                res = await apiCall('/api/json-to-code', { input: jsonInput, lang: lang });
                break;
            case 'svg-minify':
                res = await apiCall('/api/svg/minify', { input: card.querySelector('#svg-input').value });
                break;
        }

        const outputEl = card.querySelector('[id$="-output"]');
        if(outputEl && (res.output || res.error)) {
            outputEl.textContent = res.error || res.output;
        }
    });

    // --- Client-side only tools ---

    // Global helper for random object generation
    const generateRandomObject = () => {
        const words = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "kappa", "lambda", "mu", "nu", "xi", "omicron", "pi", "rho"];
        const randomWord = () => words[Math.floor(Math.random() * words.length)];
        const randomNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
        
        return {
            id: randomNum(100, 9999),
            name: `${randomWord().charAt(0).toUpperCase() + randomWord().slice(1)} ${randomWord().charAt(0).toUpperCase() + randomWord().slice(1)}`,
            email: `${randomWord()}@example.com`,
            isActive: Math.random() > 0.5,
            roles: [randomWord(), randomWord(), randomWord()],
            address: {
                street: `${randomNum(1, 999)} ${randomWord()} Ave`,
                city: `${randomWord().charAt(0).toUpperCase() + randomWord().slice(1)}ville`,
                zip: `${randomNum(10000, 99999)}`
            },
            preferences: {
                theme: Math.random() > 0.5 ? 'dark' : 'light',
                notifications: {
                    email: Math.random() > 0.5,
                    sms: Math.random() > 0.5
                }
            },
            lastLogin: new Date(Date.now() - randomNum(1000 * 60 * 60, 1000 * 60 * 60 * 24 * 30)).toISOString(),
            nullValue: null,
            emptyArray: [],
            temperature: parseFloat((Math.random() * 30 + 5).toFixed(1))
        };
    };

    // Lorem Ipsum
    const loremCard = document.getElementById('lorem-ipsum-card');
    if (loremCard) {
        loremCard.querySelector('[data-action="lorem-generate"]').addEventListener('click', () => {
            const lengthInput = loremCard.querySelector('#lorem-length');
            const outputEl = loremCard.querySelector('#lorem-output');
            const loremText = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. ";
            const length = parseInt(lengthInput.value, 10);

            if (isNaN(length) || length <= 0) {
                outputEl.textContent = "Пожалуйста, введите корректную длину.";
                return;
            }
            let result = '';
            while (result.length < length) { result += loremText; }
            result = result.substring(0, length);
            const lastSpace = result.lastIndexOf(' ');
            if (lastSpace > 0 && result.length < loremText.length) {
                 result = result.substring(0, lastSpace) + '...';
            }
            outputEl.textContent = result;
        });
    }

    // Cron Job Generator
    const cronCard = document.getElementById('cron-generator-card');
    if (cronCard) {
        const minuteEl = cronCard.querySelector('#cron-minute');
        const hourEl = cronCard.querySelector('#cron-hour');
        const dayMonthEl = cronCard.querySelector('#cron-day-month');
        const monthEl = cronCard.querySelector('#cron-month');
        const dayWeekEl = cronCard.querySelector('#cron-day-week');
        const outputEl = cronCard.querySelector('#cron-output');

        const updateCron = () => {
            const minute = minuteEl.value || '*';
            const hour = hourEl.value || '*';
            const dayMonth = dayMonthEl.value || '*';
            const month = monthEl.value || '*';
            const dayWeek = dayWeekEl.value || '*';
            outputEl.textContent = `${minute} ${hour} ${dayMonth} ${month} ${dayWeek}`;
        };

        [minuteEl, hourEl, dayMonthEl, monthEl, dayWeekEl].forEach(el => {
            el.addEventListener('input', updateCron);
        });

        updateCron(); // Initial call
    }

    // Number Base Converter
    const numBaseCard = document.getElementById('number-base-converter-card');
    if (numBaseCard) {
        const decEl = numBaseCard.querySelector('#number-base-dec');
        const hexEl = numBaseCard.querySelector('#number-base-hex');
        const binEl = numBaseCard.querySelector('#number-base-bin');
        const octEl = numBaseCard.querySelector('#number-base-oct');
        const allFields = [decEl, hexEl, binEl, octEl];

        numBaseCard.addEventListener('input', (e) => {
            const target = e.target;
            if (!target.id.startsWith('number-base-')) return;

            const fromBase = parseInt(target.dataset.base, 10);
            const value = target.value;

            if (value === '') {
                allFields.forEach(field => field.value = '');
                return;
            }

            const num = parseInt(value, fromBase);

            if (isNaN(num)) {
                allFields.forEach(field => {
                    if (field !== target) field.value = '';
                });
                return;
            }

            decEl.value = num.toString(10);
            hexEl.value = num.toString(16);
            binEl.value = num.toString(2);
            octEl.value = num.toString(8);
        });
    }

    // SemVer Validator
    const semverCard = document.getElementById('semver-validator-card');
    if (semverCard) {
        const inputEl = semverCard.querySelector('#semver-input');
        const outputEl = semverCard.querySelector('#semver-output');
        const semverRegex = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

        inputEl.addEventListener('input', () => {
            const version = inputEl.value;
            if (version === '') {
                outputEl.textContent = '';
                return;
            }
            if (semverRegex.test(version)) {
                outputEl.textContent = 'Валидная SemVer строка.';
                outputEl.className = 'form-text fw-bold text-success';
            } else {
                outputEl.textContent = 'Невалидная SemVer строка.';
                outputEl.className = 'form-text fw-bold text-danger';
            }
        });
    }

    // SQL Constructor
    const sqlCard = document.getElementById('sql-constructor-card');
    if (sqlCard) {
        const typeEl = sqlCard.querySelector('#sql-type');
        const tableEl = sqlCard.querySelector('#sql-table');
        const fieldsEl = sqlCard.querySelector('#sql-fields');
        const valuesEl = sqlCard.querySelector('#sql-values');
        const whereEl = sqlCard.querySelector('#sql-where');
        const groupbyEl = sqlCard.querySelector('#sql-groupby');
        const havingEl = sqlCard.querySelector('#sql-having');
        const limitEl = sqlCard.querySelector('#sql-limit');
        const offsetEl = sqlCard.querySelector('#sql-offset');
        const outputEl = sqlCard.querySelector('#sql-output');

        const valuesContainer = sqlCard.querySelector('#sql-values-container');
        const whereContainer = sqlCard.querySelector('#sql-where-container');
        const fieldsContainer = sqlCard.querySelector('#sql-fields-container');
        const selectAdvancedContainer = sqlCard.querySelector('#sql-select-advanced-container');

        const importEl = sqlCard.querySelector('#sql-import');
        const importParseBtn = sqlCard.querySelector('[data-action="sql-import-parse"]');
        const randGenBtn = sqlCard.querySelector('[data-action="sql-rand-gen"]');

        const updateSQL = () => {
            const type = typeEl.value;
            const table = tableEl.value || '<table>';
            const fields = fieldsEl.value;
            const values = valuesEl.value;
            const where = whereEl.value;
            const groupby = groupbyEl.value;
            const having = havingEl.value;
            const limit = limitEl.value;
            const offset = offsetEl.value;

            let query = '';

            // Manage container visibility
            fieldsContainer.style.display = 'none';
            valuesContainer.style.display = 'none';
            whereContainer.style.display = 'none';
            selectAdvancedContainer.style.display = 'none';

            switch (type) {
                case 'select':
                    fieldsContainer.style.display = 'block';
                    whereContainer.style.display = 'block';
                    selectAdvancedContainer.style.display = 'flex'; // it's a row, so flex
                    query = `SELECT ${fields || '*'} FROM ${table}`;
                    if (where) query += ` WHERE ${where}`;
                    if (groupby) query += ` GROUP BY ${groupby}`;
                    if (having) query += ` HAVING ${having}`;
                    if (limit) query += ` LIMIT ${limit}`;
                    if (offset) query += ` OFFSET ${offset}`;
                    break;
                case 'insert':
                    fieldsContainer.style.display = 'block';
                    valuesContainer.style.display = 'block';
                    query = `INSERT INTO ${table} (${fields || '<fields>'}) VALUES (${values || '<values>'});`;
                    break;
                case 'update':
                    fieldsContainer.style.display = 'block';
                    whereContainer.style.display = 'block';
                    const fieldUpdates = fields.split(',').map(f => `${f.trim()} = ?`).join(', ');
                    query = `UPDATE ${table} SET ${fieldUpdates || '<field> = <value>'}`;
                    if (where) query += ` WHERE ${where}`;
                    break;
                case 'delete':
                    whereContainer.style.display = 'block';
                    query = `DELETE FROM ${table}`;
                    if (where) query += ` WHERE ${where}`;
                    break;
            }
            outputEl.textContent = query + ';';
        };

        const parseAndFillSql = (sql) => {
            sql = sql.replace(/\s+/g, ' ').trim();

            let match;

            // INSERT
            match = sql.match(/^insert into\s+`?(\w+)`?\s+\((.*?)\)\s+values\s+\((.*?)\)/i);
            if (match) {
                typeEl.value = 'insert';
                tableEl.value = match[1];
                fieldsEl.value = match[2].replace(/[`']/g, '');
                valuesEl.value = match[3];
                whereEl.value = '';
                groupbyEl.value = '';
                havingEl.value = '';
                limitEl.value = '';
                offsetEl.value = '';
                return;
            }

            // UPDATE
            match = sql.match(/^update\s+`?(\w+)`?\s+set\s+(.*?)\s+where\s+(.*)/i);
            if (match) {
                typeEl.value = 'update';
                tableEl.value = match[1];
                const setPart = match[2];
                const fields = setPart.split(',').map(s => s.split('=')[0].trim().replace(/[`']/g, ''));
                fieldsEl.value = fields.join(', ');
                valuesEl.value = '';
                whereEl.value = match[3].replace(/;$/, '');
                groupbyEl.value = '';
                havingEl.value = '';
                limitEl.value = '';
                offsetEl.value = '';
                return;
            }

            // DELETE
            match = sql.match(/^delete from\s+`?(\w+)`?\s+where\s+(.*)/i);
            if (match) {
                typeEl.value = 'delete';
                tableEl.value = match[1];
                fieldsEl.value = '';
                valuesEl.value = '';
                whereEl.value = match[2].replace(/;$/, '');
                groupbyEl.value = '';
                havingEl.value = '';
                limitEl.value = '';
                offsetEl.value = '';
                return;
            }

            // SELECT
            match = sql.match(/^select\s+(.*?)\s+from\s+`?(\w+)`?(?:\s+where\s+(.*?))?(?:\s+group by\s+(.*?))?(?:\s+having\s+(.*?))?(?:\s+limit\s+(\d+))?(?:\s+offset\s+(\d+))?/i);
            if (match) {
                typeEl.value = 'select';
                fieldsEl.value = (match[1] || '').replace(/[`']/g, '').replace(/;$/, '');
                tableEl.value = match[2] || '';
                whereEl.value = (match[3] || '').replace(/;$/, '');
                groupbyEl.value = (match[4] || '').replace(/;$/, '');
                havingEl.value = (match[5] || '').replace(/;$/, '');
                limitEl.value = (match[6] || '').replace(/;$/, '');
                offsetEl.value = (match[7] || '').replace(/;$/, '');
                valuesEl.value = '';
                return;
            }
        };

        const generateRandomSql = () => {
            const queryTypes = ['select', 'insert', 'update', 'delete'];
            const tables = ['users', 'products', 'orders', 'categories', 'articles'];
            const userColumns = ['id', 'name', 'email', 'password', 'created_at'];
            const productColumns = ['id', 'name', 'description', 'price', 'stock'];
            const orderColumns = ['id', 'user_id', 'product_id', 'quantity', 'total_price', 'order_date'];

            const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

            const type = randomItem(queryTypes);
            const table = randomItem(tables);
            let columns;

            switch (table) {
                case 'products': columns = productColumns; break;
                case 'orders': columns = orderColumns; break;
                default: columns = userColumns;
            }

            typeEl.value = type;
            tableEl.value = table;

            // Reset all fields first
            fieldsEl.value = '';
            valuesEl.value = '';
            whereEl.value = '';
            groupbyEl.value = '';
            havingEl.value = '';
            limitEl.value = '';
            offsetEl.value = '';

            switch (type) {
                case 'select':
                    fieldsEl.value = [columns[1], columns[2]].join(', ');
                    whereEl.value = `${columns[0]} = ${Math.floor(Math.random() * 100) + 1}`;
                    if(Math.random() > 0.5) {
                        limitEl.value = 10;
                        offsetEl.value = Math.floor(Math.random() * 5) * 10;
                    }
                    if(Math.random() > 0.7) {
                        groupbyEl.value = columns[1];
                        havingEl.value = `COUNT(${columns[0]}) > 1`;
                    }
                    break;
                case 'insert':
                    fieldsEl.value = [columns[1], columns[2]].join(', ');
                    valuesEl.value = ["'some string'", "'another string'"].join(', ');
                    break;
                case 'update':
                    fieldsEl.value = columns[1];
                    whereEl.value = `${columns[0]} = ${Math.floor(Math.random() * 100) + 1}`;
                    break;
                case 'delete':
                    whereEl.value = `${columns[0]} = ${Math.floor(Math.random() * 100) + 1}`;
                    break;
            }
        };

        if (importParseBtn) {
            importParseBtn.addEventListener('click', () => {
                const input = importEl.value.trim();
                if (!input) return;

                try {
                    const json = JSON.parse(input);
                    if (typeof json !== 'object' || json === null || Array.isArray(json)) {
                        throw new Error("JSON is not an object.");
                    }

                    typeEl.value = (json.type || 'select').toLowerCase();
                    tableEl.value = json.table || '';
                    fieldsEl.value = Array.isArray(json.fields) ? json.fields.join(', ') : (json.fields || '');
                    valuesEl.value = Array.isArray(json.values) ? json.values.map(v => typeof v === 'string' ? `'${v}'` : v).join(', ') : (json.values || '');
                    whereEl.value = json.where || '';
                    groupbyEl.value = json.groupby || '';
                    havingEl.value = json.having || '';
                    limitEl.value = json.limit || '';
                    offsetEl.value = json.offset || '';


                    updateSQL();
                    return;
                } catch (e) {
                    // Not JSON, try SQL
                }

                parseAndFillSql(input);
                updateSQL();
            });
        }
        
        if (randGenBtn) {
            randGenBtn.addEventListener('click', () => {
                generateRandomSql();
                updateSQL();
            });
        }

        [typeEl, tableEl, fieldsEl, valuesEl, whereEl, groupbyEl, havingEl, limitEl, offsetEl].forEach(el => {
            el.addEventListener('input', updateSQL);
        });

        updateSQL(); // Initial call
    }

    // Password Generator
    const phpSerializeCard = document.getElementById('php-serialize-card');
    if (phpSerializeCard) {
        phpSerializeCard.querySelector('[data-action="php-rand-gen"]').addEventListener('click', () => {
            const inputEl = phpSerializeCard.querySelector('#php-input');
            const randomObj = generateRandomObject();
            inputEl.value = JSON.stringify(randomObj, null, 2);
        });
    }

    const jsonCard = document.getElementById('json-card');
    if (jsonCard) {
        jsonCard.querySelector('[data-action="json-rand-gen"]').addEventListener('click', () => {
            const inputEl = jsonCard.querySelector('#json-input');
            const randomObj = generateRandomObject();
            inputEl.value = JSON.stringify(randomObj, null, 2);
        });
    }

    const passwordCard = document.getElementById('password-card');
    if (passwordCard) {
        const outputEl = passwordCard.querySelector('#password-output');
        const strengthBar = passwordCard.querySelector('#password-strength-bar');
        const strengthText = passwordCard.querySelector('#password-strength-text');

        const calculateStrength = (password) => {
            let score = 0;
            if (!password) return { score: 0, label: '', color: 'bg-danger', width: '0%' };

            // Award points for character types
            if (/[a-z]/.test(password)) score++;
            if (/[A-Z]/.test(password)) score++;
            if (/[0-9]/.test(password)) score++;
            if (/[^a-zA-Z0-9]/.test(password)) score++;

            // Award points for length
            if (password.length >= 12) score++;
            if (password.length >= 16) score++;
            
            let label = 'Очень слабый';
            let color = 'bg-danger';
            let width = '20%';

            switch (score) {
                case 0:
                case 1:
                case 2:
                    label = 'Очень слабый';
                    color = 'bg-danger';
                    width = '20%';
                    break;
                case 3:
                    label = 'Слабый';
                    color = 'bg-warning';
                    width = '40%';
                    break;
                case 4:
                    label = 'Средний';
                    color = 'bg-info';
                    width = '60%';
                    break;
                case 5:
                    label = 'Хороший';
                    color = 'bg-primary';
                    width = '80%';
                    break;
                case 6:
                    label = 'Отличный';
                    color = 'bg-success';
                    width = '100%';
                    break;
            }
             return { score, label, color, width };
        };

        const updateStrengthUI = (password) => {
            const { label, color, width } = calculateStrength(password);
            strengthText.textContent = label;
            strengthBar.className = `progress-bar ${color}`;
            strengthBar.style.width = width;
            strengthBar.setAttribute('aria-valuenow', width.replace('%', ''));
        };

        passwordCard.querySelector('[data-action="pass-generate"]').addEventListener('click', () => {
            const length = parseInt(passwordCard.querySelector('#pass-length').value, 10);
            const useUpper = passwordCard.querySelector('#pass-upper').checked;
            const useLower = passwordCard.querySelector('#pass-lower').checked;
            const useNumbers = passwordCard.querySelector('#pass-numbers').checked;
            const useSymbols = passwordCard.querySelector('#pass-symbols').checked;
            
            const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
            const numberChars = '0123456789';
            const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

            let charPool = '';
            let guaranteedChars = [];
            
            if (useUpper) {
                charPool += upperChars;
                guaranteedChars.push(upperChars[Math.floor(Math.random() * upperChars.length)]);
            }
            if (useLower) {
                charPool += lowerChars;
                guaranteedChars.push(lowerChars[Math.floor(Math.random() * lowerChars.length)]);
            }
            if (useNumbers) {
                charPool += numberChars;
                guaranteedChars.push(numberChars[Math.floor(Math.random() * numberChars.length)]);
            }
            if (useSymbols) {
                charPool += symbolChars;
                guaranteedChars.push(symbolChars[Math.floor(Math.random() * symbolChars.length)]);
            }

            if (charPool === '' || length <= 0) {
                outputEl.textContent = 'Выберите хотя бы один набор символов и укажите длину.';
                updateStrengthUI('');
                return;
            }
            
            if (length < guaranteedChars.length) {
                outputEl.textContent = 'Длина должна быть не меньше количества выбранных наборов символов.';
                updateStrengthUI('');
                return;
            }

            let password = guaranteedChars.join('');
            const remainingLength = length - password.length;

            for (let i = 0; i < remainingLength; i++) {
                const randomIndex = Math.floor(Math.random() * charPool.length);
                password += charPool[randomIndex];
            }
            
            // Shuffle the password to mix the guaranteed characters
            password = password.split('').sort(() => 0.5 - Math.random()).join('');

            outputEl.textContent = password;
            updateStrengthUI(password);
        });
        
        // Initial UI update
        updateStrengthUI('');
    }

    // YAML <=> JSON Converter
    const yamlJsonCard = document.getElementById('yaml-json-card');
    if (yamlJsonCard) {
        const yamlInput = yamlJsonCard.querySelector('#yaml-input');
        const jsonOutput = yamlJsonCard.querySelector('#yaml-json-output');

        yamlJsonCard.querySelector('[data-action="yaml-to-json"]').addEventListener('click', () => {
            try {
                if (typeof jsyaml === 'undefined') {
                    jsonOutput.value = "Ошибка: библиотека js-yaml не загружена.";
                    return;
                }
                const doc = jsyaml.load(yamlInput.value);
                jsonOutput.value = JSON.stringify(doc, null, 2);
            } catch (e) {
                jsonOutput.value = `Некорректный YAML: ${e.message}`;
            }
        });

        yamlJsonCard.querySelector('[data-action="json-to-yaml"]').addEventListener('click', () => {
            try {
                if (typeof jsyaml === 'undefined') {
                    yamlInput.value = "Ошибка: библиотека js-yaml не загружена.";
                    return;
                }
                const doc = JSON.parse(jsonOutput.value);
                yamlInput.value = jsyaml.dump(doc);
            } catch (e) {
                yamlInput.value = `Некорректный JSON: ${e.message}`;
            }
        });

        yamlJsonCard.querySelector('[data-action="yaml-rand-gen"]').addEventListener('click', () => {
            if (typeof jsyaml === 'undefined') {
                yamlInput.value = "Ошибка: библиотека js-yaml не загружена.";
                return;
            }
            const randomObj = generateRandomObject();
            yamlInput.value = jsyaml.dump(randomObj);
        });
    }

    // Image to Base64 Converter
    const imgToBase64Card = document.getElementById('image-to-base64-card');
    if (imgToBase64Card) {
        const inputEl = imgToBase64Card.querySelector('#img-to-base64-input');
        const outputEl = imgToBase64Card.querySelector('#image-to-base64-output');
        const previewEl = imgToBase64Card.querySelector('#img-to-base64-preview');

        inputEl.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) {
                outputEl.textContent = '';
                previewEl.innerHTML = '';
                return;
            }

            const reader = new FileReader();

            reader.onload = (e) => {
                const base64String = e.target.result;
                outputEl.textContent = base64String;

                const img = document.createElement('img');
                img.src = base64String;
                img.style.maxWidth = '100%';
                img.style.maxHeight = '200px';
                
                previewEl.innerHTML = '';
                previewEl.appendChild(img);
            };

            reader.onerror = (e) => {
                outputEl.textContent = `Ошибка чтения файла: ${e.target.error.name}`;
                previewEl.innerHTML = '';
            };

            reader.readAsDataURL(file);
        });
    }

    // Credit Card Validator
    const ccValidatorCard = document.getElementById('cc-validator-card');
    if (ccValidatorCard) {
        // --- Validator Logic ---
        const inputEl = ccValidatorCard.querySelector('#cc-input');
        const outputEl = ccValidatorCard.querySelector('#cc-output');

        const cardTypes = {
            visa: /^4[0-9]{12}(?:[0-9]{3})?$/,
            mastercard: /^5[1-5][0-9]{14}$/,
            amex: /^3[47][0-9]{13}$/,
            discover: /^6(?:011|5[0-9]{2})[0-9]{12}$/,
            mir: /^220[0-4][0-9]{12}$/,
            unionpay: /^(62|81)[0-9]{14,17}$/,
            diners: /^3(?:0[0-5]|[68][0-9])[0-9]{11}$/,
            jcb: /^(?:2131|1800|35\d{3})\d{11}$/
        };

        const getCardType = (number) => {
            for (const type in cardTypes) {
                if (cardTypes[type].test(number)) {
                    // Custom naming for display
                    if (type === 'amex') return 'American Express';
                    if (type === 'unionpay') return 'UnionPay';
                    if (type === 'mir') return 'МИР';
                    return type.charAt(0).toUpperCase() + type.slice(1);
                }
            }
            return 'Неизвестный тип';
        };

        const luhnCheck = (val) => {
            let sum = 0;
            let shouldDouble = false;
            for (let i = val.length - 1; i >= 0; i--) {
                let digit = parseInt(val.charAt(i));
                if (shouldDouble) {
                    if ((digit *= 2) > 9) digit -= 9;
                }
                sum += digit;
                shouldDouble = !shouldDouble;
            }
            return (sum % 10) === 0;
        };

        const validateCard = () => {
            const cardNumber = inputEl.value.replace(/\s+/g, '');
            if (cardNumber.length === 0) {
                 outputEl.textContent = '';
                 return;
            }
            if (!/^\d+$/.test(cardNumber)) {
                outputEl.textContent = 'Введите только цифры.';
                outputEl.className = 'form-text fw-bold text-danger';
                return;
            }
            if (cardNumber.length < 13) {
                 outputEl.textContent = 'Неполный номер...';
                 outputEl.className = 'form-text fw-bold text-muted';
                 return;
            }

            const isValid = luhnCheck(cardNumber);
            const cardType = getCardType(cardNumber);

            if (isValid) {
                outputEl.textContent = `Номер валиден. Тип: ${cardType}`;
                outputEl.className = 'form-text fw-bold text-success';
            } else {
                outputEl.textContent = `Номер невалиден. Тип: ${cardType}`;
                outputEl.className = 'form-text fw-bold text-danger';
            }
        };
        inputEl.addEventListener('input', validateCard);

        // --- Generator Logic ---
        const genButton = ccValidatorCard.querySelector('[data-action="cc-generate"]');
        const genTypeSelect = ccValidatorCard.querySelector('#cc-gen-type');
        const genOutputEl = ccValidatorCard.querySelector('#cc-gen-output');

        const generationRules = {
            visa: { prefixes: ['4'], length: 16 },
            mastercard: { prefixes: ['51', '52', '53', '54', '55'], length: 16 },
            amex: { prefixes: ['34', '37'], length: 15 },
            discover: { prefixes: ['6011', '65'], length: 16 },
            mir: { prefixes: ['2200', '2201', '2202', '2203', '2204'], length: 16 },
            unionpay: { prefixes: ['62', '81'], length: 16 } // Generating 16-digit for simplicity
        };

        const findCheckDigit = (partialNumber) => {
            for (let i = 0; i < 10; i++) {
                if (luhnCheck(partialNumber + i)) {
                    return i;
                }
            }
            return -1; // Should not happen
        };

        const generateNumber = (type) => {
            const rules = generationRules[type];
            if (!rules) return 'Неизвестный тип карты';

            const prefix = rules.prefixes[Math.floor(Math.random() * rules.prefixes.length)];
            let number = prefix;
            
            const randomLength = rules.length - prefix.length - 1;
            for (let i = 0; i < randomLength; i++) {
                number += Math.floor(Math.random() * 10);
            }
            
            const checkDigit = findCheckDigit(number);
            number += checkDigit;

            return number;
        };

        genButton.addEventListener('click', () => {
            const cardType = genTypeSelect.value;
            // For now, generate one card. Can be extended to generate multiple.
            const newCard = generateNumber(cardType);
            genOutputEl.value = newCard;
        });
    }

    // RegEx Tester
    const regexCard = document.getElementById('regex-card');
    if (regexCard) {
        const patternEl = regexCard.querySelector('#regex-pattern');
        const flagsEl = regexCard.querySelector('#regex-flags');
        const inputEl = regexCard.querySelector('#regex-input');
        const outputEl = regexCard.querySelector('#regex-output');

        const testRegex = () => {
            const pattern = patternEl.value;
            const flags = flagsEl.value;
            const text = inputEl.value;
            if (!pattern || !text) {
                outputEl.textContent = ''; return;
            }
            try {
                const regex = new RegExp(pattern, flags);
                const matches = Array.from(text.matchAll(regex));
                if (matches.length === 0) {
                    outputEl.textContent = 'Совпадений не найдено.'; return;
                }
                let output = `Найдено совпадений: ${matches.length}\n\n`;
                matches.forEach((match, i) => {
                    output += `Совпадение #${i + 1}:\n`;
                    output += `  Full match: "${match[0]}" (index: ${match.index})\n`;
                    if (match.length > 1) {
                        output += `  Groups:\n`;
                        match.slice(1).forEach((group, j) => {
                            output += `    ${j + 1}: "${group || ''}"\n`;
                        });
                    }
                    output += '\n';
                });
                outputEl.textContent = output;
            } catch (e) {
                outputEl.textContent = `Ошибка в регулярном выражении: ${e.message}`;
            }
        };
        patternEl.addEventListener('input', testRegex);
        flagsEl.addEventListener('input', testRegex);
        inputEl.addEventListener('input', testRegex);
    }

    // Color Picker
    const colorPickerCard = document.getElementById('color-converter-card');
    if (colorPickerCard && typeof iro !== 'undefined') {
        const colorPickerContainer = colorPickerCard.querySelector('#color-picker-container');
        const colorInput = colorPickerCard.querySelector('#color-input');
        const convertButton = colorPickerCard.querySelector('[data-action="color-convert"]');

        if (colorPickerContainer && colorInput && convertButton) {
            const colorPicker = new iro.ColorPicker(colorPickerContainer, {
                width: 150,
                color: "#ffffff",
                borderWidth: 1,
                borderColor: "#fff",
            });

            colorPicker.on('color:change', function(color) {
                colorInput.value = color.hexString;
                convertButton.click(); // Trigger conversion
            });

            colorInput.addEventListener('input', function() {
                try {
                    colorPicker.color.set(this.value);
                } catch (e) {
                    // ignore invalid color format
                }
            });
        }
    }

    const hslToHex = (h, s, l) => {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }

    // --- Perceptual Color Difference Helpers ---

    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    function rgbToXyz(r, g, b) {
        let r_ = r / 255, g_ = g / 255, b_ = b / 255;
        r_ = r_ > 0.04045 ? Math.pow((r_ + 0.055) / 1.055, 2.4) : r_ / 12.92;
        g_ = g_ > 0.04045 ? Math.pow((g_ + 0.055) / 1.055, 2.4) : g_ / 12.92;
        b_ = b_ > 0.04045 ? Math.pow((b_ + 0.055) / 1.055, 2.4) : b_ / 12.92;
        r_ *= 100; g_ *= 100; b_ *= 100;
        return {
            x: r_ * 0.4124 + g_ * 0.3576 + b_ * 0.1805,
            y: r_ * 0.2126 + g_ * 0.7152 + b_ * 0.0722,
            z: r_ * 0.0193 + g_ * 0.1192 + b_ * 0.9505
        };
    }

    function xyzToLab(x, y, z) {
        let x_ = x / 95.047, y_ = y / 100, z_ = z / 108.883;
        x_ = x_ > 0.008856 ? Math.pow(x_, 1/3) : (7.787 * x_) + (16 / 116);
        y_ = y_ > 0.008856 ? Math.pow(y_, 1/3) : (7.787 * y_) + (16 / 116);
        z_ = z_ > 0.008856 ? Math.pow(z_, 1/3) : (7.787 * z_) + (16 / 116);
        return {
            l: (116 * y_) - 16,
            a: 500 * (x_ - y_),
            b: 200 * (y_ - z_)
        };
    }

    function colorDifference(lab1, lab2) {
        const deltaL = lab1.l - lab2.l;
        const deltaA = lab1.a - lab2.a;
        const deltaB = lab1.b - lab2.b;
        return Math.sqrt(deltaL * deltaL + deltaA * deltaA + deltaB * deltaB);
    }

    function hexToLab(hex) {
        const rgb = hexToRgb(hex);
        if (!rgb) return null;
        const xyz = rgbToXyz(rgb.r, rgb.g, rgb.b);
        return xyzToLab(xyz.x, xyz.y, xyz.z);
    }

    const generateRandomBrightColor = (colorsToAvoid = []) => {
        let color;
        let attempts = 0;
        const MIN_COLOR_DIFFERENCE = 25; // Delta E* threshold. 25 is a noticeable difference.

        const labColorsToAvoid = colorsToAvoid.map(hexToLab).filter(c => c !== null);

        do {
            const hue = Math.floor(Math.random() * 360);
            const saturation = 70 + Math.floor(Math.random() * 20); // 70-90%
            const lightness = 75 + Math.floor(Math.random() * 10); // 75-85%
            color = hslToHex(hue, saturation, lightness);
            attempts++;

            if (attempts > 100) { // Safety break
                console.warn("Could not generate a visually unique color after 100 attempts.");
                // Return a random color anyway, ignoring the visual check
                return hslToHex(Math.random() * 360, 80, 80);
            }

            // Simple check for exact match first
            if (colorsToAvoid.includes(color)) {
                color = null;
                continue;
            }

            const newLabColor = hexToLab(color);
            if (!newLabColor) { // Should not happen with our generator
                color = null;
                continue;
            }

            // Check for visual similarity against all avoided colors
            let isVisuallySimilar = false;
            for (const lab of labColorsToAvoid) {
                if (colorDifference(newLabColor, lab) < MIN_COLOR_DIFFERENCE) {
                    isVisuallySimilar = true;
                    break;
                }
            }

            if (isVisuallySimilar) {
                color = null; // Mark as invalid to retry
            }

        } while (!color);

        return color;
    }

    // Text Highlighter
    const highlighterCard = document.getElementById('highlighter-card');
    if (highlighterCard) {
        const mappingsContainer = highlighterCard.querySelector('#highlighter-mappings');
        const recentColors = [];

        const addMappingRow = (char = '', color) => {
            let finalColor;
            if (color) {
                finalColor = color;
            } else {
                const existingColorsOnPage = Array.from(mappingsContainer.querySelectorAll('.highlighter-color')).map(el => el.value);
                const colorsToAvoid = [...existingColorsOnPage, ...recentColors];
                finalColor = generateRandomBrightColor(colorsToAvoid);

                recentColors.push(finalColor);
                if (recentColors.length > 10) {
                    recentColors.shift();
                }
            }

            const row = document.createElement('div');
            row.className = 'col-lg-6 highlighter-row'; // Each mapping row becomes a Bootstrap column on large screens
            row.innerHTML = `
                <div class="input-group input-group-sm mb-2">
                    <span class="input-group-text">Подстрока</span>
                    <input type="text" class="form-control highlighter-chars" placeholder="Текст для поиска" value="${char}">
                    <input type="color" class="form-control form-control-color highlighter-color" value="${finalColor}">
                    <button class="btn btn-outline-secondary regenerate-color-btn" type="button" title="Перегенерировать цвет">&#x21bb;</button>
                    <input type="text" class="form-control highlighter-hex" value="${finalColor.toUpperCase()}" style="max-width: 90px;">
                    <button class="btn btn-outline-danger remove-mapping-btn" type="button">X</button>
                </div>
            `;
            mappingsContainer.appendChild(row);
        };

        mappingsContainer.addEventListener('click', (e) => {
            // Handle remove button
            if (e.target.classList.contains('remove-mapping-btn')) {
                e.target.closest('.highlighter-row').remove();
                return;
            }
            
            // Handle regenerate button
            const regenerateBtn = e.target.closest('.regenerate-color-btn');
            if (regenerateBtn) {
                const currentRow = regenerateBtn.closest('.highlighter-row');
                if (!currentRow) return;

                // Get all colors on the page EXCEPT the current one
                const otherColorsOnPage = Array.from(mappingsContainer.querySelectorAll('.highlighter-row'))
                    .filter(row => row !== currentRow)
                    .map(row => row.querySelector('.highlighter-color').value);
                
                const colorsToAvoid = [...otherColorsOnPage, ...recentColors];
                const newColor = generateRandomBrightColor(colorsToAvoid);

                // Add to recent colors and manage the list size
                recentColors.push(newColor);
                if (recentColors.length > 10) {
                    recentColors.shift();
                }

                // Update the UI for the current row
                const colorInput = currentRow.querySelector('.highlighter-color');
                const hexInput = currentRow.querySelector('.highlighter-hex');
                if (colorInput && hexInput) {
                    colorInput.value = newColor;
                    hexInput.value = newColor.toUpperCase();
                }
            }
        });

        mappingsContainer.addEventListener('input', (e) => {
            const row = e.target.closest('.highlighter-row');
            if (!row) return;

            if (e.target.classList.contains('highlighter-color')) {
                row.querySelector('.highlighter-hex').value = e.target.value.toUpperCase();
            } else if (e.target.classList.contains('highlighter-hex')) {
                let hexValue = e.target.value;
                if (!hexValue.startsWith('#')) {
                    hexValue = '#' + hexValue;
                }
                if (/^#[0-9A-F]{6}$/i.test(hexValue)) {
                    row.querySelector('.highlighter-color').value = hexValue;
                }
            }
        });

        highlighterCard.querySelector('[data-action="add-mapping"]').addEventListener('click', () => {
            addMappingRow(''); // Call with empty char to get a random color
        });

        function generateBarChart(container, counts, colorMap) {
            container.innerHTML = ''; // Clear container
        
            const maxCount = Math.max(...Object.values(counts));
            if (maxCount === 0) {
                container.innerHTML = '<div class="form-text text-muted">Совпадений не найдено.</div>';
                return;
            }
        
            const chart = document.createElement('div');
            chart.style.display = 'flex';
            chart.style.flexDirection = 'column';
            chart.style.gap = '5px';
            chart.style.border = '1px solid #ddd';
            chart.style.padding = '10px';
            chart.style.borderRadius = '5px';
        
            for (const substring in counts) {
                if (counts.hasOwnProperty(substring) && counts[substring] > 0) {
                    const count = counts[substring];
                    const barWrapper = document.createElement('div');
                    barWrapper.style.display = 'flex';
                    barWrapper.style.alignItems = 'center';
                    barWrapper.style.marginBottom = '5px';
        
                    const label = document.createElement('div');
                    label.textContent = `"${substring}" (${count})`;
                    label.style.width = '150px';
                    label.style.whiteSpace = 'nowrap';
                    label.style.overflow = 'hidden';
                    label.style.textOverflow = 'ellipsis';
                    label.title = `"${substring}" (${count})`;
        
                    const barContainer = document.createElement('div');
                    barContainer.style.flexGrow = '1';
                    barContainer.style.backgroundColor = '#f0f0f0';
                    barContainer.style.borderRadius = '3px';
        
                    const bar = document.createElement('div');
                    const barWidth = (count / maxCount) * 100;
                    bar.style.width = `${barWidth}%`;
                    bar.style.height = '20px';
                    bar.style.backgroundColor = colorMap[substring] || '#888';
                    bar.style.borderRadius = '3px';
                    bar.style.transition = 'width 0.5s ease-in-out';
        
                    barContainer.appendChild(bar);
                    barWrapper.appendChild(label);
                    barWrapper.appendChild(barContainer);
                    chart.appendChild(barWrapper);
                }
            }
        
            if (chart.children.length > 0) {
                const title = document.createElement('h6');
                title.textContent = 'Частота вхождений:';
                title.className = 'mb-2';
                container.appendChild(title);
                container.appendChild(chart);
            } else {
                container.innerHTML = '<div class="form-text text-muted">Совпадений не найдено.</div>';
            }
        }

        highlighterCard.querySelector('[data-action="highlight-text"]').addEventListener('click', () => {
            const inputText = highlighterCard.querySelector('#highlighter-input').value;
            const outputEl = highlighterCard.querySelector('#highlighter-output');
            const chartContainer = highlighterCard.querySelector('#highlighter-chart-container');
            const rows = highlighterCard.querySelectorAll('.highlighter-row');
            
            chartContainer.innerHTML = ''; // Clear previous chart

            if (!inputText) {
                outputEl.innerHTML = "Введите текст для подсветки.";
                return;
            }

            const mappings = [];
            rows.forEach(row => {
                const substring = row.querySelector('.highlighter-chars').value;
                const color = row.querySelector('.highlighter-color').value;
                if (substring) {
                    mappings.push({ substring, color });
                }
            });

            if (mappings.length === 0) {
                outputEl.textContent = inputText;
                return;
            }

            // Sort by substring length, descending, so longer matches get precedence
            mappings.sort((a, b) => b.substring.length - a.substring.length);

            const isCaseInsensitive = highlighterCard.querySelector('#highlighter-case-insensitive').checked;
            const regexFlags = isCaseInsensitive ? 'gi' : 'g';

            const colorMap = {};
            const substringsForRegex = [];
            const originalSubstrings = {}; // Map escaped/transformed back to original

            mappings.forEach(({ substring, color }) => {
                const processedSubstr = isCaseInsensitive ? substring.toLowerCase() : substring;
                // Escape special regex characters
                const escapedSubstr = processedSubstr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                
                if (substringsForRegex.indexOf(escapedSubstr) === -1) {
                    substringsForRegex.push(escapedSubstr);
                }
                
                // We need to map the original substring to its color
                colorMap[substring] = color; 
                // And the processed one back to the original for counting
                originalSubstrings[processedSubstr] = substring;
            });
            
            if (substringsForRegex.length === 0) {
                outputEl.textContent = inputText;
                return;
            }
            
            const regex = new RegExp(`(${substringsForRegex.join('|')})`, regexFlags);

            // --- Counting Logic ---
            const counts = {};
            mappings.forEach(({ substring }) => {
                counts[substring] = 0; // Initialize counts with original substrings
            });
            
            const textForMatching = isCaseInsensitive ? inputText.toLowerCase() : inputText;
            const matches = [...textForMatching.matchAll(regex)];

            matches.forEach(match => {
                const matchedProcessedSubstring = match[0];
                const originalSubstring = originalSubstrings[matchedProcessedSubstring];
                if (counts.hasOwnProperty(originalSubstring)) {
                    counts[originalSubstring]++;
                }
            });

            // --- Chart Generation ---
            generateBarChart(chartContainer, counts, colorMap);

            const highlightedHtml = inputText.replace(regex, (match) => {
                 // Find the original substring that corresponds to the match
                const matchedKey = isCaseInsensitive ? match.toLowerCase() : match;
                const originalSubstringKey = Object.keys(originalSubstrings).find(key => key === matchedKey);
                const originalCasedSubstring = originalSubstrings[originalSubstringKey];
                const color = colorMap[originalCasedSubstring]
                
                return `<span style="background-color: ${color};">${match}</span>`;
            });

            outputEl.innerHTML = highlightedHtml;
        });

        // Add one row by default
        addMappingRow('', '#E89B9B');
    }

    // HD Path Builder
    const hdPathBuilderCard = document.getElementById('hd-path-builder-card');
    if (hdPathBuilderCard) {
        const form = hdPathBuilderCard.querySelector('#hd-path-builder-form');
        const purposeEl = form.querySelector('#path-purpose');
        const purposeHardenedEl = form.querySelector('#path-purpose-hardened');
        const coinTypeEl = form.querySelector('#path-coin-type');
        const coinTypeOtherEl = form.querySelector('#path-coin-type-other');
        const coinTypeHardenedEl = form.querySelector('#path-coin-type-hardened');
        const accountEl = form.querySelector('#path-account');
        const accountHardenedEl = form.querySelector('#path-account-hardened');
        const changeEl = form.querySelector('#path-change');
        const changeHardenedEl = form.querySelector('#path-change-hardened');
        const addressIndexEl = form.querySelector('#path-address-index');
        const addressIndexHardenedEl = form.querySelector('#path-address-index-hardened');
        const outputEl = form.querySelector('#hd-path-output');

        // Also get the input from the other card to sync them
        const hdWalletCard = document.getElementById('hd-wallet-card');
        const hdPathInput = hdWalletCard ? hdWalletCard.querySelector('#hd-path') : null;

        const updateHdPath = () => {
            const purpose = purposeEl.value + (purposeHardenedEl.checked ? "'" : "");

            let coinTypeVal = coinTypeEl.value;
            if (coinTypeVal === 'other') {
                coinTypeOtherEl.style.display = 'block';
                coinTypeVal = coinTypeOtherEl.value || '0';
            } else {
                coinTypeOtherEl.style.display = 'none';
            }
            const coinType = coinTypeVal + (coinTypeHardenedEl.checked ? "'" : "");

            const account = accountEl.value + (accountHardenedEl.checked ? "'" : "");
            const change = changeEl.value + (changeHardenedEl.checked ? "'" : "");
            const addressIndex = addressIndexEl.value + (addressIndexHardenedEl.checked ? "'" : "");

            const finalPath = `m/${purpose}/${coinType}/${account}/${change}/${addressIndex}`;
            outputEl.value = finalPath;

            if (hdPathInput) {
                hdPathInput.value = finalPath;
            }
        };

        form.addEventListener('input', updateHdPath);
        coinTypeEl.addEventListener('change', updateHdPath); // For select change

        // Initial call to set the default value
        updateHdPath();
    }

    // --- Modal ---
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function openModal(content, isHtml = false) {
        const modal = document.getElementById("outputModal");
        const modalBody = modal.querySelector('.modal-body');
        if (isHtml) {
            modalBody.innerHTML = content;
        } else {
            modalBody.innerHTML = `<pre>${escapeHtml(content)}</pre>`;
        }
        modal.style.display = "block";
    }

    const modal = document.getElementById("outputModal");
    const span = document.getElementsByClassName("close")[0];
    if(span) { span.onclick = () => modal.style.display = "none"; }
    window.onclick = (event) => { if (event.target == modal) { modal.style.display = "none"; } }

    function setupModalButtons() {
        const containers = document.querySelectorAll('.modal-btn-container');
        containers.forEach(container => {
            if (container.dataset.modalButtonAttached) return;
            container.dataset.modalButtonAttached = 'true';

            const outputEl = container.querySelector('[id$="-output"], div');
            if (!outputEl) return;

            const button = document.createElement('button');
            button.innerHTML = '&#x2922;';
            button.className = 'btn btn-outline-secondary modal-btn';
            button.title = 'Открыть в большом окне';
            
            button.addEventListener('click', () => {
                let isHtmlContent = false;
                let contentToDisplay = '';

                const tagName = outputEl.tagName;

                if (tagName === 'PRE') {
                    isHtmlContent = true;
                    contentToDisplay = `<pre>${outputEl.innerHTML}</pre>`;
                } else if (tagName === 'DIV' || tagName === 'SPAN') {
                    isHtmlContent = true;
                    contentToDisplay = outputEl.innerHTML;
                } else { // textarea, input
                    isHtmlContent = false;
                    contentToDisplay = outputEl.value;
                }
                
                openModal(contentToDisplay, isHtmlContent);
            });
            
            container.appendChild(button);
        });
    }

    setupModalButtons();
    // Re-run when a tab is shown, in case of race conditions
    const tabButtons = document.querySelectorAll('[data-bs-toggle="tab"]');
    tabButtons.forEach(tab => {
        tab.addEventListener('shown.bs.tab', () => {
             // A small delay to ensure content is visible
            setTimeout(setupModalButtons, 50);
        });
    });

    // --- Favorites Logic ---
    const FAVORITES_KEY = 'devtools_favorites';
    const favoritesTab = document.getElementById('favorites-tab');
    const favoritesPane = document.getElementById('favorites-tab-pane').querySelector('.row');
    const allToolsForFavorites = [];
    for (const paneId in toolRegistry) {
        if (Array.isArray(toolRegistry[paneId])) {
            allToolsForFavorites.push(...toolRegistry[paneId]);
        } else if (typeof toolRegistry[paneId] === 'object' && toolRegistry[paneId].id) {
            allToolsForFavorites.push(toolRegistry[paneId]);
        }
    }

    function getFavorites() {
        return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    }

    function saveFavorites(favorites) {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }

    function updateFavoriteStars() {
        const favorites = getFavorites();
        document.querySelectorAll('.favorite-toggle-btn').forEach(btn => {
            const toolId = btn.dataset.toolId;
            const star = btn.querySelector('.favorite-star');
            if (favorites.includes(toolId)) {
                star.textContent = '★'; // Filled star
            } else {
                star.textContent = '☆'; // Empty star
            }
        });
    }

    function renderFavorites() {
        const favorites = getFavorites();
        favoritesPane.innerHTML = '';

        if (favorites.length > 0) {
            favoritesTab.style.display = 'block';
            favorites.forEach(toolId => {
                const tool = allToolsForFavorites.find(t => t.id === toolId);
                if (tool) {
                    if (tool.id === 'diff-card') {
                        // Special handling for diff tool, which is not in a grid.
                        const toolNode = parser.parseFromString(tool.content, 'text/html').body.firstChild;
                         if(toolNode) {
                            favoritesPane.appendChild(toolNode);
                        }
                    } else {
                        const colClasses = tool.colClasses || "col-xl-4 col-lg-6 col-md-12";
                        const toolHtml = createToolHTML(tool.id, tool.title, tool.content, colClasses);
                        const toolNode = parser.parseFromString(toolHtml, 'text/html').body.firstChild;
                        if(toolNode) {
                            favoritesPane.appendChild(toolNode);
                        }
                    }
                }
            });
        } else {
            favoritesTab.style.display = 'none';
        }
        updateFavoriteStars();
        setupModalButtons(); // Re-run for new elements in favorites
    }

    document.body.addEventListener('click', (e) => {
        const favoriteBtn = e.target.closest('.favorite-toggle-btn');
        if (favoriteBtn) {
            e.stopPropagation();
            const toolId = favoriteBtn.dataset.toolId;
            let favorites = getFavorites();
            if (favorites.includes(toolId)) {
                favorites = favorites.filter(id => id !== toolId);
            } else {
                favorites.push(toolId);
            }
            saveFavorites(favorites);
            renderFavorites();
        }
    });
    
    // Initial Load
    renderFavorites();

    // --- Search Logic ---
    const searchInput = document.getElementById('tool-search');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const searchResultsContainer = document.getElementById('search-results');
    const toolTabs = document.getElementById('toolTabs');
    const toolTabsContent = document.getElementById('toolTabsContent');
    const allTools = [];

    // Flatten all tools into a single array for easier searching
    for (const paneId in toolRegistry) {
        if (Array.isArray(toolRegistry[paneId])) {
            allTools.push(...toolRegistry[paneId]);
        } else if (typeof toolRegistry[paneId] === 'object' && toolRegistry[paneId].id) {
            allTools.push(toolRegistry[paneId]);
        }
    }

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        // Manually trigger the input event to clear the search results
        searchInput.dispatchEvent(new Event('input'));
    });
    
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();
        
        if (query === '') {
            searchResultsContainer.style.display = 'none';
            searchResultsContainer.innerHTML = '';
            toolTabs.style.display = 'flex';
            toolTabsContent.style.display = 'block';
            return;
        }

        toolTabs.style.display = 'none';
        toolTabsContent.style.display = 'none';
        searchResultsContainer.style.display = 'flex'; // 'flex' because it's a 'row'
        searchResultsContainer.innerHTML = '';

        const matchedTools = allTools.filter(tool => {
            const titleMatch = tool.title.toLowerCase().includes(query);
            const keywordMatch = tool.keywords && tool.keywords.some(k => k.toLowerCase().includes(query));
            return titleMatch || keywordMatch;
        });

        if (matchedTools.length === 0) {
            searchResultsContainer.innerHTML = '<div class="col-12"><p class="text-center text-muted">Ничего не найдено.</p></div>';
            return;
        }

        const parser = new DOMParser();
        matchedTools.forEach(tool => {
             let toolHtml;
            if (tool.id === 'diff-card') {
                 toolHtml = `
                    <div class="col-xl-4 col-lg-6 col-md-12 mb-4">
                        ${tool.content}
                    </div>
                `;
            } else {
                 const colClasses = tool.colClasses || "col-xl-4 col-lg-6 col-md-12";
                 toolHtml = createToolHTML(tool.id, tool.title, tool.content, colClasses);
            }
           
            const toolNode = parser.parseFromString(toolHtml, 'text/html').body.firstChild;
            if(toolNode) {
                searchResultsContainer.appendChild(toolNode);
                // Re-run modal setup for dynamically added tools
                setupModalButtons();
            }
        });
        updateFavoriteStars(); // Update stars for search results
    });

    const textParserPane = document.getElementById('text-parser-tab-pane');
    if (textParserPane) {
        let sharedParseResults = [];
        let sharedColumnHeaders = [];
        let ruleCounter = 0;

        const PARSER_LINE_THRESHOLD = 300;

        const rulesContainer = textParserPane.querySelector('#parser-rules-container');
        const addRuleBtn = textParserPane.querySelector('#add-parser-rule-btn');
        const textToParse = textParserPane.querySelector('#text-to-parse');
        const resultThead = textParserPane.querySelector('#parser-result-thead');
        const resultTbody = textParserPane.querySelector('#parser-result-tbody');
        const summaryEl = textParserPane.querySelector('#parser-summary');
        const applyParserBtn = textParserPane.querySelector('#apply-parser-btn');

        const splitByLineCheckbox = textParserPane.querySelector('#split-by-line-checkbox');
        const ignoreFirstLineCheckbox = textParserPane.querySelector('#ignore-first-line-checkbox');

        const exportBtnGroup = textParserPane.querySelector('#export-btn-group');
        const exportJsonBtn = textParserPane.querySelector('#export-json-btn');
        const exportCsvBtn = textParserPane.querySelector('#export-csv-btn');

        const templateNameInput = textParserPane.querySelector('#parser-template-name');
        const saveTemplateBtn = textParserPane.querySelector('#save-parser-template-btn');
        const loadTemplateBtn = textParserPane.querySelector('#load-parser-template-btn');
        const deleteTemplateBtn = textParserPane.querySelector('#delete-parser-template-btn');
        const templatesSelect = textParserPane.querySelector('#saved-parser-templates-select');
        const exportTemplateBtn = textParserPane.querySelector('#export-parser-template-btn');
        const importTemplateInput = textParserPane.querySelector('#import-parser-template-input');

        const PARSER_TEMPLATES_KEY = 'text_parser_templates';

        const updateLineNumbers = () => {
            const lineNumbersGutter = textParserPane.querySelector('#line-numbers-gutter');
            const textToParse = textParserPane.querySelector('#text-to-parse');
            if (!lineNumbersGutter || !textToParse) return;

            // Use a timeout to ensure the DOM has updated, which helps with accuracy.
            setTimeout(() => {
                const lineCount = textToParse.value.split('\n').length || 1;
                lineNumbersGutter.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1).join('<br>');
                lineNumbersGutter.scrollTop = textToParse.scrollTop;
            }, 0);
        };

        const applyConverter = (value, converterType) => {
            if (converterType === 'none' || value === null || value === undefined || String(value).trim() === '') {
                return value;
            }
            if (String(value).trim() === '0') {
                return value;
            }

            const num = Number(value);
            if (isNaN(num)) return value;

            const date = new Date(num * 1000);
            if (isNaN(date.getTime())) return value;

            const pad = (n) => n.toString().padStart(2, '0');

            switch (converterType) {
                case 'ts_date':
                    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
                case 'ts_time':
                    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
                case 'ts_datetime':
                    const yyyy = date.getFullYear();
                    const mm = pad(date.getMonth() + 1);
                    const dd = pad(date.getDate());
                    const hh = pad(date.getHours());
                    const min = pad(date.getMinutes());
                    const ss = pad(date.getSeconds());
                    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
                default:
                    return value;
            }
        };

        const updateRuleOptions = (ruleElement) => {
            const type = ruleElement.querySelector('.rule-type').value;
            const optionsContainer = ruleElement.querySelector('.rule-options');
            let optionsHtml = '';
            switch (type) {
                case 'regex':
                    optionsHtml = `<div class="input-group input-group-sm"><span class="input-group-text">/</span><input type="text" class="form-control rule-value" placeholder="шаблон"><span class="input-group-text">/</span><input type="text" class="form-control rule-flags" placeholder="флаги" style="max-width: 80px;"></div>`;
                    break;
                case 'split':
                    optionsHtml = `<input type="text" class="form-control form-control-sm rule-value" placeholder="Разделитель">`;
                    break;
                case 'chars':
                case 'lines':
                    optionsHtml = `<input type="number" class="form-control form-control-sm rule-value" placeholder="Количество" min="1">`;
                    break;
            }
            optionsContainer.innerHTML = optionsHtml;
        };
        
        const initSortable = (container) => {
            if (typeof Sortable !== 'undefined') {
                new Sortable(container, {
                    animation: 150,
                    handle: '.drag-handle',
                    group: 'parser-rules',
                    onEnd: () => requestParse()
                });
            }
        };

        const createRuleElement = (isChild = false) => {
            ruleCounter++;
            const ruleId = `rule-${ruleCounter}`;
            const ruleDiv = document.createElement('div');
            ruleDiv.className = `parser-rule p-2 mb-2 border rounded ${isChild ? 'ms-4' : ''}`;
            ruleDiv.dataset.id = ruleId;
            ruleDiv.innerHTML = `
                <div class="row g-2 align-items-center">
                    <div class="col-auto">
                        <span class="drag-handle" style="cursor: grab; font-size: 1.2rem;" title="Перетащить">&#x2630;</span>
                    </div>
                    <div class="col">
                        <select class="form-select form-select-sm rule-type">
                                                    <option value="regex" selected="">RegExp</option>
                                                    <option value="split">Разбить</option>
                                                    <option value="chars">Символы</option>
                                                    <option value="lines">Строки</option>
                                                </select>
                    </div>
                    <div class="col-6">
                        <input type="text" class="form-control form-control-sm rule-name" placeholder="Имя колонки">
                    </div>
                    <div class="col-auto">
                        <button class="btn btn-danger btn-sm remove-rule-btn">✖</button>
                    </div>
                </div>

                <div class="row g-2 align-items-center mt-1">
                    <div class="col-auto">
                        <div class="form-check form-switch">
                            <input class="form-check-input rule-enabled-checkbox" type="checkbox" role="switch" id="enable-${ruleId}" checked>
                            <label class="form-check-label small" for="enable-${ruleId}">Включено</label>
                        </div>
                    </div>
                    <div class="col-auto">
                        <div class="form-check form-switch">
                            <input class="form-check-input rule-show-checkbox" type="checkbox" role="switch" id="show-${ruleId}" checked>
                            <label class="form-check-label small" for="show-${ruleId}">Показывать</label>
                        </div>
                    </div>
                    <div class="col">
                        <select class="form-select form-select-sm rule-converter">
                            <option value="none">Конвертер: нет</option>
                            <option value="ts_date">TS → Дата</option>
                            <option value="ts_time">TS → Время</option>
                            <option value="ts_datetime">TS → Дата и время</option>
                        </select>
                    </div>
                </div>

                <div class="rule-options mt-2"></div>

                <div class="d-flex justify-content-end mt-2">
                    <button class="btn btn-success btn-sm add-child-rule-btn">Добавить дочернее</button>
                </div>
                <div class="child-rules-container mt-2"></div>
            `;
            updateRuleOptions(ruleDiv);
            initSortable(ruleDiv.querySelector('.child-rules-container'));
            return ruleDiv;
        };

        const addRule = (container, isChild) => {
            const ruleElement = createRuleElement(isChild);
            container.appendChild(ruleElement);
        };

        const getAllRulesForSave = (container) => {
            const rules = [];
            Array.from(container.children).forEach(el => {
                if (!el.classList.contains('parser-rule')) return;
                rules.push({
                    type: el.querySelector('.rule-type').value,
                    value: el.querySelector('.rule-value')?.value || '',
                    flags: el.querySelector('.rule-flags')?.value || '',
                    name: el.querySelector('.rule-name').value,
                    isEnabled: el.querySelector('.rule-enabled-checkbox').checked,
                    show: el.querySelector('.rule-show-checkbox').checked,
                    converter: el.querySelector('.rule-converter').value,
                    children: getAllRulesForSave(el.querySelector('.child-rules-container'))
                });
            });
            return rules;
        };

        const getRulesFromContainer = (container) => {
            const rules = [];
            Array.from(container.children).forEach(el => {
                if (!el.classList.contains('parser-rule')) return;

                const isEnabled = el.querySelector('.rule-enabled-checkbox').checked;
                if (!isEnabled) return; // Skip disabled rules

                rules.push({
                    type: el.querySelector('.rule-type').value,
                    value: el.querySelector('.rule-value')?.value || '',
                    flags: el.querySelector('.rule-flags')?.value || '',
                    name: el.querySelector('.rule-name').value,
                    show: el.querySelector('.rule-show-checkbox').checked,
                    converter: el.querySelector('.rule-converter').value,
                    children: getRulesFromContainer(el.querySelector('.child-rules-container'))
                });
            });
            return rules;
        };

        const generateHierarchicalRows = (text, rules, level = 0) => {
            if (!rules || rules.length === 0 || text === null || text === undefined) {
                return [];
            }

            const results = [];
            const isParallelLeafGroup = rules.every(rule => !rule.children || rule.children.length === 0);

            if (isParallelLeafGroup) {
                const rowData = {};
                let hasData = false;
                rules.forEach(rule => {
                    if (!rule.name) return;

                    let ruleResult;
                    try {
                        switch (rule.type) {
                            case 'regex':
                                const regex = new RegExp(rule.value || '.*', rule.flags || 'g');
                                ruleResult = [...String(text).matchAll(regex)].map(m => m.length > 1 ? m[1] : m[0]);
                                break;
                            case 'split':
                                ruleResult = String(text).split(rule.value || ',');
                                break;
                            case 'chars':
                                const size = parseInt(rule.value, 10) || 1;
                                ruleResult = [];
                                for (let i = 0; i < text.length; i += size) {
                                    ruleResult.push(text.substring(i, i + size));
                                }
                                break;
                            case 'lines':
                                const numLines = parseInt(rule.value, 10) || 1;
                                const lines = String(text).split('\n');
                                ruleResult = [];
                                for (let i = 0; i < lines.length; i += numLines) {
                                    ruleResult.push(lines.slice(i, i + numLines).join('\n'));
                                }
                                break;
                            default:
                                ruleResult = [text];
                        }
                    } catch (e) {
                        ruleResult = [`Ошибка: ${e.message}`];
                    }

                    const convertedValue = ruleResult.map(v => applyConverter(v, rule.converter)).join(', ');
                    if (rule.show) {
                        rowData[rule.name] = convertedValue;
                        hasData = true;
                    }
                });
                if (hasData) {
                    results.push({ level, data: rowData });
                }
            } else {
                rules.forEach(rule => {
                    let matches;
                    try {
                         switch (rule.type) {
                            case 'regex':
                                const regex = new RegExp(rule.value || '.*', rule.flags || 'g');
                                matches = [...String(text).matchAll(regex)];
                                break;
                            case 'split':
                                matches = String(text).split(rule.value || ',').map(m => [m]);
                                break;
                             case 'chars':
                                const size = parseInt(rule.value, 10) || 1;
                                matches = [];
                                for (let i = 0; i < text.length; i += size) {
                                    matches.push([text.substring(i, i + size)]);
                                }
                                break;
                             case 'lines':
                                const numLines = parseInt(rule.value, 10) || 1;
                                const lines = String(text).split('\n');
                                matches = [];
                                for (let i = 0; i < lines.length; i += numLines) {
                                    matches.push([lines.slice(i, i + numLines).join('\n')]);
                                }
                                break;
                             default:
                                 matches = [[text]];
                        }
                    } catch(e) {
                         matches = [[`Ошибка: ${e.message}`]];
                    }

                    matches.forEach(match => {
                        const subText = match.length > 1 ? match[1] : match[0];
                        if (rule.show && rule.name) {
                            const selfRow = { level, data: {} };
                            selfRow.data[rule.name] = applyConverter(subText, rule.converter);
                            results.push(selfRow);
                        }
                        if (rule.children && rule.children.length > 0) {
                            results.push(...generateHierarchicalRows(subText, rule.children, level + 1));
                        }
                    });
                });
            }
            return results;
        };
        
        const buildRulesFromConfig = (container, rulesConfig) => {
            container.innerHTML = '';
            if (!rulesConfig) return;
            rulesConfig.forEach(config => {
                const ruleElement = createRuleElement(container !== rulesContainer);
                ruleElement.querySelector('.rule-type').value = config.type || 'regex';
                updateRuleOptions(ruleElement); // create options before filling

                if(ruleElement.querySelector('.rule-value')) ruleElement.querySelector('.rule-value').value = config.value || '';
                if(ruleElement.querySelector('.rule-flags')) ruleElement.querySelector('.rule-flags').value = config.flags || '';

                // --- Backward compatibility and new fields ---
                ruleElement.querySelector('.rule-name').value = config.name || config.columnName || ''; // Support old 'columnName'
                ruleElement.querySelector('.rule-enabled-checkbox').checked = config.isEnabled !== false;
                ruleElement.querySelector('.rule-show-checkbox').checked = config.show !== false;
                ruleElement.querySelector('.rule-converter').value = config.converter || 'none';
                // ---

                if (config.children && config.children.length > 0) {
                    buildRulesFromConfig(ruleElement.querySelector('.child-rules-container'), config.children);
                }
                container.appendChild(ruleElement);
            });
        };

        const getLineCount = () => (textToParse.value.match(/\n/g) || '').length + 1;

        const updateApplyButtonVisibility = () => {
            if (getLineCount() > PARSER_LINE_THRESHOLD) {
                applyParserBtn.style.display = 'block';
            } else {
                applyParserBtn.style.display = 'none';
            }
        };

        const requestParse = () => {
            if (getLineCount() <= PARSER_LINE_THRESHOLD) {
                parseText();
            }
        };

        const parseText = () => {
            summaryEl.textContent = '';
            const rules = getRulesFromContainer(rulesContainer);
            resultTbody.innerHTML = '';
            resultThead.innerHTML = '';

            if (rules.length === 0) {
                summaryEl.textContent = 'Добавьте хотя бы одно правило.';
                exportBtnGroup.style.display = 'none';
                return;
            }

            let text = textToParse.value;
            if (ignoreFirstLineCheckbox.checked) {
                const firstNewlineIndex = text.indexOf('\n');
                text = (firstNewlineIndex !== -1) ? text.substring(firstNewlineIndex + 1) : '';
            }

            const initialChunks = splitByLineCheckbox.checked ? text.split('\n') : [text];
            sharedParseResults = [];

            initialChunks.forEach(chunk => {
                if (splitByLineCheckbox.checked && !chunk.trim()) return;
                sharedParseResults.push(...generateHierarchicalRows(chunk, rules));
            });

            sharedColumnHeaders = [...sharedParseResults.reduce((acc, { data }) => {
                Object.keys(data).forEach(key => acc.add(key));
                return acc;
            }, new Set())].sort();

            if (sharedParseResults.length === 0) {
                summaryEl.textContent = textToParse.value.trim() ? 'Ничего не найдено.' : 'Нет данных для парсинга.';
                exportBtnGroup.style.display = 'none';
                return;
            }

            exportBtnGroup.style.display = 'flex';
            summaryEl.textContent = `Найдено строк: ${sharedParseResults.length}, отображено колонок: ${sharedColumnHeaders.length}`;

            const headerRow = document.createElement('tr');
            sharedColumnHeaders.forEach(colName => {
                const th = document.createElement('th');
                th.textContent = colName;
                headerRow.appendChild(th);
            });
            resultThead.appendChild(headerRow);

            sharedParseResults.forEach(({ level, data }) => {
                const tr = document.createElement('tr');
                sharedColumnHeaders.forEach((colName, index) => {
                    const td = document.createElement('td');
                    td.textContent = data[colName] ?? '';
                    if (index === 0) {
                        td.style.paddingLeft = `${level * 20 + 5}px`;
                    }
                    tr.appendChild(td);
                });
                resultTbody.appendChild(tr);
            });
        };

        const loadTemplates = () => {
            const templates = JSON.parse(localStorage.getItem(PARSER_TEMPLATES_KEY)) || {};
            templatesSelect.innerHTML = '<option value="">-- Загрузить шаблон --</option>';
            Object.keys(templates).sort().forEach(name => {
                templatesSelect.add(new Option(name, name));
            });
        };

        const downloadData = (filename, content, mimeType) => {
            const a = document.createElement('a');
            a.href = `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };

        // Event Listeners
        addRuleBtn.addEventListener('click', () => addRule(rulesContainer, false));

        rulesContainer.addEventListener('click', e => {
            if (e.target.classList.contains('remove-rule-btn')) {
                e.target.closest('.parser-rule').remove();
                requestParse();
            } else if (e.target.classList.contains('add-child-rule-btn')) {
                addRule(e.target.closest('.parser-rule').querySelector('.child-rules-container'), true);
            }
        });

        rulesContainer.addEventListener('input', e => {
            const ruleElement = e.target.closest('.parser-rule');
            if (!ruleElement) return;

            if (e.target.classList.contains('rule-type')) {
                updateRuleOptions(ruleElement);
            }
            clearTimeout(ruleElement.parseTimeout);
            ruleElement.parseTimeout = setTimeout(requestParse, 250);
        });

        textToParse.addEventListener('input', () => {
            updateApplyButtonVisibility();
            requestParse();
            updateLineNumbers();
        });

        textToParse.addEventListener('scroll', () => {
            const lineNumbersGutter = textParserPane.querySelector('#line-numbers-gutter');
            if(lineNumbersGutter) lineNumbersGutter.scrollTop = textToParse.scrollTop;
        });

        [splitByLineCheckbox, ignoreFirstLineCheckbox].forEach(el => {
            el.addEventListener('input', requestParse);
        });

        applyParserBtn.addEventListener('click', parseText);

        saveTemplateBtn.addEventListener('click', () => {
            const name = templateNameInput.value.trim();
            if (!name) return alert('Пожалуйста, введите имя шаблона.');
            const templates = JSON.parse(localStorage.getItem(PARSER_TEMPLATES_KEY)) || {};
            templates[name] = {
                splitByLine: splitByLineCheckbox.checked,
                ignoreFirstLine: ignoreFirstLineCheckbox.checked,
                rules: getAllRulesForSave(rulesContainer)
            };
            localStorage.setItem(PARSER_TEMPLATES_KEY, JSON.stringify(templates));
            loadTemplates();
            templatesSelect.value = name;
            // The input is NOT cleared, as per user request.
            alert(`Шаблон "${name}" сохранен.`);
        });

        loadTemplateBtn.addEventListener('click', () => {
            const name = templatesSelect.value;
            if (!name) return;
            const templates = JSON.parse(localStorage.getItem(PARSER_TEMPLATES_KEY)) || {};
            const tpl = templates[name];
            if (tpl) {
                templateNameInput.value = name;
                splitByLineCheckbox.checked = tpl.splitByLine || false;
                ignoreFirstLineCheckbox.checked = tpl.ignoreFirstLine || false;
                buildRulesFromConfig(rulesContainer, tpl.rules);
                requestParse();
            }
        });

        deleteTemplateBtn.addEventListener('click', () => {
            const name = templatesSelect.value;
            if (!name || !confirm(`Вы уверены, что хотите удалить шаблон "${name}"?`)) return;
            const templates = JSON.parse(localStorage.getItem(PARSER_TEMPLATES_KEY)) || {};
            delete templates[name];
            localStorage.setItem(PARSER_TEMPLATES_KEY, JSON.stringify(templates));
            templateNameInput.value = (templateNameInput.value === name) ? '' : templateNameInput.value;
            loadTemplates();
        });

        exportTemplateBtn.addEventListener('click', () => {
            const name = templateNameInput.value.trim() || 'parser-template';
            const config = {
                splitByLine: splitByLineCheckbox.checked,
                ignoreFirstLine: ignoreFirstLineCheckbox.checked,
                rules: getAllRulesForSave(rulesContainer)
            };
            downloadData(`${name}.json`, JSON.stringify(config, null, 2), 'text/json');
        });

        importTemplateInput.addEventListener('change', e => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const config = JSON.parse(ev.target.result);
                    if (config.rules) {
                        templateNameInput.value = file.name.replace(/\.json$/, '');
                        splitByLineCheckbox.checked = config.splitByLine || false;
                        ignoreFirstLineCheckbox.checked = config.ignoreFirstLine || false;
                        buildRulesFromConfig(rulesContainer, config.rules);
                        requestParse();
                    } else { alert('Некорректный формат файла шаблона.'); }
                } catch (err) { alert(`Ошибка чтения файла: ${err.message}`); }
            };
            reader.readAsText(file);
            e.target.value = ''; // Reset for re-upload
        });

        exportJsonBtn.addEventListener('click', () => {
            if (sharedParseResults.length === 0) return;
            const jsonData = sharedParseResults.map(res => res.data);
            downloadData('parsed_data.json', JSON.stringify(jsonData, null, 2), 'text/json');
        });

        exportCsvBtn.addEventListener('click', () => {
            if (sharedParseResults.length === 0) return;
            const escapeCsv = val => {
                if (val === null || val === undefined) return '';
                let str = String(val);
                if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                    str = `"${str.replace(/"/g, '""')}"`;
                }
                return str;
            };
            const header = sharedColumnHeaders.map(escapeCsv).join(',');
            const rows = sharedParseResults.map(({ data }) =>
                sharedColumnHeaders.map(col => escapeCsv(data[col])).join(',')
            );
            downloadData('parsed_data.csv', [header, ...rows].join('\n'), 'text/csv');
        });

        // Initial setup
        initSortable(rulesContainer);
        loadTemplates();
        if (rulesContainer.children.length === 0) {
            addRule(rulesContainer, false);
        }
        updateApplyButtonVisibility();
        requestParse();
        updateLineNumbers();
    }});

