let hydrated = false;

export function hydrate() {
    if (hydrated) return;
    hydrated = true;

    // Project Modal
    const projectModal = document.getElementById('project-modal');
    const projectModalWindow = document.getElementById('project-modal-window');
    const projectModalBackdrop = document.getElementById('project-modal-backdrop');

    if (projectModal && projectModalWindow) {
        const modalImg = document.getElementById('modal-img');
        const modalMedia = document.getElementById('modal-media');
        const modalPrev = document.getElementById('modal-prev');
        const modalNext = document.getElementById('modal-next');
        const modalCounter = document.getElementById('modal-counter');
        const modalTag = document.getElementById('modal-tag');
        const modalTitle = document.getElementById('modal-title');
        const modalWindowTitle = document.getElementById('modal-window-title');
        const modalDesc = document.getElementById('modal-desc');
        const modalTech = document.getElementById('modal-tech');
        const modalLink = document.getElementById('modal-link');
        const modalLinkLabel = document.getElementById('modal-link-label');
        const modalCloseBtn = document.getElementById('modal-close-btn');
        const modalCloseBtn2 = document.getElementById('modal-close-btn-2');

        function slugify(text) {
            return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') + '.exe';
        }

        let slides = [];
        let slideIndex = 0;
        let slideTitle = '';
        let slideTimer = null;
        let slideToken = 0;

        function renderSlide() {
            modalImg.src = slides[slideIndex];
            modalImg.alt = slides.length > 1 ? slideTitle + ' - screenshot ' + (slideIndex + 1) : slideTitle;
            modalCounter.textContent = String(slideIndex + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
            if (modalImg.complete) modalImg.style.opacity = '1';
        }

        function goToSlide(index, animate) {
            if (!slides.length) return;
            slideIndex = (index + slides.length) % slides.length;
            clearTimeout(slideTimer);
            const token = ++slideToken;
            if (!animate) {
                modalImg.style.opacity = '1';
                renderSlide();
                return;
            }
            const loader = new Image();
            const reveal = () => {
                if (token !== slideToken) return;
                modalImg.style.opacity = '0';
                slideTimer = setTimeout(renderSlide, 150);
            };
            loader.onload = reveal;
            loader.onerror = reveal;
            loader.src = slides[slideIndex];
        }

        function setCarousel(enabled) {
            [modalPrev, modalNext].forEach(btn => {
                btn.classList.toggle('hidden', !enabled);
                btn.classList.toggle('flex', enabled);
            });
            modalCounter.classList.toggle('hidden', !enabled);
            modalMedia.classList.toggle('aspect-video', !enabled);
            modalMedia.classList.toggle('aspect-[4/5]', enabled);
            modalImg.classList.toggle('md:max-h-[70vh]', enabled);
        }

        function openProjectModal(card) {
            const tag = card.getAttribute('data-tag') || '';
            const title = card.getAttribute('data-title') || '';
            const img = card.getAttribute('data-img') || '';
            const desc = card.getAttribute('data-desc') || '';
            const tech = card.getAttribute('data-tech') || '';
            const link = card.getAttribute('data-link');
            const linkLabel = card.getAttribute('data-link-label') || 'Launch Project';

            modalTag.textContent = '> ' + tag;
            modalTitle.textContent = title;
            modalWindowTitle.textContent = slugify(title);
            const imgList = (card.getAttribute('data-imgs') || '').split(',').map(item => item.trim()).filter(Boolean);
            slides = imgList.length ? imgList : [img];
            slideTitle = title;
            setCarousel(slides.length > 1);
            goToSlide(0, false);
            modalDesc.textContent = desc;
            modalTech.textContent = tech;

            if (link) {
                modalLink.href = link;
                modalLinkLabel.textContent = linkLabel;
                modalLink.classList.remove('hidden');
            } else {
                modalLink.classList.add('hidden');
            }

            projectModal.classList.remove('hidden');
            projectModal.classList.add('flex');
            document.body.style.overflow = 'hidden';

            requestAnimationFrame(() => {
                projectModalWindow.style.opacity = '1';
                projectModalWindow.style.transform = 'scale(1)';
            });
        }

        function closeProjectModal() {
            projectModalWindow.style.opacity = '0';
            projectModalWindow.style.transform = 'scale(0.95)';
            setTimeout(() => {
                projectModal.classList.add('hidden');
                projectModal.classList.remove('flex');
                document.body.style.overflow = '';
            }, 200);
        }

        projectModalWindow.style.opacity = '0';
        projectModalWindow.style.transform = 'scale(0.95)';

        document.querySelectorAll('.project-card').forEach(card => {
            card.addEventListener('click', () => openProjectModal(card));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProjectModal(card);
                }
            });
        });

        modalImg.addEventListener('load', () => {
            modalImg.style.opacity = '1';
        });
        modalImg.addEventListener('error', () => {
            modalImg.style.opacity = '1';
        });
        modalPrev.addEventListener('click', () => goToSlide(slideIndex - 1, true));
        modalNext.addEventListener('click', () => goToSlide(slideIndex + 1, true));

        let touchStartX = null;
        modalMedia.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        modalMedia.addEventListener('touchend', (e) => {
            if (touchStartX === null || slides.length < 2) return;
            const deltaX = e.changedTouches[0].clientX - touchStartX;
            touchStartX = null;
            if (Math.abs(deltaX) > 40) goToSlide(slideIndex + (deltaX < 0 ? 1 : -1), true);
        }, { passive: true });

        if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
        if (modalCloseBtn2) modalCloseBtn2.addEventListener('click', closeProjectModal);
        if (modalLink) modalLink.addEventListener('click', (e) => e.stopPropagation());
        if (projectModalBackdrop) projectModalBackdrop.addEventListener('click', closeProjectModal);
        projectModalWindow.addEventListener('click', (e) => e.stopPropagation());

        document.addEventListener('keydown', (e) => {
            if (projectModal.classList.contains('hidden')) return;
            if (e.key === 'Escape') {
                closeProjectModal();
            } else if (e.key === 'ArrowLeft' && slides.length > 1) {
                goToSlide(slideIndex - 1, true);
            } else if (e.key === 'ArrowRight' && slides.length > 1) {
                goToSlide(slideIndex + 1, true);
            }
        });
    }
}