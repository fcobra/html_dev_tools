const moduleEthTabPanel = {
    registryFn: function (toolRegistry) {
        // 10. Blockchain
        toolRegistry['eth-tab-pane'].push({
            id: 'keccak-card', title: 'Keccak-256 Хеш',
            keywords: ['keccak256', 'hash', 'eth', 'ethereum', 'хеш'],
            content: `
            <input type="text" id="keccak-input" class="form-control mb-2" data-translate-placeholder="keccak-input-placeholder">
            <div class="mb-2">
                <button data-action="keccak256" class="btn btn-primary btn-sm" data-translate="keccak256"></button>
            </div>
            <div class="modal-btn-container"><pre id="keccak-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });

        toolRegistry['eth-tab-pane'].push({
            id: 'mnemonic-card', title: 'Генератор Mnemonic-фраз (BIP39)',
            keywords: ['mnemonic', 'bip39', 'seed', 'phrase', 'eth', 'btc', 'wallet', 'кошелек', 'фраза'],
            content: `
            <div class="form-text mb-2" data-translate="mnemonic-form-text"></div>
            <div class="row g-2 mb-2">
                <div class="col-md-6">
                    <label for="mnemonic-length" class="form-label" data-translate="mnemonic-length"></label>
                    <select id="mnemonic-length" class="form-select">
                        <option value="128" selected>12 слов</option>
                        <option value="160">15 слов</option>
                        <option value="192">18 слов</option>
                        <option value="224">21 слов</option>
                        <option value="256">24 слова</option>
                    </select>
                </div>
                <div class="col-md-6 d-flex align-items-end">
                    <button data-action="mnemonic-generate" class="btn btn-primary btn-sm w-100" data-translate="mnemonic-generate"></button>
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
                <div class="form-text mb-2" data-translate="hd-path-builder-form-text"></div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">m /</span></div>
                    <!-- Purpose -->
                    <div class="col-3">
                        <input type="number" id="path-purpose" class="form-control form-control-sm" value="44" data-translate-title="path-purpose">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-purpose-hardened" checked data-translate-title="path-purpose-hardened">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted" data-translate="path-purpose-text"></small></div>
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
                            <option value="other" data-translate="other"></option>
                        </select>
                        <input type="number" id="path-coin-type-other" class="form-control form-control-sm mt-1" style="display: none;" data-translate-placeholder="path-coin-type-other-placeholder">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-coin-type-hardened" checked data-translate-title="path-purpose-hardened">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted" data-translate="coin-type"></small></div>
                </div>
                <div class="row g-2 align-items-center mb-2">
                    <div class="col-1"><span class="fw-bold">/</span></div>
                    <!-- Account -->
                    <div class="col-3">
                        <input type="number" id="path-account" class="form-control form-control-sm" value="0" min="0">
                    </div>
                    <div class="col-1">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="path-account-hardened" checked data-translate-title="path-purpose-hardened">
                        </div>
                    </div>
                    <div class="col-7"><small class="text-muted" data-translate="account"></small></div>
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
                     <div class="col-7"><small class="text-muted" data-translate="change"></small></div>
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
                    <div class="col-7"><small class="text-muted" data-translate="address-index"></small></div>
                </div>
                 <div class="mt-3">
                    <label for="hd-path-output" class="form-label fw-bold" data-translate="hd-path-output-label"></label>
                    <input type="text" id="hd-path-output" class="form-control bg-light" readonly>
                </div>
            </form>
        `
        });

        toolRegistry['eth-tab-pane'].push({
            id: 'hd-wallet-card', title: 'HD Wallet Генератор Адресов',
            keywords: ['hd', 'wallet', 'address', 'generator', 'eth', 'btc', 'адрес', 'кошелек', 'генератор'],
            content: `
            <div class="form-text mb-2" data-translate="hd-wallet-form-text"></div>
            <textarea id="hd-mnemonic" class="form-control mb-2" data-translate-placeholder="hd-mnemonic-placeholder" rows="3"></textarea>
            <input type="text" id="hd-password" class="form-control mb-2" data-translate-placeholder="hd-password-placeholder">
            <input type="text" id="hd-path" class="form-control mb-2" value="m/44'/60'/0'/0/0">
            <div class="mb-2">
                <button data-action="hd-wallet-generate" class="btn btn-primary btn-sm" data-translate="hd-wallet-generate"></button>
            </div>
            <div class="modal-btn-container"><pre id="hd-wallet-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
        });

        toolRegistry['eth-tab-pane'].push({
            id: 'eth-address-validator-card', title: 'Валидатор Адресов Ethereum',
            keywords: ['eth', 'ethereum', 'address', 'validator', 'адрес', 'валидатор', 'проверка'],
            content: `
            <input type="text" id="eth-address-input" class="form-control mb-2" data-translate-placeholder="eth-address-input-placeholder">
            <button data-action="eth-address-validate" class="btn btn-primary btn-sm" data-translate="eth-address-validate"></button>
            <div id="eth-address-output" class="form-text fw-bold"></div>
        `
        });

        toolRegistry['eth-tab-pane'].push({
            id: 'gas-price-card', title: 'Оценка Цены Газа (Ethereum)',
            keywords: ['eth', 'ethereum', 'gas', 'price', 'fee', 'газ', 'цена', 'комиссия'],
            content: `
            <div class="form-text mb-2" data-translate="gas-price-form-text"></div>
            <div class="mb-2">
                <button data-action="eth-gas-price" class="btn btn-primary btn-sm" data-translate="eth-gas-price"></button>
            </div>
            <div class="modal-btn-container"><pre id="gas-price-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        apiBasedActions.registryFn('keccak256', async function (card, target) {
            return helpers.apiCall('/api/keccak256', {input: card.querySelector('#keccak-input').value});
        });

        apiBasedActions.registryFn('mnemonic-generate', async function (card, target) {
            return helpers.apiCall(`/api/mnemonic/generate?length=${card.querySelector('#mnemonic-length').value}`, null, 'GET');
        });

        apiBasedActions.registryFn('hd-wallet-generate', async function (card, target) {
            return helpers.apiCall('/api/hd-wallet/generate', {
                mnemonic: card.querySelector('#hd-mnemonic').value,
                password: card.querySelector('#hd-password').value,
                path: card.querySelector('#hd-path').value
            });
        });

        apiBasedActions.registryFn('eth-address-validate', async function (card, target) {
            const ethAddrInput = card.querySelector('#eth-address-input');
            const ethAddrOutput = card.querySelector('#eth-address-output');
            let res = await helpers.apiCall('/api/eth/address/validate', {input: ethAddrInput.value});
            if (res.error) {
                ethAddrOutput.textContent = res.error;
                ethAddrOutput.className = 'form-text fw-bold text-danger';
            } else {
                ethAddrOutput.textContent = res.output;
                ethAddrOutput.className = 'form-text fw-bold text-success';
            }
        });

        apiBasedActions.registryFn('eth-gas-price', async function (card, target) {
            const gasPriceOutput = card.querySelector('#gas-price-output');
            gasPriceOutput.textContent = 'делаем запрос...';
            let res = await helpers.apiCall('/api/eth/gas-price', null, 'GET');
            if (res.error) {
                gasPriceOutput.textContent = res.error;
            } else {
                gasPriceOutput.textContent = res.output;
            }
        });

        // HD Path Builder
        // The event listener is delegated to the body to ensure it works even when the tool is cloned into favorites.
        if (!window.hdPathBuilderListenerAttached) {
            const updateHdPathForForm = (form) => {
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

                // Note: The original code synced this with the 'HD Wallet' card. This creates coupling
                // that is problematic for the favorites feature. This logic is intentionally omitted
                // to prevent bugs, but it means the two cards are no longer synced.
                // A possible solution to explore is using a custom event that the wallet card can listen for.
            };

            document.body.addEventListener('input', (e) => {
                const form = e.target.closest('#hd-path-builder-form');
                if (form) {
                    updateHdPathForForm(form);
                }
            });

            // Initialize any existing cards on page load
            document.querySelectorAll('#hd-path-builder-form').forEach(form => {
                updateHdPathForForm(form);
            });

            window.hdPathBuilderListenerAttached = true;
        }

    },
}

export {moduleEthTabPanel}
