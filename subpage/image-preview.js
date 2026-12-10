(() => {
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) {
        return;
    }

    const images = Array.from(document.querySelectorAll('main img[alt]')).filter(
        image => image.alt.trim() && !image.closest('a, button, [role="button"]')
    );
    if (!images.length) {
        return;
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'image-preview';

    const preview = document.createElement('img');
    preview.alt = '';

    const closeButton = document.createElement('button');
    closeButton.className = 'image-preview-close';
    closeButton.type = 'button';
    closeButton.autofocus = true;
    closeButton.textContent = '×';

    dialog.append(preview, closeButton);
    document.body.append(dialog);

    function updateLabels() {
        const english = document.documentElement.lang === 'en';
        dialog.setAttribute('aria-label', english ? 'Image preview' : '图片预览');
        closeButton.setAttribute('aria-label', english ? 'Close image preview' : '关闭图片预览');
        const action = english ? 'Enlarge image: ' : '放大图片：';
        images.forEach(image => image.setAttribute('aria-label', action + image.alt));
    }

    let activeImage;
    for (const image of images) {
        image.classList.add('image-preview-trigger');
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('aria-haspopup', 'dialog');

        image.addEventListener('click', () => {
            const source = image.currentSrc || image.src;
            if (!source || dialog.open) {
                return;
            }

            activeImage = image;
            preview.alt = image.alt;
            preview.src = source;
            dialog.showModal();
            document.documentElement.classList.add('image-preview-open');
        });

        image.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                if (!event.repeat) {
                    image.click();
                }
            }
        });
    }

    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    dialog.addEventListener('close', () => {
        if (dialog.open) {
            return;
        }

        document.documentElement.classList.remove('image-preview-open');
        preview.removeAttribute('src');
        activeImage.focus({ preventScroll: true });
    });

    updateLabels();
    new MutationObserver(updateLabels).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
    });
})();
