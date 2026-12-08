const htmlInput = document.getElementById('html-input');
const cssInput = document.getElementById('css-input');
const sandbox = document.getElementById('sandbox');
const refreshBtn = document.getElementById('btn-refresh');
const frameCode = document.querySelector('.frame-code');
const resizer = document.getElementById('resizer');
const frame = document.querySelector('.frame-main');

// Mise à jour de l'iframe de prévisualisation
function updateSandbox() {
    const htmlContent = htmlInput.value;
    const cssContent = cssInput.value;

    sandbox.srcdoc = `
        <!DOCTYPE html>
        <html>
            <head>
                <style>${cssContent}</style>
            </head>
            <body>${htmlContent}</body>
        </html>
    `;
}

// Synchronisation du scroll
function syncScroll(input, highlightElement) {
    const preElement = highlightElement.parentElement;
    preElement.scrollTop = input.scrollTop;
    preElement.scrollLeft = input.scrollLeft;
}

// Traitement de la touche Tabulation
function handleTabKey(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = this.selectionStart;
        const end = this.selectionEnd;
        const tabCharacter = '  '; // 2 espaces

        this.value = this.value.substring(0, start) + tabCharacter + this.value.substring(end);
        this.selectionStart = this.selectionEnd = start + tabCharacter.length;

        // Déclenche l'événement input pour mettre à jour la coloration et la sandbox
        this.dispatchEvent(new Event('input'));
    }
}

// Écouteurs pour la zone HTML
htmlInput.addEventListener('input', () => {
    updateSandbox();
});
htmlInput.addEventListener('scroll', () => syncScroll(htmlInput, htmlHighlight));
htmlInput.addEventListener('keydown', handleTabKey);

// Écouteurs pour la zone CSS
cssInput.addEventListener('input', () => {
    updateSandbox();
});
cssInput.addEventListener('scroll', () => syncScroll(cssInput, cssHighlight));
cssInput.addEventListener('keydown', handleTabKey);

// Bouton d'actualisation manuelle
refreshBtn.addEventListener('click', updateSandbox);

// --- Redimensionnement avec le Resizer ---
let isResizing = false;

resizer.addEventListener('mousedown', () => {
    isResizing = true;
    resizer.classList.add('dragging');
    sandbox.classList.add('no-pointer');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
});

document.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    const frameWidth = frame.getBoundingClientRect().width;
    let newWidthPercent = (e.clientX / frameWidth) * 100;

    if (newWidthPercent < 25) newWidthPercent = 25;
    if (newWidthPercent > 75) newWidthPercent = 75;

    frameCode.style.width = `${newWidthPercent}%`;
});

document.addEventListener('mouseup', () => {
    if (isResizing) {
        isResizing = false;
        resizer.classList.remove('dragging');
        sandbox.classList.remove('no-pointer');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
    }
});

// Initialisation au chargement
updateSandbox();