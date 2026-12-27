document.addEventListener('DOMContentLoaded', () => {
    /* ======================================================================
       Scroll Position Save & Restore (for returning from virtual-tour.html)
       ====================================================================== */
    const SCROLL_KEY = 'landingScrollY';

    // Save current scroll position when navigating to the full-screen 3D tour
    document.querySelectorAll('a[data-save-scroll="true"]').forEach((link) => {
        link.addEventListener('click', () => {
            try {
                sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
            } catch (_) {
                // Ignore storage errors in restricted contexts
            }
        });
    });

    // Restore saved scroll position when returning to index.html without a hash
    if (!window.location.hash) {
        try {
            const savedY = sessionStorage.getItem(SCROLL_KEY);
            if (savedY !== null) {
                sessionStorage.removeItem(SCROLL_KEY);
                const targetY = parseInt(savedY, 10);
                if (!Number.isNaN(targetY) && targetY > 0) {
                    window.scrollTo({ top: targetY, behavior: 'instant' });
                }
            }
        } catch (_) {
            // Ignore storage errors
        }
    }

    /* ======================================================================
       Hero Background Crossfade on Scroll (Close -> Far)
       ====================================================================== */
    const heroBackdropFar = document.getElementById('heroBackdropFar');
    if (heroBackdropFar) {
        let ticking = false;
        const updateBackdrop = () => {
            const fadeDistance = Math.max(window.innerHeight * 0.65, 320);
            const progress = Math.min(1, Math.max(0, window.scrollY / fadeDistance));
            heroBackdropFar.style.opacity = progress.toFixed(3);
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(updateBackdrop);
                ticking = true;
            }
        }, { passive: true });

        updateBackdrop();
    }

    /* ======================================================================
       Mobile Navigation Drawer
       ====================================================================== */
    const navToggle = document.getElementById('navToggle');
    const mainNav = document.getElementById('mainNav');

    if (navToggle && mainNav) {
        const setNavOpen = (open) => {
            mainNav.classList.toggle('open', open);
            navToggle.setAttribute('aria-expanded', String(open));
            const icon = navToggle.querySelector('i');
            if (icon) {
                icon.className = open ? 'fas fa-times' : 'fas fa-bars';
            }
        };

        navToggle.addEventListener('click', () => {
            setNavOpen(!mainNav.classList.contains('open'));
        });

        mainNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setNavOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mainNav.classList.contains('open')) {
                setNavOpen(false);
            }
        });
    }

    /* ======================================================================
       Blur-Up Gallery Image Fade-In
       ====================================================================== */
    document.querySelectorAll('.gallery-item img').forEach((img) => {
        const markLoaded = () => img.classList.add('is-loaded');
        if (img.complete && img.naturalWidth > 0) {
            markLoaded();
        } else {
            img.addEventListener('load', markLoaded, { once: true });
            img.addEventListener('error', markLoaded, { once: true });
        }
    });

    /* ======================================================================
       Bento Gallery Expand / Collapse Toggle
       ====================================================================== */
    const galleryGrid = document.getElementById('galleryGrid');
    const galleryToggleBtn = document.getElementById('galleryToggleBtn');

    if (galleryGrid && galleryToggleBtn) {
        galleryToggleBtn.addEventListener('click', () => {
            const isCollapsed = galleryGrid.classList.toggle('is-collapsed');
            galleryToggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
            const label = galleryToggleBtn.querySelector('span');
            const icon = galleryToggleBtn.querySelector('i');
            if (label) {
                label.textContent = isCollapsed
                    ? 'Összes fotó megtekintése (+12)'
                    : 'Kevesebb fotó mutatása';
            }
            if (icon) {
                icon.className = isCollapsed ? 'fas fa-th' : 'fas fa-chevron-up';
            }
            // Ensure newly revealed items are visible immediately
            if (!isCollapsed) {
                galleryGrid.querySelectorAll('.gallery-extra').forEach((el) => {
                    el.classList.add('visible');
                });
            }
        });
    }

    /* ======================================================================
       Photo Gallery Lightbox (Keyboard + Touch Swipe + Zoom & Pan)
       ====================================================================== */
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxImgGhost = document.getElementById('lightboxImgGhost');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxZoomBtn = document.getElementById('lightboxZoomBtn');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    if (galleryItems.length && lightbox && lightboxImg) {
        let currentIndex = 0;
        let touchStartX = 0;
        let touchStartY = 0;
        let wasMultiTouch = false;
        let scale = 1;
        const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches;

        const images = galleryItems.map((btn) => {
            const img = btn.querySelector('img');
            return {
                src: img.getAttribute('src'),
                alt: img.getAttribute('alt') || '',
                caption: btn.getAttribute('data-caption') || ''
            };
        });

        const applyTransform = () => {
            if (scale <= 1) {
                scale = 1;
                lightboxImg.style.transform = '';
                lightboxImg.style.transformOrigin = 'center center';
                lightboxImg.classList.remove('is-zoomed');
            } else {
                lightboxImg.style.transform = `scale(${scale})`;
                lightboxImg.classList.add('is-zoomed');
            }
            const icon = lightboxZoomBtn?.querySelector('i');
            if (icon) {
                icon.className = scale > 1 ? 'fas fa-search-minus' : 'fas fa-search-plus';
            }
        };

        const updateOriginFromPointer = (clientX, clientY) => {
            const rect = lightboxImg.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const xPct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
            const yPct = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
            lightboxImg.style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
        };

        const resetZoom = () => {
            scale = 1;
            applyTransform();
        };

        const toggleZoom = (e) => {
            if (scale > 1) {
                scale = 1;
            } else {
                if (e && typeof e.clientX === 'number') {
                    updateOriginFromPointer(e.clientX, e.clientY);
                }
                scale = 2;
            }
            applyTransform();
        };

        const preloadNeighbors = (index) => {
            const nextIdx = (index + 1) % images.length;
            const prevIdx = (index - 1 + images.length) % images.length;
            new Image().src = images[nextIdx].src;
            new Image().src = images[prevIdx].src;
        };

        const showImage = (index, direction = 0) => {
            const prevSrc = lightboxImg.getAttribute('src');
            resetZoom();
            currentIndex = (index + images.length) % images.length;

            // Animate outgoing image on the ghost layer so there is no black flash
            if (lightboxImgGhost) {
                lightboxImgGhost.classList.remove('ghost-out-left', 'ghost-out-right');
                if (direction !== 0 && prevSrc) {
                    lightboxImgGhost.src = prevSrc;
                    void lightboxImgGhost.offsetWidth;
                    lightboxImgGhost.classList.add(direction > 0 ? 'ghost-out-left' : 'ghost-out-right');
                }
            }

            lightboxImg.classList.remove('anim-next', 'anim-prev', 'anim-open');
            lightboxImg.src = images[currentIndex].src;
            lightboxImg.alt = images[currentIndex].alt;
            if (lightboxCaption) {
                lightboxCaption.textContent = images[currentIndex].caption;
            }
            if (lightboxCounter) {
                lightboxCounter.textContent = `${currentIndex + 1} / ${images.length}`;
            }
            void lightboxImg.offsetWidth;
            if (direction > 0) {
                lightboxImg.classList.add('anim-next');
            } else if (direction < 0) {
                lightboxImg.classList.add('anim-prev');
            } else {
                lightboxImg.classList.add('anim-open');
            }

            preloadNeighbors(currentIndex);
        };

        lightboxImg.addEventListener('animationend', () => {
            lightboxImg.classList.remove('anim-next', 'anim-prev', 'anim-open');
        });

        lightboxImgGhost?.addEventListener('animationend', () => {
            lightboxImgGhost.classList.remove('ghost-out-left', 'ghost-out-right');
        });

        const openLightbox = (index) => {
            showImage(index);
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
        };

        const closeLightbox = () => {
            resetZoom();
            lightbox.hidden = true;
            document.body.style.overflow = '';
        };

        galleryItems.forEach((btn, idx) => {
            btn.addEventListener('click', () => openLightbox(idx));
        });

        lightboxClose?.addEventListener('click', closeLightbox);
        lightboxZoomBtn?.addEventListener('click', () => toggleZoom());
        lightboxPrev?.addEventListener('click', () => showImage(currentIndex - 1, -1));
        lightboxNext?.addEventListener('click', () => showImage(currentIndex + 1, 1));

        lightbox.addEventListener('mousemove', (e) => {
            if (lightbox.hidden || scale <= 1) return;
            const xPct = Math.min(100, Math.max(0, (e.clientX / window.innerWidth) * 100));
            const yPct = Math.min(100, Math.max(0, (e.clientY / window.innerHeight) * 100));
            lightboxImg.style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
        });

        lightboxImg.addEventListener('click', (e) => {
            if (isTouchDevice()) return;
            toggleZoom(e);
        });

        lightbox.addEventListener('wheel', (e) => {
            if (lightbox.hidden) return;
            e.preventDefault();
            if (scale === 1 && e.deltaY < 0) {
                updateOriginFromPointer(e.clientX, e.clientY);
            }
            const delta = e.deltaY < 0 ? 0.35 : -0.35;
            scale = Math.min(3, Math.max(1, Number((scale + delta).toFixed(2))));
            applyTransform();
        }, { passive: false });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (lightbox.hidden) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showImage(currentIndex - 1, -1);
            if (e.key === 'ArrowRight') showImage(currentIndex + 1, 1);
        });

        lightbox.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                wasMultiTouch = true;
                return;
            }
            wasMultiTouch = false;
            touchStartX = e.touches[0].screenX;
            touchStartY = e.touches[0].screenY;
        }, { passive: true });

        lightbox.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) {
                wasMultiTouch = true;
            }
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            if (wasMultiTouch || e.touches.length > 0 || scale > 1) return;
            if (window.visualViewport && window.visualViewport.scale > 1.05) return;
            const dx = e.changedTouches[0].screenX - touchStartX;
            const dy = e.changedTouches[0].screenY - touchStartY;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                showImage(dx > 0 ? currentIndex - 1 : currentIndex + 1, dx > 0 ? -1 : 1);
            }
        }, { passive: true });
    }

    /* ======================================================================
       Scrollspy for Sticky Navigation
       ====================================================================== */
    const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
    const spySections = navLinks
        .map((link) => {
            const id = link.getAttribute('href')?.slice(1);
            const el = id ? document.getElementById(id) : null;
            return el ? { id, el, link } : null;
        })
        .filter(Boolean);

    if (spySections.length) {
        const setActiveLink = (activeId) => {
            spySections.forEach(({ id, link }) => {
                link.classList.toggle('is-active', id === activeId);
            });
        };

        let spyTicking = false;
        const updateScrollspy = () => {
            const scrollY = window.scrollY;
            const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;

            if (scrollY < 180) {
                setActiveLink(null);
            } else if (atBottom) {
                setActiveLink(spySections[spySections.length - 1].id);
            } else {
                const triggerY = window.innerHeight * 0.35;
                let currentId = null;
                for (const { id, el } of spySections) {
                    if (el.getBoundingClientRect().top <= triggerY) {
                        currentId = id;
                    }
                }
                setActiveLink(currentId);
            }
            spyTicking = false;
        };

        window.addEventListener('scroll', () => {
            if (!spyTicking) {
                window.requestAnimationFrame(updateScrollspy);
                spyTicking = true;
            }
        }, { passive: true });

        updateScrollspy();
    }

    /* ======================================================================
       Scroll Reveal Animations
       ====================================================================== */
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('visible'));
    }
});
