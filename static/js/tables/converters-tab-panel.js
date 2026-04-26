const moduleConvertersTabPanel = {
    registryFn: function (toolRegistry) {
        // 3. Конверторы
        toolRegistry['converters-tab-pane'].push({
            id: 'base64-card', title: 'Base64',
            keywords: ['base64', 'encode', 'decode', 'кодировать', 'декодировать'],
            content: `
            <textarea id="base64-input" class="form-control mb-2" data-translate-placeholder="base64-input-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="base64-encode" class="btn btn-primary btn-sm" data-translate="base64-encode"></button>
                <button data-action="base64-decode" class="btn btn-secondary btn-sm" data-translate="base64-decode"></button>
            </div>
            <div class="modal-btn-container"><pre id="base64-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['converters-tab-pane'].push({
            id: 'php-serialize-card', title: 'PHP Serialize',
            keywords: ['php', 'serialize', 'unserialize', 'json', 'сериализация', 'десериализация'],
            content: `
            <textarea id="php-input" class="form-control mb-2" data-translate-placeholder="php-input-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="php-serialize" class="btn btn-primary btn-sm" data-translate="php-serialize"></button>
                <button data-action="php-unserialize" class="btn btn-secondary btn-sm" data-translate="php-unserialize"></button>
                <button data-action="php-unserialize-fix" class="btn btn-warning btn-sm" data-translate="php-unserialize-fix"></button>
                <button data-action="php-rand-gen" class="btn btn-success btn-sm" data-translate="php-rand-gen"></button>
            </div>
            <div class="modal-btn-container"><pre id="php-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });

        toolRegistry['converters-tab-pane'].push({
            id: 'timestamp-card', title: 'Timestamp',
            keywords: ['timestamp', 'date', 'time', 'unix', 'время', 'дата'],
            content: `
            <input type="text" id="ts-input" class="form-control mb-2" data-translate-placeholder="ts-input-placeholder">
            <div class="mb-2">
                <button data-action="ts-to-time" class="btn btn-primary btn-sm" data-translate="ts-to-time"></button>
                <button data-action="ts-to-timestamp" class="btn btn-secondary btn-sm" data-translate="ts-to-timestamp"></button>
                <button data-action="ts-now" class="btn btn-info btn-sm" data-translate="ts-now"></button>
            </div>
            <div class="row g-2 mb-2">
                <div class="col-md-8">
                    <input type="datetime-local" id="ts-datetime-picker" class="form-control" step="1">
                </div>
                <div class="col-md-4">
                    <button data-action="ts-from-datetime" class="btn btn-info w-100" data-translate="ts-from-datetime"></button>
                </div>
            </div>
            <div class="row g-2 mb-2">
                <div class="col-md-4">
                    <input type="number" id="ts-manipulate-value" class="form-control" value="1">
                </div>
                <div class="col-md-4">
                    <select id="ts-manipulate-unit" class="form-select">
                        <option value="seconds" data-translate="seconds"></option>
                        <option value="minutes" data-translate="minutes"></option>
                        <option value="hours" data-translate="hours"></option>
                        <option value="days" data-translate="days"></option>
                        <option value="weeks" data-translate="weeks"></option>
                        <option value="months" data-translate="months"></option>
                        <option value="years" data-translate="years"></option>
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
            <textarea id="obfuscator-input" class="form-control mb-2" data-translate-placeholder="obfuscator-input-placeholder" rows="6"></textarea>
            <div class="d-flex flex-wrap gap-3 mb-2">
                 <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="obfuscate-email" checked>
                    <label class="form-check-label" for="obfuscate-email" data-translate="obfuscate-email"></label>
                </div>
                 <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="obfuscate-phone">
                    <label class="form-check-label" for="obfuscate-phone" data-translate="obfuscate-phone"></label>
                </div>
            </div>
            <button data-action="obfuscate-run" class="btn btn-primary btn-sm" data-translate="obfuscate-run"></button>
            <div class="modal-btn-container"><pre id="obfuscator-output" class="form-control bg-light flex-grow-1 mt-2"></pre></div>
        `
        });

        toolRegistry['converters-tab-pane'].push({
            id: 'json-to-code-card', title: 'JSON в Код (Struct/Class)',
            keywords: ['json', 'code', 'struct', 'class', 'generate', 'конвертер', 'генерация', 'класс', 'структура'],
            content: `
            <textarea id="json-to-code-input" class="form-control mb-2" data-translate-placeholder="json-to-code-input-placeholder" rows="8"></textarea>
            <div class="input-group mb-2">
                <select id="json-to-code-lang" class="form-select">
                    <option value="go" selected>Go Struct</option>
                    <option value="typescript">TypeScript Interface</option>
                    <option value="python">Python Dataclass</option>
                </select>
                <button data-action="json-to-code-run" class="btn btn-primary" data-translate="json-to-code-run"></button>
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
                        <option value="length" data-translate="length"></option>
                        <option value="weight" data-translate="weight"></option>
                        <option value="temperature" data-translate="temperature"></option>
                        <option value="area" data-translate="area"></option>
                        <option value="volume" data-translate="volume"></option>
                        <option value="speed" data-translate="speed"></option>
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
            <div class="form-text mb-2" data-translate="number-base-converter-form-text"></div>
            <div class="row g-2 mb-2">
                <div class="col-md-6"><label for="number-base-dec" class="form-label" data-translate="number-base-dec"></label><input type="text" id="number-base-dec" class="form-control" data-base="10"></div>
                <div class="col-md-6"><label for="number-base-hex" class="form-label" data-translate="number-base-hex"></label><input type="text" id="number-base-hex" class="form-control" data-base="16"></div>
                <div class="col-md-6"><label for="number-base-bin" class="form-label" data-translate="number-base-bin"></label><input type="text" id="number-base-bin" class="form-control" data-base="2"></div>
                <div class="col-md-6"><label for="number-base-oct" class="form-label" data-translate="number-base-oct"></label><input type="text" id="number-base-oct" class="form-control" data-base="8"></div>
            </div>
        `
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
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

        apiBasedActions.registryFn('base64-encode', async function (card, target) {
            return await helpers.apiCall('/api/base64/encode', {input: card.querySelector('#base64-input').value});
        });

        apiBasedActions.registryFn('base64-decode', async function (card, target) {
            return await helpers.apiCall('/api/base64/decode', {input: card.querySelector('#base64-input').value});
        });

        apiBasedActions.registryFn('php-serialize', async function (card, target) {
            return await helpers.apiCall('/api/php/serialize', {input: card.querySelector('#php-input').value});
        });

        apiBasedActions.registryFn('php-unserialize', async function (card, target) {
            return await helpers.apiCall('/api/php/unserialize', {input: card.querySelector('#php-input').value});
        });

        apiBasedActions.registryFn('php-unserialize-fix', async function (card, target) {
            return await helpers.apiCall('/api/php/unserialize/fix', {input: card.querySelector('#php-input').value});
        });

        apiBasedActions.registryFn('ts-now', async function (card, target) {
            const tsInput = card.querySelector('#ts-input');
            tsInput.value = Math.floor(Date.now() / 1000);
            return await helpers.apiCall('/api/timestamp/to-time', {input: tsInput.value});
        });

        apiBasedActions.registryFn('ts-to-time', async function (card, target) {
            return await helpers.apiCall('/api/timestamp/to-time', {input: card.querySelector('#ts-input').value});
        });

        apiBasedActions.registryFn('ts-to-timestamp', async function (card, target) {
            return await helpers.apiCall('/api/timestamp/to-timestamp', {input: card.querySelector('#ts-input').value});
        });

        async function tsProcess(card, action) {
            const manipulateValue = card.querySelector('#ts-manipulate-value').value;
            const manipulateUnit = card.querySelector('#ts-manipulate-unit').value;
            const operation = action === 'ts-add' ? 'add' : 'subtract';
            let res = await helpers.apiCall('/api/timestamp/manipulate', {
                input: card.querySelector('#ts-input').value,
                value: parseInt(manipulateValue, 10),
                unit: manipulateUnit,
                operation: operation
            });
            if (!res.error) {
                card.querySelector('#ts-input').value = res.timestamp;
                card.querySelector('#ts-output').textContent = res.output;
            }
        }

        apiBasedActions.registryFn('ts-add', async function (card, target) {
            await tsProcess(card, 'ts-add')
        });

        apiBasedActions.registryFn('ts-subtract', async function (card, target) {
            await tsProcess(card, 'ts-subtract')
        });

        apiBasedActions.registryFn('json-to-code-run', async function (card, target) {
            const lang = card.querySelector('#json-to-code-lang').value;
            const jsonInput = card.querySelector('#json-to-code-input').value;
            return await helpers.apiCall('/api/json-to-code', { input: jsonInput, lang: lang });
        });

        clientSideActions.registryFn('php-rand-gen', function (card, target) {
            const inputEl = card.querySelector('#php-input');
            const randomObj = helpers.generateRandomObject();
            inputEl.value = JSON.stringify(randomObj, null, 2);
        });

        clientSideActions.registryFn('ts-from-datetime', function (card, target) {
            const dateTimeValue = card.querySelector('#ts-datetime-picker').value;
            if (dateTimeValue) {
                const date = new Date(dateTimeValue);
                const timestamp = Math.floor(date.getTime() / 1000);
                card.querySelector('#ts-input').value = timestamp;
                card.querySelector('#ts-output').textContent = `${timestamp} (Unix Timestamp)
${date.toUTCString()}
${date.toString()}`;
            }
        });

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

    },
}

export {moduleConvertersTabPanel}
