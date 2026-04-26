const moduleGeneratorsTabPanel = {
    registryFn: function (toolRegistry) {
        // 2. Генераторы
        toolRegistry['generators-tab-pane'].push({
            id: 'uuid-card', title: 'Генератор UUID',
            keywords: ['uuid', 'generator', 'guid', 'ууид', 'гуид', 'id'],
            content: `
            <p class="form-text" data-translate="uuid-form-text"></p>
            <div class="mb-2">
                <button data-action="uuid-generate" class="btn btn-primary btn-sm" data-translate="uuid-generate"></button>
            </div>
            <div class="modal-btn-container"><pre id="uuid-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['generators-tab-pane'].push({
            id: 'hmac-card', title: 'HMAC Генератор',
            keywords: ['hmac', 'generator', 'sha1', 'sha256', 'sha512', 'hash', 'хеш'],
            content: `
            <textarea id="hmac-input" class="form-control mb-2" data-translate-placeholder="hmac-input-placeholder" rows="2"></textarea>
            <input type="text" id="hmac-secret" class="form-control mb-2" data-translate-placeholder="hmac-secret-placeholder">
            <div class="mb-2">
                <button data-action="hmac-sha1" class="btn btn-primary btn-sm" data-translate="hmac-sha1"></button>
                <button data-action="hmac-sha256" class="btn btn-primary btn-sm" data-translate="hmac-sha256"></button>
                <button data-action="hmac-sha512" class="btn btn-primary btn-sm" data-translate="hmac-sha512"></button>
            </div>
            <div class="modal-btn-container"><pre id="hmac-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['generators-tab-pane'].push({
            id: 'lorem-ipsum-card', title: 'Генератор Lorem Ipsum',
            keywords: ['lorem', 'ipsum', 'generator', 'text', 'рыба', 'текст'],
            content: `
            <div class="form-text" data-translate="lorem-ipsum-form-text"></div>
            <div class="input-group my-2">
                <input type="number" id="lorem-length" class="form-control" value="500" min="10">
                <span class="input-group-text" data-translate="lorem-length-label"></span>
                <button data-action="lorem-generate" class="btn btn-primary" data-translate="lorem-generate"></button>
            </div>
            <div class="modal-btn-container"><pre id="lorem-output" class="form-control bg-light flex-grow-1" style="white-space: pre-wrap; word-wrap: break-word; min-height: 120px;"></pre></div>
        `
        });
        toolRegistry['generators-tab-pane'].push({
            id: 'hash-card', title: 'Хеши',
            keywords: ['hash', 'md5', 'sha1', 'sha256', 'хеш'],
            content: `
            <input type="text" id="hash-input" class="form-control mb-2" data-translate-placeholder="hash-input-placeholder">
            <div class="mb-2">
                <button data-action="hash-md5" class="btn btn-primary btn-sm" data-translate="hash-md5"></button>
                <button data-action="hash-sha1" class="btn btn-primary btn-sm" data-translate="hash-sha1"></button>
                <button data-action="hash-sha256" class="btn btn-primary btn-sm" data-translate="hash-sha256"></button>
            </div>
            <div class="modal-btn-container"><pre id="hash-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['generators-tab-pane'].push({
            id: 'password-card', title: 'Генератор паролей',
            keywords: ['password', 'generator', 'пароль', 'генератор'],
            content: `
            <div class="form-text" data-translate="password-form-text"></div>
            <div class="row g-2 my-2">
                <div class="col-md-6">
                    <label for="pass-length" class="form-label" data-translate="pass-length-label"></label>
                    <input type="number" id="pass-length" class="form-control form-control-sm" value="16" min="4" max="128">
                </div>
                <div class="col-md-6 d-flex align-items-end">
                    <button data-action="pass-generate" class="btn btn-primary btn-sm w-100" data-translate="pass-generate"></button>
                </div>
            </div>
            <div class="mb-2 d-flex flex-wrap gap-3">
                 <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-upper" checked>
                    <label class="form-check-label" for="pass-upper" data-translate="pass-upper"></label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-lower" checked>
                    <label class="form-check-label" for="pass-lower" data-translate="pass-lower"></label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-numbers" checked>
                    <label class="form-check-label" for="pass-numbers" data-translate="pass-numbers"></label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" id="pass-symbols">
                    <label class="form-check-label" for="pass-symbols" data-translate="pass-symbols"></label>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="password-output" class="form-control bg-light flex-grow-1"></pre></div>
            <div class="mt-2">
                <label class="form-label" data-translate="password-strength-label"></label>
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
            <textarea id="bcrypt-input" class="form-control mb-2" data-translate-placeholder="bcrypt-input-placeholder" rows="2"></textarea>
            <div class="mb-2">
                <button data-action="bcrypt-generate" class="btn btn-primary btn-sm" data-translate="bcrypt-generate"></button>
            </div>
            <textarea id="bcrypt-hash" class="form-control mb-2" data-translate-placeholder="bcrypt-hash-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="bcrypt-validate" class="btn btn-secondary btn-sm" data-translate="bcrypt-validate"></button>
            </div>
            <div class="modal-btn-container"><pre id="bcrypt-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['generators-tab-pane'].push({
            id: 'cron-generator-card', title: 'Генератор Cron выражений',
            keywords: ['cron', 'generator', 'job', 'scheduler', 'крон', 'планировщик'],
            content: `
            <div class="form-text mb-2" data-translate="cron-generator-form-text"></div>
            <div class="row g-2 mb-2">
                <div class="col-md-2"><label for="cron-minute" class="form-label" data-translate="cron-minute-label"></label><input type="text" id="cron-minute" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-hour" class="form-label" data-translate="cron-hour-label"></label><input type="text" id="cron-hour" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-day-month" class="form-label" data-translate="cron-day-month-label"></label><input type="text" id="cron-day-month" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-month" class="form-label" data-translate="cron-month-label"></label><input type="text" id="cron-month" class="form-control" value="*"></div>
                <div class="col-md-2"><label for="cron-day-week" class="form-label" data-translate="cron-day-week-label"></label><input type="text" id="cron-day-week" class="form-control" value="*"></div>
            </div>
            <div class="modal-btn-container"><pre id="cron-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
    },

    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        clientSideActions.registryFn('lorem-generate', function (card, target) {
            const lengthInput = card.querySelector('#lorem-length');
            const outputEl = card.querySelector('#lorem-output');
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

        // Cron Job Generator
        if (!window.cronJobListenerAttached) {
            const updateCronForCard = (card) => {
                const minuteEl = card.querySelector('#cron-minute');
                const hourEl = card.querySelector('#cron-hour');
                const dayMonthEl = card.querySelector('#cron-day-month');
                const monthEl = card.querySelector('#cron-month');
                const dayWeekEl = card.querySelector('#cron-day-week');
                const outputEl = card.querySelector('#cron-output');
                const minute = minuteEl.value || '*';
                const hour = hourEl.value || '*';
                const dayMonth = dayMonthEl.value || '*';
                const month = monthEl.value || '*';
                const dayWeek = dayWeekEl.value || '*';
                outputEl.textContent = `${minute} ${hour} ${dayMonth} ${month} ${dayWeek}`;
            };

            document.body.addEventListener('input', e => {
                const card = e.target.closest('#cron-generator-card');
                if (card) {
                    updateCronForCard(card);
                }
            });

            document.querySelectorAll('#cron-generator-card').forEach(card => {
                updateCronForCard(card);
            });

            window.cronJobListenerAttached = true;
        }

        apiBasedActions.registryFn('uuid-generate', async function (card, target) {
            return await helpers.apiCall('/api/uuid/generate', null, 'GET');
        });
        apiBasedActions.registryFn('hash-md5', async function (card, target) {
            return await helpers.apiCall('/api/hash', {input: card.querySelector('#hash-input').value, type: 'md5'});
        });
        apiBasedActions.registryFn('hash-sha1', async function (card, target) {
            return await helpers.apiCall('/api/hash', {input: card.querySelector('#hash-input').value, type: 'sha1'});
        });
        apiBasedActions.registryFn('hash-sha256', async function (card, target) {
            return await helpers.apiCall('/api/hash', {input: card.querySelector('#hash-input').value, type: 'sha256'});
        });
        apiBasedActions.registryFn('hmac-sha1', async function (card, target) {
            return await helpers.apiCall('/api/hmac/generate', {input: card.querySelector('#hmac-input').value, secret: card.querySelector('#hmac-secret').value, type: 'sha1'});
        });
        apiBasedActions.registryFn('hmac-sha256', async function (card, target) {
            return await helpers.apiCall('/api/hmac/generate', {input: card.querySelector('#hmac-input').value, secret: card.querySelector('#hmac-secret').value, type: 'sha256'});
        });
        apiBasedActions.registryFn('hmac-sha512', async function (card, target) {
            return await helpers.apiCall('/api/hmac/generate', {input: card.querySelector('#hmac-input').value, secret: card.querySelector('#hmac-secret').value, type: 'sha512'});
        });
        apiBasedActions.registryFn('bcrypt-generate', async function (card, target) {
            return await helpers.apiCall('/api/bcrypt/generate', {input: card.querySelector('#bcrypt-input').value});
        });
        apiBasedActions.registryFn('bcrypt-validate', async function (card, target) {
            return await helpers.apiCall('/api/bcrypt/validate', {
                password: card.querySelector('#bcrypt-input').value,
                hash: card.querySelector('#bcrypt-hash').value
            });
        });

        const calculatePasswordStrength = (password) => {
            let score = 0;
            if (!password) return { score: 0, label: '', color: 'bg-danger', width: '0%' };
            if (/[a-z]/.test(password)) score++;
            if (/[A-Z]/.test(password)) score++;
            if (/[0-9]/.test(password)) score++;
            if (/[^a-zA-Z0-9]/.test(password)) score++;
            if (password.length >= 12) score++;
            if (password.length >= 16) score++;
            let label = 'Очень слабый', color = 'bg-danger', width = '20%';
            switch (score) {
                case 3: label = 'Слабый'; color = 'bg-warning'; width = '40%'; break;
                case 4: label = 'Средний'; color = 'bg-info'; width = '60%'; break;
                case 5: label = 'Хороший'; color = 'bg-primary'; width = '80%'; break;
                case 6: label = 'Отличный'; color = 'bg-success'; width = '100%'; break;
            }
            return { score, label, color, width };
        };

        const updatePasswordStrengthUI = (card, password) => {
            const strengthBar = card.querySelector('#password-strength-bar');
            const strengthText = card.querySelector('#password-strength-text');
            if (!strengthBar || !strengthText) return;
            const { label, color, width } = calculatePasswordStrength(password);
            strengthText.textContent = label;
            strengthBar.className = `progress-bar ${color}`;
            strengthBar.style.width = width;
            strengthBar.setAttribute('aria-valuenow', width.replace('%', ''));
        };

        clientSideActions.registryFn('pass-generate', function (card, target) {
            const outputEl = card.querySelector('#password-output');
            const length = parseInt(card.querySelector('#pass-length').value, 10);
            const useUpper = card.querySelector('#pass-upper').checked;
            const useLower = card.querySelector('#pass-lower').checked;
            const useNumbers = card.querySelector('#pass-numbers').checked;
            const useSymbols = card.querySelector('#pass-symbols').checked;

            const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lowerChars = 'abcdefghijklmnopqrstuvwxyz', numberChars = '0123456789', symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
            let charPool = '', guaranteedChars = [];

            if (useUpper) { charPool += upperChars; guaranteedChars.push(upperChars[Math.floor(Math.random() * upperChars.length)]); }
            if (useLower) { charPool += lowerChars; guaranteedChars.push(lowerChars[Math.floor(Math.random() * lowerChars.length)]); }
            if (useNumbers) { charPool += numberChars; guaranteedChars.push(numberChars[Math.floor(Math.random() * numberChars.length)]); }
            if (useSymbols) { charPool += symbolChars; guaranteedChars.push(symbolChars[Math.floor(Math.random() * symbolChars.length)]); }

            if (charPool === '' || length <= 0) {
                outputEl.textContent = 'Выберите хотя бы один набор символов и укажите длину.';
                updatePasswordStrengthUI(card, '');
                return;
            }
            if (length < guaranteedChars.length) {
                outputEl.textContent = 'Длина должна быть не меньше количества выбранных наборов символов.';
                updatePasswordStrengthUI(card, '');
                return;
            }

            let password = guaranteedChars.join('');
            const remainingLength = length - password.length;
            for (let i = 0; i < remainingLength; i++) {
                password += charPool[Math.floor(Math.random() * charPool.length)];
            }
            password = password.split('').sort(() => 0.5 - Math.random()).join('');

            outputEl.textContent = password;
            updatePasswordStrengthUI(card, password);
        });

        // Initialize strength bars for any existing password cards
        document.querySelectorAll('#password-card').forEach(card => updatePasswordStrengthUI(card, ''));
    },
}

export {moduleGeneratorsTabPanel}
