const moduleTestersTabPanel = {
    registryFn: function (toolRegistry) {
        // 4. Тестировщики
        toolRegistry['testers-tab-pane'].push({
            id: 'jwt-card', title: 'JWT Кодер/Декодер',
            keywords: ['jwt', 'token', 'encode', 'decode', 'json', 'web', 'token', 'токен'],
            content: `
            <ul class="nav nav-pills nav-fill mb-2">
                <li class="nav-item">
                    <a class="nav-link active" data-bs-toggle="pill" href="#jwt-decode-pane" data-translate="jwt-decode-pane-label"></a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" data-bs-toggle="pill" href="#jwt-encode-pane" data-translate="jwt-encode-pane-label"></a>
                </li>
            </ul>
            <div class="tab-content">
                <div class="tab-pane container active" id="jwt-decode-pane">
                    <div class="form-text mb-1" data-translate="jwt-token-label"></div>
                    <textarea id="jwt-input" class="form-control mb-2" data-translate-placeholder="jwt-input-placeholder" rows="4"></textarea>
                    <div class="form-text mb-1" data-translate="jwt-secret-label-optional"></div>
                    <input type="text" id="jwt-decode-secret" class="form-control mb-2" data-translate-placeholder="jwt-decode-secret-placeholder">
                    <div class="mb-2">
                        <button data-action="jwt-decode" class="btn btn-primary btn-sm" data-translate="jwt-decode"></button>
                    </div>
                </div>
                <div class="tab-pane container" id="jwt-encode-pane">
                    <div class="form-text mb-1" data-translate="jwt-payload-label"></div>
                    <textarea id="jwt-payload" class="form-control mb-2" rows="4" data-translate-placeholder="jwt-payload-placeholder"></textarea>
                    <div class="form-text mb-1" data-translate="jwt-secret-label"></div>
                    <input type="text" id="jwt-secret" class="form-control mb-2" data-translate-placeholder="jwt-secret-placeholder">
                     <div class="form-text mb-1" data-translate="jwt-algorithm-label"></div>
                    <select id="jwt-algorithm" class="form-select mb-2">
                        <option value="HS256" selected>HS256</option>
                        <option value="HS384">HS384</option>
                        <option value="HS512">HS512</option>
                    </select>
                    <div class="mb-2">
                        <button data-action="jwt-encode" class="btn btn-primary btn-sm" data-translate="jwt-encode"></button>
                    </div>
                </div>
            </div>
            <div class="form-text text-muted mt-2" data-translate="result"></div>
            <div class="modal-btn-container"><pre id="jwt-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });

        toolRegistry['testers-tab-pane'].push({
            id: 'regex-card', title: 'Тестировщик RegEx',
            keywords: ['regex', 'regexp', 'regular', 'expression', 'регулярное', 'выражение'],
            content: `
            <div class="form-text mb-2" data-translate="regex-form-text"></div>
            <div class="input-group mb-2">
               <span class="input-group-text">/</span>
               <input type="text" id="regex-pattern" class="form-control" data-translate-placeholder="regex-pattern-placeholder">
               <span class="input-group-text">/</span>
               <input type="text" id="regex-flags" class="form-control" data-translate-placeholder="regex-flags-placeholder" value="gi" style="max-width: 120px;">
            </div>
            <textarea id="regex-input" class="form-control mb-2" data-translate-placeholder="regex-input-placeholder" rows="4"></textarea>
            <div class="form-text text-muted" data-translate="regex-output-label"></div>
            <div class="modal-btn-container"><pre id="regex-output" class="form-control bg-light flex-grow-1" style="white-space: pre-wrap; word-break: break-all;"></pre></div>
        `
        });

        toolRegistry['testers-tab-pane'].push({
            id: 'cc-validator-card', title: 'Валидатор и генератор карт',
            keywords: ['credit', 'card', 'validator', 'generator', 'luhn', 'visa', 'mastercard', 'amex', 'карта', 'валидатор'],
            content: `
            <ul class="nav nav-pills nav-fill mb-2">
                <li class="nav-item">
                    <a class="nav-link active" data-bs-toggle="pill" href="#cc-validate-pane" data-translate="cc-validate-pane-label"></a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" data-bs-toggle="pill" href="#cc-generate-pane" data-translate="cc-generate-pane-label"></a>
                </li>
            </ul>
            <div class="tab-content">
                <div class="tab-pane container active p-0" id="cc-validate-pane">
                    <div class="form-text mb-2" data-translate="cc-validate-form-text"></div>
                    <div class="input-group mb-2">
                        <input type="text" id="cc-input" class="form-control" data-translate-placeholder="cc-input-placeholder">
                    </div>
                    <div id="cc-output" class="form-text fw-bold"></div>
                </div>
                <div class="tab-pane container p-0" id="cc-generate-pane">
                     <div class="form-text mb-2" data-translate="cc-generate-form-text"></div>
                     <div class="input-group mb-2">
                        <select id="cc-gen-type" class="form-select">
                            <option value="visa" selected>Visa</option>
                            <option value="mastercard">Mastercard</option>
                            <option value="amex">American Express</option>
                            <option value="discover">Discover</option>
                            <option value="mir">МИР</option>
                            <option value="unionpay">UnionPay</option>
                        </select>
                        <button class="btn btn-primary" type="button" data-action="cc-generate" data-translate="cc-generate"></button>
                    </div>
                    <textarea id="cc-gen-output" class="form-control" rows="4" data-translate-placeholder="cc-gen-output-placeholder"></textarea>
                </div>
            </div>
        `
        });

        toolRegistry['testers-tab-pane'].push({
            id: 'semver-validator-card', title: 'Валидатор SemVer',
            keywords: ['semver', 'semantic', 'versioning', 'validator', 'версия', 'валидатор'],
            content: `
            <div class="form-text mb-2" data-translate="semver-form-text"></div>
            <input type="text" id="semver-input" class="form-control mb-2" data-translate-placeholder="semver-input-placeholder">
            <div id="semver-output" class="form-text fw-bold"></div>
        `
        });
    },

    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        apiBasedActions.registryFn('jwt-decode', async function (card, target) {
            return await helpers.apiCall('/api/jwt/decode', {
                input: card.querySelector('#jwt-input').value,
                secret: card.querySelector('#jwt-decode-secret').value
            });
        });
        apiBasedActions.registryFn('jwt-encode', async function (card, target) {
            return await helpers.apiCall('/api/jwt/encode', {
                payload: card.querySelector('#jwt-payload').value,
                secret: card.querySelector('#jwt-secret').value,
                algorithm: card.querySelector('#jwt-algorithm').value,
            });
        });

        // Credit Card Validator
        if (!window.ccValidatorListenerAttached) {
            const initCreditCardTool = (card) => {
                if (card.dataset.ccToolInitialized) return;
                card.dataset.ccToolInitialized = 'true';

                // --- Validator Logic ---
                const inputEl = card.querySelector('#cc-input');
                const outputEl = card.querySelector('#cc-output');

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
                if(inputEl) inputEl.addEventListener('input', validateCard);

                // --- Generator Logic ---
                const genButton = card.querySelector('[data-action="cc-generate"]');
                const genTypeSelect = card.querySelector('#cc-gen-type');
                const genOutputEl = card.querySelector('#cc-gen-output');

                const generationRules = {
                    visa: { prefixes: ['4'], length: 16 },
                    mastercard: { prefixes: ['51', '52', '53', '54', '55'], length: 16 },
                    amex: { prefixes: ['34', '37'], length: 15 },
                    discover: { prefixes: ['6011', '65'], length: 16 },
                    mir: { prefixes: ['2200', '2201', '2202', '2203', '2204'], length: 16 },
                    unionpay: { prefixes: ['62', '81'], length: 16 }
                };

                const findCheckDigit = (partialNumber) => {
                    for (let i = 0; i < 10; i++) {
                        if (luhnCheck(partialNumber + i)) return i;
                    }
                    return -1;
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

                if(genButton) genButton.addEventListener('click', () => {
                    const cardType = genTypeSelect.value;
                    genOutputEl.value = generateNumber(cardType);
                });
            };

            document.querySelectorAll('#cc-validator-card').forEach(initCreditCardTool);

            const favoritesPane = document.getElementById('favorites-tab-pane');
            if (favoritesPane) {
                const observer = new MutationObserver((mutationsList) => {
                    for (const mutation of mutationsList) {
                        if (mutation.type === 'childList') {
                            mutation.addedNodes.forEach(node => {
                                if (node.nodeType === 1) {
                                    if (node.matches('#cc-validator-card')) { initCreditCardTool(node); }
                                    else if (node.querySelector) { node.querySelectorAll('#cc-validator-card').forEach(initCreditCardTool); }
                                }
                            });
                        }
                    }
                });
                observer.observe(favoritesPane, { childList: true, subtree: true });
            }
            window.ccValidatorListenerAttached = true;
        }

        // RegEx Tester
        if (!window.regexListenerAttached) {
            const testRegexForCard = (card) => {
                const patternEl = card.querySelector('#regex-pattern');
                const flagsEl = card.querySelector('#regex-flags');
                const inputEl = card.querySelector('#regex-input');
                const outputEl = card.querySelector('#regex-output');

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

            document.body.addEventListener('input', (e) => {
                const card = e.target.closest('#regex-card');
                if (card) {
                    testRegexForCard(card);
                }
            });

            window.regexListenerAttached = true;
        }

        // SemVer Validator
        if (!window.semverListenerAttached) {
            const semverRegex = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
            document.body.addEventListener('input', (e) => {
                if (e.target.id !== 'semver-input') return;
                const card = e.target.closest('#semver-validator-card');
                if (!card) return;

                const outputEl = card.querySelector('#semver-output');
                const version = e.target.value;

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
            window.semverListenerAttached = true;
        }
    },
}

export {moduleTestersTabPanel}
