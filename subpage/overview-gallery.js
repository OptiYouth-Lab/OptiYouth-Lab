(() => {
    const gallery = document.querySelector('[data-moments-gallery]');
    const slides = Array.from(gallery.querySelectorAll('.moment-slide'));
    const controls = gallery.querySelector('.moment-controls');
    const thumbnails = gallery.querySelector('.moment-thumbnails');
    const count = gallery.querySelector('.moment-count');
    let activeIndex = 0;

    const buttons = slides.map((slide, index) => {
        const caption = slide.querySelector('h3');
        caption.id = 'moment-caption-' + (index + 1);

        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-labelledby', caption.id);
        button.setAttribute('aria-controls', 'moment-slides');

        const thumbnail = document.createElement('img');
        thumbnail.src = slide.querySelector('img').src;
        thumbnail.alt = '';
        thumbnail.loading = 'lazy';
        button.append(thumbnail);
        button.addEventListener('click', () => showSlide(index));
        thumbnails.append(button);
        return button;
    });

    function showSlide(index) {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            const selected = slideIndex === activeIndex;
            slide.hidden = !selected;
            buttons[slideIndex].setAttribute('aria-pressed', String(selected));
        });
        count.textContent = (activeIndex + 1) + ' / ' + slides.length;
    }

    controls.querySelectorAll('[data-step]').forEach(button => {
        button.addEventListener('click', () => showSlide(activeIndex + Number(button.dataset.step)));
    });

    gallery.addEventListener('keydown', event => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (step) {
            event.preventDefault();
            const wasPhoto = event.target.matches('.moment-photo img');
            showSlide(activeIndex + step);
            if (wasPhoto) slides[activeIndex].querySelector('img').focus({ preventScroll: true });
        }
    });

    let touchStart;
    const photos = gallery.querySelector('.moment-slides');

    photos.addEventListener('pointerdown', event => {
        touchStart = event.pointerType === 'touch' && event.isPrimary && event.target.closest('.moment-photo')
            ? { x: event.clientX, y: event.clientY, id: event.pointerId }
            : undefined;
    });

    photos.addEventListener('pointercancel', () => {
        touchStart = undefined;
    });

    photos.addEventListener('pointerup', event => {
        if (!touchStart || event.pointerId !== touchStart.id) return;
        const dx = event.clientX - touchStart.x;
        const dy = event.clientY - touchStart.y;
        touchStart = undefined;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            showSlide(activeIndex + (dx < 0 ? 1 : -1));
        } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
            const image = event.target.closest('.moment-photo .image-preview-trigger');
            // A browser may suppress its click after a swipe, so use the completed tap.
            if (image) requestAnimationFrame(() => image.click());
        }
    });

    photos.addEventListener('click', event => {
        if (event.pointerType === 'touch' && event.isTrusted && event.target.closest('.moment-photo .image-preview-trigger')) {
            event.stopPropagation();
        }
    }, true);

    showSlide(0);
    controls.hidden = false;
})();
