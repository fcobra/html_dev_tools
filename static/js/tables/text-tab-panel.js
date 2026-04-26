const moduleTextTabPanel = {
    registryFn: function (toolRegistry) {
        // 1. Текст
        toolRegistry['text-tab-pane'].push({
            id: 'encoding-fixer-card', title: 'Исправление кодировки (Mojibake)',
            keywords: ['encoding', 'fix', 'mojibake', 'windows-1251', 'utf8', 'кодировка', 'кракозябры'],
            content: `
            <textarea id="encoding-fixer-input" class="form-control mb-2" data-translate-placeholder="encoding-fixer-input-placeholder" rows="4"></textarea>
            <div class="mb-2">
                <button data-action="encoding-fix" data-strategy="auto" class="btn btn-primary btn-sm" data-translate="encoding-fix-auto"></button>
                <button data-action="encoding-fix" data-strategy="utf8-to-win1251" class="btn btn-secondary btn-sm" data-translate="encoding-fix-utf8-to-win1251"></button>
                <button data-action="encoding-fix" data-strategy="win1251-to-utf8" class="btn btn-secondary btn-sm" data-translate="encoding-fix-win1251-to-utf8"></button>
            </div>
            <div class="modal-btn-container"><pre id="encoding-fixer-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });

        toolRegistry['text-tab-pane'].push({
            id: 'csv-formatter-card', title: 'Форматирование CSV в таблицу',
            keywords: ['csv', 'table', 'format', 'formatter', 'таблица', 'формат'],
            content: `
            <textarea id="csv-format-input" class="form-control mb-2" data-translate-placeholder="csv-formatter-input-placeholder" rows="5"></textarea>
            <div class="mb-2">
                <button data-action="csv-format" class="btn btn-primary btn-sm" data-translate="csv-format"></button>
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
            <textarea id="case-converter-input" class="form-control mb-2" data-translate-placeholder="case-converter-input-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="case-converter-camel" class="btn btn-primary btn-sm" data-translate="case-converter-camel"></button>
                <button data-action="case-converter-pascal" class="btn btn-primary btn-sm" data-translate="case-converter-pascal"></button>
                <button data-action="case-converter-snake" class="btn btn-primary btn-sm" data-translate="case-converter-snake"></button>
                <button data-action="case-converter-kebab" class="btn btn-primary btn-sm" data-translate="case-converter-kebab"></button>
            </div>
            <div class="modal-btn-container"><pre id="case-converter-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });

        toolRegistry['text-tab-pane'].push({
            id: 'highlighter-card', title: 'Подсветка текста',
            keywords: ['highlight', 'text', 'подсветка', 'выделение', 'log', 'лог'],
            content: `
            <textarea id="highlighter-input" class="form-control mb-2" data-translate-placeholder="highlighter-input-placeholder" rows="5"></textarea>
            <div id="highlighter-mappings" class="mb-2 row g-2"></div>
            <div class="mb-2">
                <button data-action="add-mapping" class="btn btn-secondary btn-sm" data-translate="add-mapping"></button>
            </div>
            <div class="d-flex justify-content-between align-items-center mb-2">
                <button data-action="highlight-text" class="btn btn-primary btn-sm" data-translate="highlight-text"></button>
                <div class="form-check form-switch">
                    <input class="form-check-input" type="checkbox" role="switch" id="highlighter-case-insensitive">
                    <label class="form-check-label" for="highlighter-case-insensitive" data-translate="highlighter-case-insensitive"></label>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="highlighter-output" class="form-control bg-light flex-grow-1" style="white-space: pre-wrap;"></pre></div>
            <div id="highlighter-chart-container" class="mt-3"></div>
        `,
            colClasses: 'col-xl-8 col-lg-12 col-md-12 mb-8'
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        function fn(card, action) {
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

        ['case-converter-camel', 'case-converter-pascal', 'case-converter-snake', 'case-converter-kebab'].forEach(function (alias) {
            clientSideActions.registryFn(alias, function (card, target) { fn(card, alias)});
        });

        clientSideActions.registryFn('csv-format', function (card, target) {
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
        });

        apiBasedActions.registryFn('encoding-fix', async function (card, target) {
            const strategy = target.dataset.strategy;
            return await helpers.apiCall('/api/encoding/fix', {
                input: card.querySelector('#encoding-fixer-input').value,
                strategy: strategy
            });
        });

        // Text Highlighter
        if (!window.highlighterListenerAttached) {
            const initHighlighter = (card) => {
                if (card.dataset.highlighterInitialized) return;
                card.dataset.highlighterInitialized = 'true';

                const mappingsContainer = card.querySelector('#highlighter-mappings');
                const recentColors = [];

                const addMappingRow = (char = '', color) => {
                    let finalColor;
                    if (color) {
                        finalColor = color;
                    } else {
                        const existingColorsOnPage = Array.from(mappingsContainer.querySelectorAll('.highlighter-color')).map(el => el.value);
                        const colorsToAvoid = [...existingColorsOnPage, ...recentColors];
                        finalColor = helpers.generateRandomBrightColor(colorsToAvoid);

                        recentColors.push(finalColor);
                        if (recentColors.length > 10) {
                            recentColors.shift();
                        }
                    }

                    const row = document.createElement('div');
                    row.className = 'col-lg-6 highlighter-row';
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
                    if (e.target.classList.contains('remove-mapping-btn')) {
                        e.target.closest('.highlighter-row').remove();
                        return;
                    }
                    const regenerateBtn = e.target.closest('.regenerate-color-btn');
                    if (regenerateBtn) {
                        const currentRow = regenerateBtn.closest('.highlighter-row');
                        if (!currentRow) return;
                        const otherColorsOnPage = Array.from(mappingsContainer.querySelectorAll('.highlighter-row'))
                            .filter(row => row !== currentRow)
                            .map(row => row.querySelector('.highlighter-color').value);
                        const colorsToAvoid = [...otherColorsOnPage, ...recentColors];
                        const newColor = helpers.generateRandomBrightColor(colorsToAvoid);
                        recentColors.push(newColor);
                        if (recentColors.length > 10) recentColors.shift();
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
                        if (!hexValue.startsWith('#')) hexValue = '#' + hexValue;
                        if (/^#[0-9A-F]{6}$/i.test(hexValue)) {
                            row.querySelector('.highlighter-color').value = hexValue;
                        }
                    }
                });

                card.querySelector('[data-action="add-mapping"]').addEventListener('click', () => addMappingRow(''));

                const generateBarChart = (container, counts, colorMap) => {
                    container.innerHTML = '';
                    const maxCount = Math.max(...Object.values(counts));
                    if (maxCount === 0) {
                        container.innerHTML = '<div class="form-text text-muted">Совпадений не найдено.</div>';
                        return;
                    }
                    const chart = document.createElement('div');
                    chart.style.cssText = 'display: flex; flex-direction: column; gap: 5px; border: 1px solid #ddd; padding: 10px; border-radius: 5px;';
                    for (const substring in counts) {
                        if (counts.hasOwnProperty(substring) && counts[substring] > 0) {
                            const count = counts[substring];
                            const barWrapper = document.createElement('div');
                            barWrapper.style.cssText = 'display: flex; align-items: center; margin-bottom: 5px;';
                            const label = document.createElement('div');
                            label.textContent = `"${substring}" (${count})`;
                            label.style.cssText = 'width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;';
                            label.title = `"${substring}" (${count})`;
                            const barContainer = document.createElement('div');
                            barContainer.style.cssText = 'flex-grow: 1; background-color: #f0f0f0; border-radius: 3px;';
                            const bar = document.createElement('div');
                            bar.style.cssText = `width: ${(count / maxCount) * 100}%; height: 20px; background-color: ${colorMap[substring] || '#888'}; border-radius: 3px; transition: width 0.5s ease-in-out;`;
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
                };

                card.querySelector('[data-action="highlight-text"]').addEventListener('click', () => {
                    const inputText = card.querySelector('#highlighter-input').value;
                    const outputEl = card.querySelector('#highlighter-output');
                    const chartContainer = card.querySelector('#highlighter-chart-container');
                    const rows = card.querySelectorAll('.highlighter-row');
                    chartContainer.innerHTML = '';
                    if (!inputText) {
                        outputEl.innerHTML = "Введите текст для подсветки.";
                        return;
                    }
                    const mappings = Array.from(rows).map(row => ({
                        substring: row.querySelector('.highlighter-chars').value,
                        color: row.querySelector('.highlighter-color').value
                    })).filter(m => m.substring);

                    if (mappings.length === 0) {
                        outputEl.textContent = inputText;
                        return;
                    }
                    mappings.sort((a, b) => b.substring.length - a.substring.length);
                    const isCaseInsensitive = card.querySelector('#highlighter-case-insensitive').checked;
                    const regexFlags = isCaseInsensitive ? 'gi' : 'g';
                    const colorMap = {};
                    const substringsForRegex = [];
                    const originalSubstrings = {};
                    mappings.forEach(({ substring, color }) => {
                        const processedSubstr = isCaseInsensitive ? substring.toLowerCase() : substring;
                        const escapedSubstr = processedSubstr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        if (substringsForRegex.indexOf(escapedSubstr) === -1) {
                            substringsForRegex.push(escapedSubstr);
                        }
                        colorMap[substring] = color;
                        originalSubstrings[processedSubstr] = substring;
                    });
                    if (substringsForRegex.length === 0) {
                        outputEl.textContent = inputText;
                        return;
                    }
                    const regex = new RegExp(`(${substringsForRegex.join('|')})`, regexFlags);
                    const counts = {};
                    mappings.forEach(({ substring }) => { counts[substring] = 0; });
                    const textForMatching = isCaseInsensitive ? inputText.toLowerCase() : inputText;
                    const matches = [...textForMatching.matchAll(regex)];
                    matches.forEach(match => {
                        const originalSubstring = originalSubstrings[match[0]];
                        if (counts.hasOwnProperty(originalSubstring)) {
                            counts[originalSubstring]++;
                        }
                    });
                    generateBarChart(chartContainer, counts, colorMap);
                    outputEl.innerHTML = inputText.replace(regex, (match) => {
                        const matchedKey = isCaseInsensitive ? match.toLowerCase() : match;
                        const originalCasedSubstring = originalSubstrings[Object.keys(originalSubstrings).find(key => key === matchedKey)];
                        const color = colorMap[originalCasedSubstring];
                        return `<span style="background-color: ${color};">${match}</span>`;
                    });
                });

                if (mappingsContainer.children.length === 0) {
                    addMappingRow('', '#E89B9B');
                }
            };

            document.querySelectorAll('#highlighter-card').forEach(initHighlighter);
            const favoritesPane = document.getElementById('favorites-tab-pane');
            if (favoritesPane) {
                const observer = new MutationObserver((mutationsList) => {
                    for (const mutation of mutationsList) {
                        if (mutation.type === 'childList') {
                            mutation.addedNodes.forEach(node => {
                                if (node.nodeType === 1) {
                                    if (node.matches('#highlighter-card')) { initHighlighter(node); }
                                    else if (node.querySelector) { node.querySelectorAll('#highlighter-card').forEach(initHighlighter); }
                                }
                            });
                        }
                    }
                });
                observer.observe(favoritesPane, { childList: true, subtree: true });
            }
            window.highlighterListenerAttached = true;
        }
    },
}

export {moduleTextTabPanel}
