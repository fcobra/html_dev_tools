const moduleSqlTabPanel = {
    registryFn: function (toolRegistry) {
        // 6. SQL
        toolRegistry['sql-tab-pane'].push({
            id: 'sql-constructor-card', title: 'Простой SQL-конструктор',
            keywords: ['sql', 'constructor', 'builder', 'select', 'insert', 'update', 'delete', 'query', 'запрос'],
            content: `
            <div class="form-text mb-2" data-translate="sql-constructor-form-text"></div>
            <div class="row g-2 mb-2">
                <div class="col-md-3">
                    <label for="sql-type" class="form-label" data-translate="sql-type-label"></label>
                    <select id="sql-type" class="form-select">
                        <option value="select" selected>SELECT</option>
                        <option value="insert">INSERT</option>
                        <option value="update">UPDATE</option>
                        <option value="delete">DELETE</option>
                    </select>
                </div>
                <div class="col-md-9">
                    <label for="sql-table" class="form-label" data-translate="sql-table-label"></label>
                    <input type="text" id="sql-table" class="form-control" data-translate-placeholder="sql-table-placeholder">
                </div>
            </div>
            <div id="sql-fields-container" class="row g-2 mb-2">
                <div class="col-12">
                    <label for="sql-fields" class="form-label" data-translate="sql-fields-label"></label>
                    <input type="text" id="sql-fields" class="form-control" data-translate-placeholder="sql-fields-placeholder">
                </div>
            </div>
            <div id="sql-values-container" class="row g-2 mb-2" style="display: none;">
                <div class="col-12">
                    <label for="sql-values" class="form-label" data-translate="sql-values-label"></label>
                    <input type="text" id="sql-values" class="form-control" data-translate-placeholder="sql-values-placeholder">
                </div>
            </div>
            <div id="sql-where-container" class="row g-2 mb-2">
                <div class="col-12">
                    <label for="sql-where" class="form-label" data-translate="sql-where-label"></label>
                    <input type="text" id="sql-where" class="form-control" data-translate-placeholder="sql-where-placeholder">
                </div>
            </div>
            <div id="sql-select-advanced-container" class="row g-2 mb-2" style="display: none;">
                <div class="col-md-6">
                    <label for="sql-groupby" class="form-label" data-translate="sql-groupby-label"></label>
                    <input type="text" id="sql-groupby" class="form-control" data-translate-placeholder="sql-groupby-placeholder">
                </div>
                <div class="col-md-6">
                    <label for="sql-having" class="form-label" data-translate="sql-having-label"></label>
                    <input type="text" id="sql-having" class="form-control" data-translate-placeholder="sql-having-placeholder">
                </div>
                <div class="col-md-3">
                    <label for="sql-limit" class="form-label" data-translate="sql-limit-label"></label>
                    <input type="number" id="sql-limit" class="form-control" data-translate-placeholder="sql-limit-placeholder" min="0">
                </div>
                <div class="col-md-3">
                    <label for="sql-offset" class="form-label" data-translate="sql-offset-label"></label>
                    <input type="number" id="sql-offset" class="form-control" data-translate-placeholder="sql-offset-placeholder" min="0">
                </div>
            </div>
            <div class="mt-3">
                <label for="sql-import" class="form-label" data-translate="sql-import-label"></label>
                <textarea id="sql-import" class="form-control mb-2" rows="3" data-translate-placeholder="sql-import-placeholder"></textarea>
                <div class="btn-group btn-group-sm mb-2" role="group">
                    <button data-action="sql-import-parse" class="btn btn-secondary" data-translate="sql-import-parse"></button>
                    <button data-action="sql-rand-gen" class="btn btn-success" data-translate="sql-rand-gen"></button>
                </div>
            </div>
            <div class="modal-btn-container"><pre id="sql-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `,
            colClasses: "col-lg-6 col-md-12"
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        // SQL Constructor
        if (!window.sqlConstructorListenerAttached) {
            const initSqlConstructor = (card) => {
                if (card.dataset.sqlConstructorInitialized) return;
                card.dataset.sqlConstructorInitialized = 'true';

                const typeEl = card.querySelector('#sql-type');
                const tableEl = card.querySelector('#sql-table');
                const fieldsEl = card.querySelector('#sql-fields');
                const valuesEl = card.querySelector('#sql-values');
                const whereEl = card.querySelector('#sql-where');
                const groupbyEl = card.querySelector('#sql-groupby');
                const havingEl = card.querySelector('#sql-having');
                const limitEl = card.querySelector('#sql-limit');
                const offsetEl = card.querySelector('#sql-offset');
                const outputEl = card.querySelector('#sql-output');

                const valuesContainer = card.querySelector('#sql-values-container');
                const whereContainer = card.querySelector('#sql-where-container');
                const fieldsContainer = card.querySelector('#sql-fields-container');
                const selectAdvancedContainer = card.querySelector('#sql-select-advanced-container');

                const importEl = card.querySelector('#sql-import');
                const importParseBtn = card.querySelector('[data-action="sql-import-parse"]');
                const randGenBtn = card.querySelector('[data-action="sql-rand-gen"]');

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

                    fieldsContainer.style.display = 'none';
                    valuesContainer.style.display = 'none';
                    whereContainer.style.display = 'none';
                    selectAdvancedContainer.style.display = 'none';

                    switch (type) {
                        case 'select':
                            fieldsContainer.style.display = 'block';
                            whereContainer.style.display = 'block';
                            selectAdvancedContainer.style.display = 'flex';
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
                    match = sql.match(/^insert into\s+`?(\w+)`?\s+\((.*?)\)\s+values\s+\((.*?)\)/i);
                    if (match) {
                        typeEl.value = 'insert'; tableEl.value = match[1]; fieldsEl.value = match[2].replace(/[`']/g, ''); valuesEl.value = match[3]; whereEl.value = ''; groupbyEl.value = ''; havingEl.value = ''; limitEl.value = ''; offsetEl.value = '';
                        return;
                    }
                    match = sql.match(/^update\s+`?(\w+)`?\s+set\s+(.*?)\s+where\s+(.*)/i);
                    if (match) {
                        typeEl.value = 'update'; tableEl.value = match[1]; const setPart = match[2]; const fields = setPart.split(',').map(s => s.split('=')[0].trim().replace(/[`']/g, '')); fieldsEl.value = fields.join(', '); valuesEl.value = ''; whereEl.value = match[3].replace(/;$/, ''); groupbyEl.value = ''; havingEl.value = ''; limitEl.value = ''; offsetEl.value = '';
                        return;
                    }
                    match = sql.match(/^delete from\s+`?(\w+)`?\s+where\s+(.*)/i);
                    if (match) {
                        typeEl.value = 'delete'; tableEl.value = match[1]; fieldsEl.value = ''; valuesEl.value = ''; whereEl.value = match[2].replace(/;$/, ''); groupbyEl.value = ''; havingEl.value = ''; limitEl.value = ''; offsetEl.value = '';
                        return;
                    }
                    match = sql.match(/^select\s+(.*?)\s+from\s+`?(\w+)`?(?:\s+where\s+(.*?))?(?:\s+group by\s+(.*?))?(?:\s+having\s+(.*?))?(?:\s+limit\s+(\d+))?(?:\s+offset\s+(\d+))?/i);
                    if (match) {
                        typeEl.value = 'select'; fieldsEl.value = (match[1] || '').replace(/[`']/g, '').replace(/;$/, ''); tableEl.value = match[2] || ''; whereEl.value = (match[3] || '').replace(/;$/, ''); groupbyEl.value = (match[4] || '').replace(/;$/, ''); havingEl.value = (match[5] || '').replace(/;$/, ''); limitEl.value = (match[6] || '').replace(/;$/, ''); offsetEl.value = (match[7] || '').replace(/;$/, ''); valuesEl.value = '';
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
                    fieldsEl.value = ''; valuesEl.value = ''; whereEl.value = ''; groupbyEl.value = ''; havingEl.value = ''; limitEl.value = ''; offsetEl.value = '';
                    switch (type) {
                        case 'select':
                            fieldsEl.value = [columns[1], columns[2]].join(', '); whereEl.value = `${columns[0]} = ${Math.floor(Math.random() * 100) + 1}`;
                            if(Math.random() > 0.5) { limitEl.value = 10; offsetEl.value = Math.floor(Math.random() * 5) * 10; }
                            if(Math.random() > 0.7) { groupbyEl.value = columns[1]; havingEl.value = `COUNT(${columns[0]}) > 1`; }
                            break;
                        case 'insert':
                            fieldsEl.value = [columns[1], columns[2]].join(', '); valuesEl.value = ["'some string'", "'another string'"].join(', ');
                            break;
                        case 'update':
                            fieldsEl.value = columns[1]; whereEl.value = `${columns[0]} = ${Math.floor(Math.random() * 100) + 1}`;
                            break;
                        case 'delete':
                            whereEl.value = `${columns[0]} = ${Math.floor(Math.random() * 100) + 1}`;
                            break;
                    }
                };

                if (importParseBtn) {
                    importParseBtn.addEventListener('click', () => {
                        const input = importEl.value.trim(); if (!input) return;
                        try {
                            const json = JSON.parse(input);
                            if (typeof json !== 'object' || json === null || Array.isArray(json)) { throw new Error("JSON is not an object."); }
                            typeEl.value = (json.type || 'select').toLowerCase(); tableEl.value = json.table || ''; fieldsEl.value = Array.isArray(json.fields) ? json.fields.join(', ') : (json.fields || ''); valuesEl.value = Array.isArray(json.values) ? json.values.map(v => typeof v === 'string' ? `'${v}'` : v).join(', ') : (json.values || ''); whereEl.value = json.where || ''; groupbyEl.value = json.groupby || ''; havingEl.value = json.having || ''; limitEl.value = json.limit || ''; offsetEl.value = json.offset || '';
                            updateSQL(); return;
                        } catch (e) { /* Not JSON, try SQL */ }
                        parseAndFillSql(input); updateSQL();
                    });
                }
                if (randGenBtn) {
                    randGenBtn.addEventListener('click', () => { generateRandomSql(); updateSQL(); });
                }
                [typeEl, tableEl, fieldsEl, valuesEl, whereEl, groupbyEl, havingEl, limitEl, offsetEl].forEach(el => {
                    el.addEventListener('input', updateSQL);
                });
                updateSQL();
            };

            document.querySelectorAll('#sql-constructor-card').forEach(initSqlConstructor);

            const favoritesPane = document.getElementById('favorites-tab-pane');
            if (favoritesPane) {
                const observer = new MutationObserver((mutationsList) => {
                    for (const mutation of mutationsList) {
                        if (mutation.type === 'childList') {
                            mutation.addedNodes.forEach(node => {
                                if (node.nodeType === 1) {
                                    if (node.matches('#sql-constructor-card')) { initSqlConstructor(node); }
                                    else if (node.querySelector) { node.querySelectorAll('#sql-constructor-card').forEach(initSqlConstructor); }
                                }
                            });
                        }
                    }
                });
                observer.observe(favoritesPane, { childList: true, subtree: true });
            }
            window.sqlConstructorListenerAttached = true;
        }
    },
}

export {moduleSqlTabPanel}
