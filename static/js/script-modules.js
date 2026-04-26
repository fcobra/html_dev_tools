import {moduleTextTabPanel} from './tables/text-tab-panel.js'
import {moduleGeneratorsTabPanel} from './tables/generators-tab-panel.js'
import {moduleConvertersTabPanel} from './tables/converters-tab-panel.js'
import {moduleTestersTabPanel} from './tables/testers-tab-panel.js'
import {moduleDiffTabPanel} from './tables/diff-tab-panel.js'
import {moduleSqlTabPanel} from './tables/sql-tab-panel.js'
import {moduleJsonTabPanel} from './tables/json-tab-panel.js'
import {moduleHttpTabPanel} from './tables/http-tab-panel.js'
import {moduleGraphicsTabPanel} from './tables/graphics-tab-panel.js'
import {moduleEthTabPanel} from './tables/eth-tab-panel.js'
import {moduleBtcTabPanel} from './tables/btc-tab-panel.js'
import {moduleTextParserPanel} from './tables/text-parser-tab-panel.js'

(function () {
    if (history.scrollRestoration) {
        history.scrollRestoration = 'manual';
    }
    const toolRegistry = {
            'text-tab-pane': [],
            'generators-tab-pane': [],
            'converters-tab-pane': [],
            'testers-tab-pane': [],
            'diff-tab-pane': '',
            'sql-tab-pane': [],
            'json-tab-pane': [],
            'http-tab-pane': [],
            'graphics-tab-pane': [],
            'eth-tab-pane': [],
            'btc-tab-pane': [],
        },
        clientSideActions = {
            fnList: {},
            registryFn: function (alias, fn) {
                if (alias in this.fnList) {
                    console.error("Function alias " + alias + " exists in fnList in clientSideActions object")
                    return;
                }
                this.fnList[alias] = fn;
            },
        },
        apiBasedActions = {
            fnList: {},
            registryFn: function (alias, fn) {
                if (alias in this.fnList) {
                    console.error("Function alias " + alias + " exists in fnList in clientSideActions object")
                    return;
                }
                this.fnList[alias] = fn;
            },
        },
        helpers = {
            createToolHTML: function (cardId, title, content, colClasses = "col-xl-4 col-lg-6 col-md-12") {
                return `
            <div class="${colClasses} mb-4" data-tool-id="${cardId}">
                <div class="card h-100">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start">
                            <h5 class="card-title mb-2"><span data-translate="${cardId}"></span></h5>
                            <button class="btn btn-sm btn-outline-secondary favorite-toggle-btn" data-tool-id="${cardId}">
                                <span class="favorite-star">☆</span>
                            </button>
                        </div>
                        <div id="${cardId}" class="d-flex flex-column flex-grow-1">
                            ${content}
                        </div>
                    </div>
                </div>
            </div>
        `;
            },
            hslToHex: function (h, s, l) {
                l /= 100;
                const a = s * Math.min(l, 1 - l) / 100;
                const f = n => {
                    const k = (n + h / 30) % 12;
                    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
                    return Math.round(255 * color).toString(16).padStart(2, '0');
                };
                return `#${f(0)}${f(8)}${f(4)}`;
            },
            hexToRgb: function (hex) {
                const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                return result ? {
                    r: parseInt(result[1], 16),
                    g: parseInt(result[2], 16),
                    b: parseInt(result[3], 16)
                } : null;
            },
            rgbToXyz: function (r, g, b) {
                let r_ = r / 255, g_ = g / 255, b_ = b / 255;
                r_ = r_ > 0.04045 ? Math.pow((r_ + 0.055) / 1.055, 2.4) : r_ / 12.92;
                g_ = g_ > 0.04045 ? Math.pow((g_ + 0.055) / 1.055, 2.4) : g_ / 12.92;
                b_ = b_ > 0.04045 ? Math.pow((b_ + 0.055) / 1.055, 2.4) : b_ / 12.92;
                r_ *= 100;
                g_ *= 100;
                b_ *= 100;
                return {
                    x: r_ * 0.4124 + g_ * 0.3576 + b_ * 0.1805,
                    y: r_ * 0.2126 + g_ * 0.7152 + b_ * 0.0722,
                    z: r_ * 0.0193 + g_ * 0.1192 + b_ * 0.9505
                };
            },
            xyzToLab: function (x, y, z) {
                let x_ = x / 95.047, y_ = y / 100, z_ = z / 108.883;
                x_ = x_ > 0.008856 ? Math.pow(x_, 1 / 3) : (7.787 * x_) + (16 / 116);
                y_ = y_ > 0.008856 ? Math.pow(y_, 1 / 3) : (7.787 * y_) + (16 / 116);
                z_ = z_ > 0.008856 ? Math.pow(z_, 1 / 3) : (7.787 * z_) + (16 / 116);
                return {
                    l: (116 * y_) - 16,
                    a: 500 * (x_ - y_),
                    b: 200 * (y_ - z_)
                };
            },
            colorDifference: function(lab1, lab2) {
                const deltaL = lab1.l - lab2.l;
                const deltaA = lab1.a - lab2.a;
                const deltaB = lab1.b - lab2.b;
                return Math.sqrt(deltaL * deltaL + deltaA * deltaA + deltaB * deltaB);
            },
            hexToLab: function (hex) {
                const rgb = helpers.hexToRgb(hex);
                if (!rgb) return null;
                const xyz = helpers.rgbToXyz(rgb.r, rgb.g, rgb.b);
                return helpers.xyzToLab(xyz.x, xyz.y, xyz.z);
            },
            generateRandomBrightColor: function(colorsToAvoid = []) {
                let color;
                let attempts = 0;
                const MIN_COLOR_DIFFERENCE = 25; // Delta E* threshold. 25 is a noticeable difference.

                const labColorsToAvoid = colorsToAvoid.map(helpers.hexToLab).filter(c => c !== null);

                do {
                    const hue = Math.floor(Math.random() * 360);
                    const saturation = 70 + Math.floor(Math.random() * 20); // 70-90%
                    const lightness = 75 + Math.floor(Math.random() * 10); // 75-85%
                    color = helpers.hslToHex(hue, saturation, lightness);
                    attempts++;

                    if (attempts > 100) { // Safety break
                        console.warn("Could not generate a visually unique color after 100 attempts.");
                        // Return a random color anyway, ignoring the visual check
                        return helpers.hslToHex(Math.random() * 360, 80, 80);
                    }

                    // Simple check for exact match first
                    if (colorsToAvoid.includes(color)) {
                        color = null;
                        continue;
                    }

                    const newLabColor = helpers.hexToLab(color);
                    if (!newLabColor) { // Should not happen with our generator
                        color = null;
                        continue;
                    }

                    // Check for visual similarity against all avoided colors
                    let isVisuallySimilar = false;
                    for (const lab of labColorsToAvoid) {
                        if (helpers.colorDifference(newLabColor, lab) < MIN_COLOR_DIFFERENCE) {
                            isVisuallySimilar = true;
                            break;
                        }
                    }

                    if (isVisuallySimilar) {
                        color = null; // Mark as invalid to retry
                    }

                } while (!color);

                return color;
            },
            apiCall: async function (url, body, method = 'POST') {
                try {
                    const options = {
                        method,
                        headers: {'Content-Type': 'application/json'},
                    };
                    if (body) {
                        options.body = JSON.stringify(body);
                    }
                    const response = await fetch(url, options);
                    if (!response.ok) {
                        const errorText = await response.text();
                        return {error: `HTTP error ${response.status}: ${errorText}`};
                    }
                    return await response.json();
                } catch (e) {
                    return {error: e.message};
                }
            },
            generateRandomObject: function () {
                const words = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "kappa", "lambda", "mu", "nu", "xi", "omicron", "pi", "rho"];
                const randomWord = () => words[Math.floor(Math.random() * words.length)];
                const randomNum = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

                return {
                    id: randomNum(100, 9999),
                    name: `${randomWord().charAt(0).toUpperCase() + randomWord().slice(1)} ${randomWord().charAt(0).toUpperCase() + randomWord().slice(1)}`,
                    email: `${randomWord()}@example.com`,
                    isActive: Math.random() > 0.5,
                    roles: [randomWord(), randomWord(), randomWord()],
                    address: {
                        street: `${randomNum(1, 999)} ${randomWord()} Ave`,
                        city: `${randomWord().charAt(0).toUpperCase() + randomWord().slice(1)}ville`,
                        zip: `${randomNum(10000, 99999)}`
                    },
                    preferences: {
                        theme: Math.random() > 0.5 ? 'dark' : 'light',
                        notifications: {
                            email: Math.random() > 0.5,
                            sms: Math.random() > 0.5
                        }
                    },
                    lastLogin: new Date(Date.now() - randomNum(1000 * 60 * 60, 1000 * 60 * 60 * 24 * 30)).toISOString(),
                    nullValue: null,
                    emptyArray: [],
                    temperature: parseFloat((Math.random() * 30 + 5).toFixed(1))
                };
            }
        };

    // --- Tool Definitions ---

    moduleTextTabPanel.registryFn(toolRegistry);
    moduleGeneratorsTabPanel.registryFn(toolRegistry);
    moduleConvertersTabPanel.registryFn(toolRegistry);
    moduleTestersTabPanel.registryFn(toolRegistry);
    moduleDiffTabPanel.registryFn(toolRegistry);
    moduleSqlTabPanel.registryFn(toolRegistry);
    moduleJsonTabPanel.registryFn(toolRegistry);
    moduleHttpTabPanel.registryFn(toolRegistry);
    moduleGraphicsTabPanel.registryFn(toolRegistry);
    moduleEthTabPanel.registryFn(toolRegistry);
    moduleBtcTabPanel.registryFn(toolRegistry);
    moduleTextParserPanel.registryFn(toolRegistry);

    // --- Render Tools ---
    const parser = new DOMParser();
    for (const paneId in toolRegistry) {
        const target = document.querySelector(`#${paneId}`);
        if (!target) continue;

        if (paneId === 'diff-tab-pane') {
            // Special handling for diff tool, which is not in a grid.
            const tool = toolRegistry[paneId][0];
            const toolNode = parser.parseFromString(tool.content, 'text/html').body.firstChild;
            if (toolNode) {
                target.appendChild(toolNode);
            }
        } else if (Array.isArray(toolRegistry[paneId])) {
            const row = target.querySelector('.row');
            if (!row) continue;

            toolRegistry[paneId].forEach(tool => {
                const colClasses = tool.colClasses || "col-xl-4 col-lg-6 col-md-12";
                const toolHtml = helpers.createToolHTML(tool.id, tool.title, tool.content, colClasses);
                const toolNode = parser.parseFromString(toolHtml, 'text/html').body.firstChild;
                if (toolNode) {
                    row.appendChild(toolNode);
                }
            });
        }
    }

    // --- Setup Listeners ---
    moduleTextTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleGeneratorsTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleConvertersTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleTestersTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleDiffTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleSqlTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleJsonTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleHttpTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleGraphicsTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleEthTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleBtcTabPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);
    moduleTextParserPanel.eventsRegistrationFn(helpers, clientSideActions, apiBasedActions);

    document.body.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;
        const card = target.closest('.card');
        if (!card) return;

        if (action in clientSideActions.fnList) {
            clientSideActions.fnList[action](card, target);
        }
    });

    document.body.addEventListener('click', async (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;
        const card = target.closest('[id$="-card"]');
        if (!card) return;

        let res = {};

        if (action in apiBasedActions.fnList) {
            res = await apiBasedActions.fnList[action](card, target);
        }

        const outputEl = card.querySelector('[id$="-output"]');
        if (outputEl && res && (res.output || res.error)) {
            outputEl.textContent = res.error || res.output;
        }
    });


    // --- Modal ---
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function openModal(content, isHtml = false) {
        const modal = document.getElementById("outputModal");
        const modalBody = modal.querySelector('.modal-body');
        if (isHtml) {
            modalBody.innerHTML = content;
        } else {
            modalBody.innerHTML = `<pre>${escapeHtml(content)}</pre>`;
        }
        modal.style.display = "block";
    }

    const modal = document.getElementById("outputModal");
    const span = document.getElementsByClassName("close")[0];
    if(span) { span.onclick = () => modal.style.display = "none"; }
    window.onclick = (event) => { if (event.target == modal) { modal.style.display = "none"; } }

    function setupModalButtons() {
        const containers = document.querySelectorAll('.modal-btn-container');
        containers.forEach(container => {
            if (container.dataset.modalButtonAttached) return;
            container.dataset.modalButtonAttached = 'true';

            const outputEl = container.querySelector('[id$="-output"], div');
            if (!outputEl) return;

            const button = document.createElement('button');
            button.innerHTML = '&#x2922;';
            button.className = 'btn btn-outline-secondary modal-btn';
            button.title = 'Открыть в большом окне';

            button.addEventListener('click', () => {
                let isHtmlContent = false;
                let contentToDisplay = '';

                const tagName = outputEl.tagName;

                if (tagName === 'PRE') {
                    isHtmlContent = true;
                    contentToDisplay = `<pre>${outputEl.innerHTML}</pre>`;
                } else if (tagName === 'DIV' || tagName === 'SPAN') {
                    isHtmlContent = true;
                    contentToDisplay = outputEl.innerHTML;
                } else { // textarea, input
                    isHtmlContent = false;
                    contentToDisplay = outputEl.value;
                }

                openModal(contentToDisplay, isHtmlContent);
            });

            container.appendChild(button);
        });
    }

    setupModalButtons();
    
    // --- Tab URL Hash, Modal Buttons on Change ---
    const tabButtons = document.querySelectorAll('[data-bs-toggle="tab"]');
    tabButtons.forEach(tab => {
        tab.addEventListener('shown.bs.tab', event => {
            // Update URL hash for deep linking
            const hash = event.target.getAttribute('data-bs-target');
            if (hash && history.pushState) {
                // Use pushState to avoid page jump
                history.pushState(null, null, hash);
            }

            // Re-run modal setup for any new content in the shown tab
            setTimeout(setupModalButtons, 50);
        });
    });

    // On page load, check for a hash in the URL and activate the corresponding tab
    const activateTabFromHash = () => {
        const hash = window.location.hash;
        if (!hash) return;

        const tabToActivate = document.querySelector(`[data-bs-target="${hash}"]`);
        if (!tabToActivate) return;

        // Find the direct parent tab pane of the button we want to activate
        const parentTabPane = tabToActivate.closest('.tab-pane');

        // If the button is inside a tab pane that is NOT active, we need to activate the parent first.
        // This handles nested tabs (e.g., Blockchain -> ETH).
        if (parentTabPane && !parentTabPane.classList.contains('active')) {
            const parentTabButton = document.querySelector(`[data-bs-target="#${parentTabPane.id}"]`);
            if (parentTabButton) {
                const mainTab = new bootstrap.Tab(parentTabButton);
                mainTab.show();
            }
        }

        // Now, activate the specific tab from the hash
        const tab = new bootstrap.Tab(tabToActivate);
        tab.show();

        // The browser's default scroll is disabled, so ensure the page is at the top.
        window.scrollTo(0, 0);
    };

    // Run on initial load
    activateTabFromHash();

    // --- Favorites Logic ---
    const FAVORITES_KEY = 'devtools_favorites';
    const favoritesTab = document.getElementById('favorites-tab');
    const favoritesPane = document.getElementById('favorites-tab-pane').querySelector('.row');
    const allToolsForFavorites = [];
    for (const paneId in toolRegistry) {
        if (Array.isArray(toolRegistry[paneId])) {
            allToolsForFavorites.push(...toolRegistry[paneId]);
        } else if (typeof toolRegistry[paneId] === 'object' && toolRegistry[paneId].id) {
            allToolsForFavorites.push(toolRegistry[paneId]);
        }
    }

    function getFavorites() {
        return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    }

    function saveFavorites(favorites) {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }

    function updateFavoriteStars() {
        const favorites = getFavorites();
        document.querySelectorAll('.favorite-toggle-btn').forEach(btn => {
            const toolId = btn.dataset.toolId;
            const star = btn.querySelector('.favorite-star');
            if (favorites.includes(toolId)) {
                star.textContent = '★'; // Filled star
            } else {
                star.textContent = '☆'; // Empty star
            }
        });
    }

    function renderFavorites() {
        const favorites = getFavorites();
        favoritesPane.innerHTML = '';

        if (favorites.length > 0) {
            favoritesTab.style.display = 'block';
            favorites.forEach(toolId => {
                const tool = allToolsForFavorites.find(t => t.id === toolId);
                if (tool) {
                    if (tool.id === 'diff-card') {
                        // Special handling for diff tool, which is not in a grid.
                        const toolNode = parser.parseFromString(tool.content, 'text/html').body.firstChild;
                        if(toolNode) {
                            favoritesPane.appendChild(toolNode);
                        }
                    } else {
                        const colClasses = tool.colClasses || "col-xl-4 col-lg-6 col-md-12";
                        const toolHtml = helpers.createToolHTML(tool.id, tool.title, tool.content, colClasses);
                        const toolNode = parser.parseFromString(toolHtml, 'text/html').body.firstChild;
                        if(toolNode) {
                            favoritesPane.appendChild(toolNode);
                        }
                    }
                }
            });
        } else {
            favoritesTab.style.display = 'none';
        }
        updateFavoriteStars();
        setupModalButtons(); // Re-run for new elements in favorites
    }

    document.body.addEventListener('click', (e) => {
        const favoriteBtn = e.target.closest('.favorite-toggle-btn');
        if (favoriteBtn) {
            e.stopPropagation();
            const toolId = favoriteBtn.dataset.toolId;
            let favorites = getFavorites();
            if (favorites.includes(toolId)) {
                favorites = favorites.filter(id => id !== toolId);
            } else {
                favorites.push(toolId);
            }
            saveFavorites(favorites);
            renderFavorites();
        }
    });

    // Initial Load
    renderFavorites();

    // --- Search Logic ---
    const searchInput = document.getElementById('tool-search');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const searchResultsContainer = document.getElementById('search-results');
    const toolTabs = document.getElementById('toolTabs');
    const toolTabsContent = document.getElementById('toolTabsContent');
    const allTools = [];

    // Flatten all tools into a single array for easier searching
    for (const paneId in toolRegistry) {
        if (Array.isArray(toolRegistry[paneId])) {
            allTools.push(...toolRegistry[paneId]);
        } else if (typeof toolRegistry[paneId] === 'object' && toolRegistry[paneId].id) {
            allTools.push(toolRegistry[paneId]);
        }
    }

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        // Manually trigger the input event to clear the search results
        searchInput.dispatchEvent(new Event('input'));
    });

    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();

        if (query === '') {
            searchResultsContainer.style.display = 'none';
            searchResultsContainer.innerHTML = '';
            toolTabs.style.display = 'flex';
            toolTabsContent.style.display = 'block';
            return;
        }

        toolTabs.style.display = 'none';
        toolTabsContent.style.display = 'none';
        searchResultsContainer.style.display = 'flex'; // 'flex' because it's a 'row'
        searchResultsContainer.innerHTML = '';

        const matchedTools = allTools.filter(tool => {
            const titleMatch = tool.title.toLowerCase().includes(query);
            const keywordMatch = tool.keywords && tool.keywords.some(k => k.toLowerCase().includes(query));
            return titleMatch || keywordMatch;
        });

        if (matchedTools.length === 0) {
            searchResultsContainer.innerHTML = '<div class="col-12"><p class="text-center text-muted">Ничего не найдено.</p></div>';
            return;
        }

        const parser = new DOMParser();
        matchedTools.forEach(tool => {
            let toolHtml;
            if (tool.id === 'diff-card') {
                toolHtml = `
                    <div class="col-xl-4 col-lg-6 col-md-12 mb-4">
                        ${tool.content}
                    </div>
                `;
            } else {
                const colClasses = tool.colClasses || "col-xl-4 col-lg-6 col-md-12";
                toolHtml = helpers.createToolHTML(tool.id, tool.title, tool.content, colClasses);
            }

            const toolNode = parser.parseFromString(toolHtml, 'text/html').body.firstChild;
            if(toolNode) {
                searchResultsContainer.appendChild(toolNode);
                // Re-run modal setup for dynamically added tools
                setupModalButtons();
            }
        });
        updateFavoriteStars(); // Update stars for search results
    });
    
    initLocalization();

}());