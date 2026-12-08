(() => {
    const page = document.querySelector('.writings-page');
    if (!page) return;

    const controls = page.querySelector('.writings-language');
    const buttons = [...controls.querySelectorAll('[data-language]')];
    const copies = [...page.querySelectorAll('[data-language-copy]')];
    const documents = [...page.querySelectorAll('.writing-document')];
    const status = page.querySelector('#writings-language-status');

    function setLanguage(language, announce = false) {
        if (language !== 'it' && language !== 'en') return;
        document.documentElement.lang = language;

        buttons.forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.language === language));
        });
        copies.forEach(copy => {
            copy.hidden = copy.dataset.languageCopy !== language;
        });
        documents.forEach(link => {
            const english = language === 'en';
            link.setAttribute('href', english ? link.dataset.hrefEn : link.dataset.hrefIt);
            link.textContent = english ? link.dataset.titleEn : link.dataset.titleIt;
            link.lang = language;
        });

        // Native details keep their open/closed state when the text changes.
        if (announce) {
            status.textContent = language === 'it' ? 'Lingua: italiano.' : 'Language: English.';
        }
    }

    buttons.forEach(button => {
        button.addEventListener('click', () => setLanguage(button.dataset.language, true));
    });

    // Every fresh visit begins in Italian; no saved preference overrides it.
    setLanguage('it');
    controls.hidden = false;
})();
