const moduleJsonTabPanel = {
    registryFn: function (toolRegistry) {
        // 7. JSON, XML, YAML
        toolRegistry['json-tab-pane'].push({
            id: 'json-card', title: 'JSON',
            keywords: ['json', 'pretty', 'minify', 'validate', 'format', 'формат', 'проверка'],
            content: `
            <textarea id="json-input" class="form-control mb-2" data-translate-placeholder="json-input-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="json-pretty" class="btn btn-primary btn-sm" data-translate="json-pretty"></button>
                <button data-action="json-minify" class="btn btn-secondary btn-sm" data-translate="json-minify"></button>
                <button data-action="json-validate" class="btn btn-info btn-sm" data-translate="json-validate"></button>
                <button data-action="json-rand-gen" class="btn btn-success btn-sm" data-translate="json-rand-gen"></button>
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
            <div class="form-text mb-2" data-translate="php-json-converter-form-text"></div>
             <div class="row g-2 mb-2 flex-grow-1">
                <div class="col-md-6 d-flex flex-column">
                    <label for="php-array-input" class="form-label" data-translate="php-array-input-label"></label>
                    <textarea id="php-array-input" class="form-control flex-grow-1" rows="8" data-translate-placeholder="php-array-input-placeholder"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="php-json-output" class="form-label" data-translate="php-json-output-label"></label>
                    <textarea id="php-json-output" class="form-control flex-grow-1" rows="8" data-translate-placeholder="php-json-output-placeholder"></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="php-array-to-json" class="btn btn-primary btn-sm" data-translate="php-array-to-json"></button>
                <button data-action="json-to-php-array" class="btn btn-secondary btn-sm" data-translate="json-to-php-array"></button>
                <button data-action="php-json-rand-gen" class="btn btn-success btn-sm" data-translate="php-json-rand-gen"></button>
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
                    <label for="yaml-input" class="form-label" data-translate="yaml-input-label"></label>
                    <textarea id="yaml-input" class="form-control flex-grow-1" rows="10"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="yaml-json-output" class="form-label" data-translate="yaml-json-output-label"></label>
                    <textarea id="yaml-json-output" class="form-control flex-grow-1" rows="10"></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="yaml-to-json" class="btn btn-primary btn-sm" data-translate="yaml-to-json"></button>
                <button data-action="json-to-yaml" class="btn btn-secondary btn-sm" data-translate="json-to-yaml"></button>
                <button data-action="yaml-rand-gen" class="btn btn-success btn-sm" data-translate="yaml-rand-gen"></button>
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
                    <label for="xml-input" class="form-label" data-translate="xml-input-label"></label>
                    <textarea id="xml-input" class="form-control flex-grow-1" rows="10" data-translate-placeholder="xml-input-placeholder"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="xml-json-output" class="form-label" data-translate="xml-json-output-label"></label>
                    <textarea id="xml-json-output" class="form-control flex-grow-1" rows="10" data-translate-placeholder="xml-json-output-placeholder"></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="xml-to-json" class="btn btn-primary btn-sm" data-translate="xml-to-json"></button>
                <button data-action="json-to-xml" class="btn btn-secondary btn-sm" data-translate="json-to-xml"></button>
                <button data-action="xml-json-rand-gen" class="btn btn-success btn-sm" data-translate="xml-json-rand-gen"></button>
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
                    <label for="csv-input" class="form-label" data-translate="csv-input-label"></label>
                    <textarea id="csv-input" class="form-control flex-grow-1" rows="10" data-translate-placeholder="csv-input-placeholder"></textarea>
                </div>
                <div class="col-md-6 d-flex flex-column">
                    <label for="csv-json-output" class="form-label" data-translate="csv-json-output-label"></label>
                    <textarea id="csv-json-output" class="form-control flex-grow-1" rows="10" data-translate-placeholder="csv-json-output-placeholder"></textarea>
                </div>
            </div>
            <div class="mb-2">
                <button data-action="csv-to-json" class="btn btn-primary btn-sm" data-translate="csv-to-json"></button>
                <button data-action="json-to-csv" class="btn btn-secondary btn-sm" data-translate="json-to-csv"></button>
            </div>
        `,
            colClasses: "col-lg-6 col-md-12"
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        clientSideActions.registryFn('php-json-rand-gen', function (card, target) {
            const outputEl = card.querySelector('#php-json-output');
            if (outputEl) {
                outputEl.value = JSON.stringify(helpers.generateRandomObject(), null, 2);
            }
        });

        clientSideActions.registryFn('xml-json-rand-gen', function (card, target) {
            const outputEl = card.querySelector('#xml-json-output');
            if (outputEl) {
                outputEl.value = JSON.stringify(helpers.generateRandomObject(), null, 2);
            }
        });

        clientSideActions.registryFn('csv-to-json', function (card, target) {
            const csvInput = card.querySelector('#csv-input');
            const jsonOutput = card.querySelector('#csv-json-output');
            const csv = csvInput.value.trim();
            if (!csv) {
                jsonOutput.value = '';
                return;
            }
            try {
                const result = Papa.parse(csv, { header: true, skipEmptyLines: true, dynamicTyping: true });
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

        clientSideActions.registryFn('json-to-csv', function (card, target) {
            const csvInput = card.querySelector('#csv-input');
            const jsonOutput = card.querySelector('#csv-json-output');
            const json = jsonOutput.value.trim();
            if (!json) {
                csvInput.value = '';
                return;
            }
            try {
                const data = JSON.parse(json);
                if (!Array.isArray(data)) { throw new Error('JSON должен быть массивом объектов.'); }
                if (data.length === 0) {
                    csvInput.value = '';
                    return;
                }
                const csv = Papa.unparse(data);
                csvInput.value = csv;
            } catch (e) {
                csvInput.value = `Ошибка конвертации: ${e.message}`;
            }
        });

        apiBasedActions.registryFn('php-array-to-json', async function (card, target) {
            const input = card.querySelector('#php-array-input').value;
            let res = await helpers.apiCall('/api/php/array-to-json', { input });
            const outputEl = card.querySelector('#php-json-output');
            if (res.error) {
                outputEl.value = res.error;
            } else {
                outputEl.value = res.output;
            }
        });

        apiBasedActions.registryFn('json-to-php-array', async function (card, target) {
            const input = card.querySelector('#php-json-output').value;
            let res = await helpers.apiCall('/api/json-to-php-array', { input });
            const outputEl = card.querySelector('#php-array-input');
            if (res.error) {
                outputEl.value = res.error;
            } else {
                outputEl.value = res.output;
            }
        });

        apiBasedActions.registryFn('xml-to-json', async function (card, target) {
            const input = card.querySelector('#xml-input').value;
            let res = await helpers.apiCall('/api/xml-to-json', { input });
            const outputEl = card.querySelector('#xml-json-output');
            if (res.error) {
                outputEl.value = res.error;
            } else {
                outputEl.value = res.output;
            }
        });

        apiBasedActions.registryFn('json-to-xml', async function (card, target) {
            const input = card.querySelector('#xml-json-output').value;
            let res = await helpers.apiCall('/api/json-to-xml', { input });
            const outputEl = card.querySelector('#xml-input');
            if (res.error) {
                outputEl.value = res.error;
            } else {
                outputEl.value = res.output;
            }
        });

        async function jsonPrettyMinifyProcess(url, card) {
            const outputEl = card.querySelector('#json-output');
            const validationOutputEl = card.querySelector('#json-validation-output');
            let res = await helpers.apiCall(url, {input: card.querySelector('#json-input').value});
            if (res.error) {
                validationOutputEl.textContent = res.error;
                validationOutputEl.classList.remove('text-success');
                validationOutputEl.classList.add('text-danger');
                outputEl.textContent = '';
            } else {
                outputEl.textContent = res.output;
                validationOutputEl.textContent = ''; // Clear validation message on success
            }
        }

        apiBasedActions.registryFn('json-pretty', async function (card, target) {
            await jsonPrettyMinifyProcess('/api/json/pretty', card)
        });

        apiBasedActions.registryFn('json-minify', async function (card, target) {
            await jsonPrettyMinifyProcess('/api/json/minify', card)
        });

        apiBasedActions.registryFn('json-validate', async function (card, target) {
            const validationOutputEl = card.querySelector('#json-validation-output');
            let res = await helpers.apiCall('/api/json/validate', {input: card.querySelector('#json-input').value});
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
        });

        clientSideActions.registryFn('json-rand-gen', function(card, target) {
            const inputEl = card.querySelector('#json-input');
            const randomObj = helpers.generateRandomObject();
            inputEl.value = JSON.stringify(randomObj, null, 2);
        });

        clientSideActions.registryFn('yaml-to-json', function(card, target) {
            const yamlInput = card.querySelector('#yaml-input');
            const jsonOutput = card.querySelector('#yaml-json-output');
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

        clientSideActions.registryFn('json-to-yaml', function(card, target) {
            const yamlInput = card.querySelector('#yaml-input');
            const jsonOutput = card.querySelector('#yaml-json-output');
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

        clientSideActions.registryFn('yaml-rand-gen', function(card, target) {
            const yamlInput = card.querySelector('#yaml-input');
            if (typeof jsyaml === 'undefined') {
                yamlInput.value = "Ошибка: библиотека js-yaml не загружена.";
                return;
            }
            const randomObj = helpers.generateRandomObject();
            yamlInput.value = jsyaml.dump(randomObj);
        });
    },
}

export {moduleJsonTabPanel}
