const moduleDiffTabPanel = {
    registryFn: function (toolRegistry) {
        // 5. Сравнение текста
        toolRegistry['diff-tab-pane'] = [{
            id: 'diff-card', title: 'Сравнение текста',
            keywords: ['diff', 'compare', 'text', 'сравнение', 'текст'],
            content: `
        <div class="card">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <h5 class="card-title mb-2" data-translate="diff-card"></h5>
                    <button class="btn btn-sm btn-outline-secondary favorite-toggle-btn" data-tool-id="diff-card">
                        <span class="favorite-star">☆</span>
                    </button>
                </div>
                <div id="diff-card-content">
                    <div class="form-text mb-2" data-translate="diff-form-text"></div>
                    <div class="row g-2 mb-2">
                        <div class="col-md-6">
                            <textarea id="diff-a" class="form-control" rows="12" data-translate-placeholder="diff-a-placeholder"></textarea>
                        </div>
                        <div class="col-md-6">
                            <textarea id="diff-b" class="form-control" rows="12" data-translate-placeholder="diff-b-placeholder"></textarea>
                        </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <button data-action="diff-run" class="btn btn-primary btn-sm" data-translate="diff-run"></button>
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="diff-case-insensitive">
                            <label class="form-check-label" for="diff-case-insensitive" data-translate="diff-case-insensitive"></label>
                        </div>
                    </div>
                    <div class="form-text text-muted" data-translate="diff-output-label"></div>
                    <div class="modal-btn-container"><pre id="diff-output" class="form-control bg-light" style="white-space: pre-wrap; min-height: 200px;"></pre></div>
                    <div id="diff-stats" class="mt-2 form-text"></div>
                </div>
            </div>
        </div>
    `
        }];
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        clientSideActions.registryFn('diff-run', function (card, target) {
            if (typeof JsDiff === 'undefined') {
                alert('Diff.js library not found.'); return;
            }
            const inputA = card.querySelector('#diff-a');
            const inputB = card.querySelector('#diff-b');
            const outputEl = card.querySelector('#diff-output');
            const statsEl = card.querySelector('#diff-stats');
            const isCaseInsensitive = card.querySelector('#diff-case-insensitive').checked;

            const originalA = inputA.value;
            const originalB = inputB.value;

            const textA = isCaseInsensitive ? originalA.toLowerCase() : originalA;
            const textB = isCaseInsensitive ? originalB.toLowerCase() : originalB;

            const diff = JsDiff.diffChars(textA, textB);
            const fragment = document.createDocumentFragment();
            let addedChars = 0;
            let removedChars = 0;
            let ptrA = 0;
            let ptrB = 0;

            diff.forEach((part) => {
                const span = document.createElement('span');
                const len = part.value.length;
                let originalText;

                if (part.added) {
                    addedChars += len;
                    originalText = originalB.substring(ptrB, ptrB + len);
                    ptrB += len;
                    span.style.color = 'green';
                    span.style.fontWeight = 'bold';
                    span.style.backgroundColor = '#e6ffed';
                } else if (part.removed) {
                    removedChars += len;
                    originalText = originalA.substring(ptrA, ptrA + len);
                    ptrA += len;
                    span.style.color = 'red';
                    span.style.textDecoration = 'line-through';
                    span.style.backgroundColor = '#ffeef0';
                } else {
                    originalText = originalA.substring(ptrA, ptrA + len);
                    ptrA += len;
                    ptrB += len;
                    span.style.color = 'grey';
                }
                span.appendChild(document.createTextNode(originalText));
                fragment.appendChild(span);
            });
            outputEl.innerHTML = '';
            outputEl.appendChild(fragment);

            statsEl.textContent = `Статистика: Добавлено ${addedChars} симв., Удалено ${removedChars} симв.`;
        })
    },
}

export {moduleDiffTabPanel}
