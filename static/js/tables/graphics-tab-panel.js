const moduleGraphicsTabPanel = {
    registryFn: function (toolRegistry) {
        // 9. Графика
        toolRegistry['graphics-tab-pane'].push({
            id: 'color-converter-card', title: 'Конвертер Цветов',
            keywords: ['color', 'converter', 'rgb', 'hex', 'hsl', 'цвет', 'конвертер'],
            content: `
            <div class="row">
                <div class="col-md-8">
                    <input type="text" id="color-input" class="form-control mb-2" data-translate-placeholder="color-input-placeholder">
                    <div class="mb-2">
                        <button data-action="color-convert" class="btn btn-primary btn-sm" data-translate="color-convert"></button>
                    </div>
                    <div class="modal-btn-container"><pre id="color-output" class="form-control bg-light flex-grow-1"></pre></div>
                </div>
                <div class="col-md-4">
                    <div id="color-picker-container"></div>
                </div>
            </div>
        `
        });
        toolRegistry['graphics-tab-pane'].push({
            id: 'image-to-base64-card', title: 'Изображение в Base64',
            keywords: ['image', 'base64', 'picture', 'photo', 'dataurl', 'картинка', 'изображение'],
            content: `
            <div class="form-text mb-2" data-translate="image-to-base64-form-text"></div>
            <div class="input-group mb-2">
                <input type="file" id="img-to-base64-input" class="form-control" accept="image/*">
            </div>
            <div id="img-to-base64-preview" class="mb-2" style="max-height: 200px; overflow: hidden;"></div>
            <div class="modal-btn-container"><pre id="image-to-base64-output" class="form-control bg-light flex-grow-1" style="word-break: break-all;"></pre></div>
        `
        });
        toolRegistry['graphics-tab-pane'].push({
            id: 'svg-tools-card', title: 'Инструменты для SVG',
            keywords: ['svg', 'minify', 'optimize', 'data-uri', 'vector', 'свг', 'оптимизация', 'вектор'],
            content: `
            <textarea id="svg-input" class="form-control mb-2" data-translate-placeholder="svg-input-placeholder" rows="7"></textarea>
            <div class="mb-2">
                <button data-action="svg-minify" class="btn btn-primary btn-sm" data-translate="svg-minify"></button>
                <button data-action="svg-to-data-uri" class="btn btn-secondary btn-sm" data-translate="svg-to-data-uri"></button>
            </div>
            <div class="modal-btn-container"><pre id="svg-output" class="form-control bg-light flex-grow-1"></pre></div>
        `
        });
        toolRegistry['graphics-tab-pane'].push({
            id: 'qr-code-generator-card', title: 'Генератор QR-кодов',
            keywords: ['qr', 'code', 'generator', 'куар', 'код', 'генератор'],
            content: `
            <textarea id="qr-input" class="form-control mb-2" data-translate-placeholder="qr-input-placeholder" rows="3"></textarea>
            <div class="text-center">
                 <button data-action="qr-generate" class="btn btn-primary btn-sm mb-2" data-translate="qr-generate"></button>
                 <div id="qr-output" class="d-flex justify-content-center align-items-center bg-light" style="min-height: 220px;">
                    <span class="text-muted" data-translate="qr-output-placeholder"></span>
                 </div>
            </div>
        `
        });
    },
    eventsRegistrationFn: function (helpers, clientSideActions, apiBasedActions) {
        clientSideActions.registryFn('svg-to-data-uri', function (card, target) {
            const input = card.querySelector('#svg-input').value;
            const outputEl = card.querySelector('#svg-output');
            if (!input.trim()) {
                outputEl.textContent = 'SVG код не может быть пустым.';
                return;
            }
            const encoded = encodeURIComponent(input
                .replace(/[\r\n%#()<>?[\\\]^`{|}]/g, '')
                .replace(/"/g, "'")
                .replace(/\s+/g, ' ')
            );
            outputEl.textContent = `data:image/svg+xml,${encoded}`;
        });

        apiBasedActions.registryFn('qr-generate', async function (card, target) {
            const input = card.querySelector('#qr-input').value;
            const outputEl = card.querySelector('#qr-output');
            if (!input.trim()) {
                outputEl.innerHTML = '<span class="text-muted">Введите данные для генерации.</span>';
                return;
            }

            outputEl.innerHTML = '<span class="text-muted">Генерация...</span>';

            const res = await helpers.apiCall('/api/qr/generate', { input: input });

            if (res.error) {
                outputEl.innerHTML = `<span class="text-danger">${res.error}</span>`;
            } else {
                const img = new Image();
                img.src = res.output; // The data URI from the backend
                img.alt = `QR Code for ${input}`;
                img.style.width = '200px';
                img.style.height = '200px';

                outputEl.innerHTML = '';
                outputEl.appendChild(img);
            }
        });

        apiBasedActions.registryFn('color-convert', async function (card, target) {
            return helpers.apiCall('/api/color/convert', {input: card.querySelector('#color-input').value});
        });

        apiBasedActions.registryFn('svg-minify', async function (card, target) {
            return helpers.apiCall('/api/svg/minify', { input: card.querySelector('#svg-input').value });
        });

        // Image to Base64 Converter
        if (!window.imgToBase64ListenerAttached) {
            document.body.addEventListener('change', e => {
                if (e.target.id !== 'img-to-base64-input') return;

                const card = e.target.closest('#image-to-base64-card');
                if (!card) return;

                const outputEl = card.querySelector('#image-to-base64-output');
                const previewEl = card.querySelector('#img-to-base64-preview');
                const file = e.target.files[0];

                if (!file) {
                    outputEl.textContent = '';
                    previewEl.innerHTML = '';
                    return;
                }

                const reader = new FileReader();

                reader.onload = (e) => {
                    const base64String = e.target.result;
                    outputEl.textContent = base64String;

                    const img = document.createElement('img');
                    img.src = base64String;
                    img.style.maxWidth = '100%';
                    img.style.maxHeight = '200px';

                    previewEl.innerHTML = '';
                    previewEl.appendChild(img);
                };

                reader.onerror = (e) => {
                    outputEl.textContent = `Ошибка чтения файла: ${e.target.error.name}`;
                    previewEl.innerHTML = '';
                };

                reader.readAsDataURL(file);
            });

            window.imgToBase64ListenerAttached = true;
        }

        // Color Picker
        if (!window.colorPickerListenerAttached) {
            const initColorPickerForCard = (card) => {
                if (card.dataset.colorPickerInitialized || typeof iro === 'undefined') return;

                const colorPickerContainer = card.querySelector('#color-picker-container');
                const colorInput = card.querySelector('#color-input');
                const convertButton = card.querySelector('[data-action="color-convert"]');

                if (colorPickerContainer && colorInput && convertButton) {
                    card.dataset.colorPickerInitialized = 'true';
                    const colorPicker = new iro.ColorPicker(colorPickerContainer, {
                        width: 150,
                        color: colorInput.value || "#ffffff",
                        borderWidth: 1,
                        borderColor: "#fff",
                    });

                    colorPicker.on('color:change', function(color) {
                        colorInput.value = color.hexString;
                        convertButton.click(); // This will trigger the apiBasedAction
                    });

                    card.colorPickerInstance = colorPicker;
                }
            };

            // Initialize for existing cards on page load
            document.querySelectorAll('#color-converter-card').forEach(initColorPickerForCard);

            // Delegated listener for text input changes to sync the color wheel
            document.body.addEventListener('input', (e) => {
                if (e.target.id !== 'color-input') return;
                const card = e.target.closest('#color-converter-card');
                if (!card) return;

                // Ensure picker is initialized before trying to use it
                initColorPickerForCard(card);

                if (card.colorPickerInstance) {
                    try {
                        card.colorPickerInstance.color.set(e.target.value);
                    } catch (e) {
                        // ignore invalid color format during typing
                    }
                }
            });

            // Use MutationObserver to initialize color pickers on newly added favorite cards
            const favoritesPane = document.getElementById('favorites-tab-pane');
            if (favoritesPane) {
                const observer = new MutationObserver((mutationsList) => {
                    for (const mutation of mutationsList) {
                        if (mutation.type === 'childList') {
                            mutation.addedNodes.forEach(node => {
                                if (node.nodeType === 1) { // Element node
                                    if (node.matches('#color-converter-card')) {
                                        initColorPickerForCard(node);
                                    } else if (node.querySelector) {
                                        node.querySelectorAll('#color-converter-card').forEach(initColorPickerForCard);
                                    }
                                }
                            });
                        }
                    }
                });
                observer.observe(favoritesPane, { childList: true, subtree: true });
            }

            window.colorPickerListenerAttached = true;
        }
    },
}

export {moduleGraphicsTabPanel}
