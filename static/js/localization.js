
let translations = {};

async function setLanguage(lang) {
    if (Object.keys(translations).length === 0) {
        try {
            const response = await fetch('/static/translations.json');
            if (!response.ok) {
                console.error('Failed to load translations.json');
                return;
            }
            translations = await response.json();
        } catch (error) {
            console.error('Error fetching translations:', error);
            return;
        }
    }

    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[lang] && translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });

    document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
        const key = element.getAttribute('data-translate-placeholder');
        if (translations[lang] && translations[lang][key]) {
            element.placeholder = translations[lang][key];
        }
    });

    document.documentElement.lang = lang;
    localStorage.setItem('language', lang);

    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
        languageSelector.value = lang;
    }
}

async function initLocalization() {
    const savedLang = localStorage.getItem('language');
    let lang = 'en'; // Default

    if (savedLang) {
        lang = savedLang;
    } else {
        try {
            const response = await fetch('/get-default-lang');
            const defaultLang = await response.text();
            if (defaultLang) {
                lang = defaultLang;
            }
        } catch (e) {
            console.error("Could not fetch default language, falling back to 'en'.", e);
        }
    }
    
    await setLanguage(lang);
}

// Global listener
document.addEventListener('DOMContentLoaded', () => {
    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
        languageSelector.addEventListener('change', (event) => {
            setLanguage(event.target.value);
        });
    }
});
