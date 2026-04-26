const moduleBtcTabPanel = {
    registryFn: function (toolRegistry) {
        toolRegistry['btc-tab-pane'].push({
            id: 'btc-wallet-generator-card', title: 'Генератор Bitcoin Кошелька',
            keywords: ['btc', 'bitcoin', 'wallet', 'generator', 'address', 'биткоин', 'кошелек', 'адрес'],
            content: `
            <div class="form-text mb-2" data-translate="btc-wallet-generator-form-text"></div>
            <div class="row g-2 mb-2">
                <div class="col-md-7">
                    <label for="btc-addr-type" class="form-label" data-translate="btc-addr-type"></label>
                    <select id="btc-addr-type" class="form-select form-select-sm">
                        <option value="bech32" selected>Native SegWit (Bech32, bc1...)</option>
                        <option value="segwit">SegWit (P2SH, 3...)</option>
                        <option value="legacy">Legacy (P2PKH, 1...)</option>
                    </select>
                </div>
                <div class="col-md-5 d-flex align-items-end">
                    <button data-action="btc-wallet-generate" class="btn btn-primary btn-sm w-100" data-translate="btc-wallet-generate"></button>
                </div>
            </div>
            <div class="mt-3">
                <label class="form-label" data-translate="address-label"></label>
                <div class="modal-btn-container"><pre id="btc-address-gen-output" class="form-control bg-light"></pre></div>
                <label class="form-label mt-2" data-translate="public-key-label"></label>
                <div class="modal-btn-container"><pre id="btc-pubkey-gen-output" class="form-control bg-light"></pre></div>
                <label class="form-label mt-2" data-translate="private-key-label"></label>
                <div class="modal-btn-container"><pre id="btc-privkey-gen-output" class="form-control bg-light"></pre></div>
            </div>
        `
        });

        toolRegistry['btc-tab-pane'].push({
            id: 'btc-address-validator-card', title: 'Валидатор Адресов Bitcoin',
            keywords: ['btc', 'bitcoin', 'address', 'validator', 'биткоин', 'адрес', 'валидатор'],
            content: `
            <input type="text" id="btc-address-input" class="form-control mb-2" data-translate-placeholder="btc-address-input-placeholder">
            <button data-action="btc-address-validate" class="btn btn-primary btn-sm" data-translate="btc-address-validate"></button>
            <div id="btc-address-output" class="form-text fw-bold"></div>
        `
        });

        toolRegistry['btc-tab-pane'].push({
            id: 'btc-fee-estimator-card', title: 'Оценка Комиссий (Bitcoin)',
            keywords: ['btc', 'bitcoin', 'fee', 'estimator', 'комиссия', 'оценка'],
            content: `
            <div class="form-text mb-2" data-translate="btc-fee-estimator-form-text"></div>
            <div class="mb-2">
                <button data-action="btc-fee-estimator" class="btn btn-primary btn-sm" data-translate="btc-fee-estimator"></button>
            </div>
            <div class="modal-btn-container"><pre id="btc-fee-output" class="form-control bg-light flex-grow-1" style="min-height: 100px;"></pre></div>
        `
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        apiBasedActions.registryFn('btc-address-validate', async function (card, target) {
            const btcAddrInput = card.querySelector('#btc-address-input');
            const btcAddrOutput = card.querySelector('#btc-address-output');
            let res = await helpers.apiCall('/api/btc/address/validate', {input: btcAddrInput.value});
            if (res.error) {
                btcAddrOutput.textContent = res.error;
                btcAddrOutput.className = 'form-text fw-bold text-danger';
            } else {
                btcAddrOutput.textContent = res.output;
                btcAddrOutput.className = 'form-text fw-bold text-success';
            }
        });

        apiBasedActions.registryFn('btc-wallet-generate', async function (card, target) {
            const addrType = card.querySelector('#btc-addr-type').value;
            const addrOut = card.querySelector('#btc-address-gen-output');
            const pubKeyOut = card.querySelector('#btc-pubkey-gen-output');
            const privKeyOut = card.querySelector('#btc-privkey-gen-output');

            addrOut.textContent = 'Генерация...';
            pubKeyOut.textContent = '';
            privKeyOut.textContent = '';

            let res = await helpers.apiCall('/api/btc/wallet/generate', { type: addrType });

            if (res.error) {
                addrOut.textContent = res.error;
            } else {
                addrOut.textContent = res.address;
                pubKeyOut.textContent = res.public_key_hex;
                privKeyOut.textContent = res.private_key_wif;
            }
        });

        apiBasedActions.registryFn('btc-fee-estimator', async function (card, target) {
            const btcFeeOutput = card.querySelector('#btc-fee-output');
            btcFeeOutput.textContent = 'делаем запрос...';
            let res = await helpers.apiCall('/api/btc/fee-estimator', null, 'GET');
            if (res.error) {
                btcFeeOutput.textContent = res.error;
            } else {
                btcFeeOutput.textContent = res.output;
            }
        });
    },
}

export {moduleBtcTabPanel}
