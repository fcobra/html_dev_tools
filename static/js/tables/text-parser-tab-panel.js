const moduleTextParserPanel = {
    registryFn: function (toolRegistry) {

    },

    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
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

            const getAllVisibleColumnNames = (rules) => {
                let names = [];
                if (!rules) return names;
                rules.forEach(rule => {
                    if (rule.show && rule.name) {
                        names.push(rule.name);
                    }
                    if (rule.children && rule.children.length > 0) {
                        names.push(...getAllVisibleColumnNames(rule.children));
                    }
                });
                return names;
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

                const allRuleNames = getAllVisibleColumnNames(rules);
                const columnNamesFromData = [...sharedParseResults.reduce((acc, { data }) => {
                    Object.keys(data).forEach(key => acc.add(key));
                    return acc;
                }, new Set())];

                sharedColumnHeaders = columnNamesFromData.sort((a, b) => {
                    const indexA = allRuleNames.indexOf(a);
                    const indexB = allRuleNames.indexOf(b);

                    if (indexA > -1 && indexB > -1) {
                        return indexA - indexB;
                    }
                    if (indexA > -1) {
                        return -1;
                    }
                    if (indexB > -1) {
                        return 1;
                    }
                    return a.localeCompare(b);
                });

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
        }
    }
}

export {moduleTextParserPanel}