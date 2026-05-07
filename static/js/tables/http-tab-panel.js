const moduleHttpTabPanel = {
    registryFn: function (toolRegistry) {
        // 8. HTTP
        toolRegistry['http-tab-pane'].push({
            id: 'url-card', title: 'URL Encode/Decode',
            keywords: ['url', 'encode', 'decode', 'кодировать', 'декодировать', 'ссылка'],
            content: `
            <input type="text" id="url-input" class="form-control mb-2" data-translate-placeholder="url-input-placeholder">
            <div class="mb-2">
                <button data-action="url-encode" class="btn btn-primary btn-sm" data-translate="url-encode"></button>
                <button data-action="url-decode" class="btn btn-secondary btn-sm" data-translate="url-decode"></button>
            </div>
            <div class="modal-btn-container"><pre id="url-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['http-tab-pane'].push({
            id: 'url-to-json-card', title: 'URL GET параметры в JSON',
            keywords: ['url', 'get', 'parameters', 'json', 'query', 'string', 'конвертировать', 'преобразовать'],
            content: `
            <label for="url-to-json-input" class="form-label" data-translate="url-to-json-input-label"></label>
            <input type="text" id="url-to-json-input" class="form-control mb-2" data-translate-placeholder="url-to-json-input-placeholder">
            <div class="mb-2">
                <button data-action="url-to-json-convert" class="btn btn-primary btn-sm" data-translate="url-to-json-convert"></button>
            </div>
            <div class="modal-btn-container"><pre id="url-to-json-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['http-tab-pane'].push({
            id: 'slugify-card', title: 'Генератор "slug" URL',
            keywords: ['slug', 'url', 'seo', 'ЧПУ', 'слаг'],
            content: `
            <input type="text" id="slugify-input" class="form-control mb-2" data-translate-placeholder="slugify-input-placeholder">
            <div class="mb-2">
                <button data-action="slugify" class="btn btn-primary btn-sm" data-translate="slugify"></button>
            </div>
            <div class="modal-btn-container"><pre id="slugify-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['http-tab-pane'].push({
            id: 'html-card', title: 'HTML Entities',
            keywords: ['html', 'entities', 'кодировать', 'декодировать', 'сущности'],
            content: `
            <textarea id="html-input" class="form-control mb-2" data-translate-placeholder="html-input-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="html-encode" class="btn btn-primary btn-sm" data-translate="html-encode"></button>
                <button data-action="html-decode" class="btn btn-secondary btn-sm" data-translate="html-decode"></button>
            </div>
            <div class="modal-btn-container"><pre id="html-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['http-tab-pane'].push({
            id: 'websocket-client-card', title: 'WebSocket Клиент',
            keywords: ['websocket', 'ws', 'wss', 'client', 'клиент', 'вебсокет'],
            content: `
            <div class="input-group mb-2">
                <input type="text" id="ws-url" class="form-control" data-translate-placeholder="ws-url-placeholder">
                <button class="btn btn-primary" id="ws-connect-btn" data-translate="ws-connect-btn"></button>
                <button class="btn btn-danger" id="ws-disconnect-btn" disabled data-translate="ws-disconnect-btn"></button>
            </div>
            <div id="ws-status" class="form-text mb-2" data-translate="websocket-client-form-text"></div>
            <div class="row g-2">
                <div class="col-md-6">
                    <label for="ws-messages" class="form-label" data-translate="ws-messages-label"></label>
                    <pre id="ws-messages" class="form-control bg-light" style="height: 200px; overflow-y: scroll;"></pre>
                </div>
                <div class="col-md-6">
                    <label for="ws-message-input" class="form-label" data-translate="ws-message-input-label"></label>
                    <textarea id="ws-message-input" class="form-control mb-2" rows="5" data-translate-placeholder="ws-message-input-placeholder" disabled></textarea>
                    <button id="ws-send-btn" class="btn btn-secondary w-100" disabled data-translate="ws-send-btn"></button>
                </div>
            </div>
        `,
            colClasses: "col-lg-8 col-md-12"
        });
        toolRegistry['http-tab-pane'].push({
            id: 'ip-subnet-card', title: 'IP-калькулятор',
            keywords: ['ip', 'subnet', 'network', 'cidr', 'сеть', 'подсеть', 'айпи'],
            content: `
            <textarea id="ip-subnet-input" class="form-control mb-2" data-translate-placeholder="ip-subnet-input-placeholder" rows="3"></textarea>
            <div class="mb-2">
                <button data-action="ip-subnet-calculate" class="btn btn-primary btn-sm" data-translate="ip-subnet-calculate"></button>
            </div>
            <div class="modal-btn-container"><pre id="ip-subnet-output" class="form-control bg-light flex-grow-1"></pre></div>
            `,
            colClasses: "col-lg-4 col-md-6"
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        // WebSocket Client
        if (!window.wsClientListenerAttached) {
            const initWebSocketClient = (card) => {
                if (card.dataset.wsClientInitialized) return;
                card.dataset.wsClientInitialized = 'true';

                let socket = null;
                const urlInput = card.querySelector('#ws-url');
                const connectBtn = card.querySelector('#ws-connect-btn');
                const disconnectBtn = card.querySelector('#ws-disconnect-btn');
                const statusEl = card.querySelector('#ws-status');
                const messagesEl = card.querySelector('#ws-messages');
                const messageInput = card.querySelector('#ws-message-input');
                const sendBtn = card.querySelector('#ws-send-btn');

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
            };

            // Initialize for existing cards on page load
            document.querySelectorAll('#websocket-client-card').forEach(initWebSocketClient);

            // Use MutationObserver to initialize for newly added favorite cards
            const favoritesPane = document.getElementById('favorites-tab-pane');
            if (favoritesPane) {
                const observer = new MutationObserver((mutationsList) => {
                    for (const mutation of mutationsList) {
                        if (mutation.type === 'childList') {
                            mutation.addedNodes.forEach(node => {
                                if (node.nodeType === 1) {
                                    if (node.matches('#websocket-client-card')) {
                                        initWebSocketClient(node);
                                    } else if (node.querySelector) {
                                        node.querySelectorAll('#websocket-client-card').forEach(initWebSocketClient);
                                    }
                                }
                            });
                        }
                    }
                });
                observer.observe(favoritesPane, { childList: true, subtree: true });
            }

            window.wsClientListenerAttached = true;
        }

        apiBasedActions.registryFn('url-encode', async function (card, target) {
            return await helpers.apiCall('/api/url/encode', {input: card.querySelector('#url-input').value});
        });

        apiBasedActions.registryFn('url-decode', async function (card, target) {
            return await helpers.apiCall('/api/url/decode', {input: card.querySelector('#url-input').value});
        });

        clientSideActions.registryFn('url-to-json-convert', function (card, target) {
            const urlInput = card.querySelector('#url-to-json-input');
            const outputEl = card.querySelector('#url-to-json-output');
            const urlString = urlInput.value;

            try {
                const url = new URL(urlString);
                const params = {};
                url.searchParams.forEach((value, key) => {
                    params[key] = value;
                });
                outputEl.textContent = JSON.stringify(params, null, 2);
            } catch (e) {
                outputEl.textContent = 'Error: Invalid URL. ' + e.message;
                outputEl.style.color = 'red';
            } finally {
                 outputEl.style.color = ''; // Reset color
            }
        });

        apiBasedActions.registryFn('html-encode', async function (card, target) {
            return await helpers.apiCall('/api/html/encode', {input: card.querySelector('#html-input').value});
        });

        apiBasedActions.registryFn('html-decode', async function (card, target) {
            return await helpers.apiCall('/api/html/decode', {input: card.querySelector('#html-input').value});
        });

        apiBasedActions.registryFn('slugify', async function (card, target) {
            return await helpers.apiCall('/api/slugify', {input: card.querySelector('#slugify-input').value});
        });

        apiBasedActions.registryFn('ip-subnet-calculate', async function (card, target) {
            return await helpers.apiCall('/api/ip/calculate', {input: card.querySelector('#ip-subnet-input').value});
        });
    },
}

export {moduleHttpTabPanel}
