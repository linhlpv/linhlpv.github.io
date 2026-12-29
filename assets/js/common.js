// Forest Pine Academic Theme & Interactive Portfolio Logic
$(function () {
    /* ----------------------------------------------------------------------
       1. Theme Toggle (Light / Dark Mode)
       ---------------------------------------------------------------------- */
    var THEME_KEY = 'agy_academic_theme';
    var themeToggleBtn = document.getElementById('theme-toggle');

    function applyTheme(nextTheme) {
        var safeTheme = (nextTheme === 'dark') ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', safeTheme);
        try {
            localStorage.setItem(THEME_KEY, safeTheme);
        } catch (e) {
            // Ignore storage errors in private browsing modes
        }
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', function () {
            var current = document.documentElement.getAttribute('data-theme') || 'light';
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    /* ----------------------------------------------------------------------
       2. Lazy Image Loading & Bootstrap Tooltips
       ---------------------------------------------------------------------- */
    var lazyLoadOptions = {
        scrollDirection: 'vertical',
        effect: 'fadeIn',
        effectTime: 250,
        placeholder: '',
        afterLoad: function (element) {
            if (element.is('img')) {
                element.css('background-image', 'none');
                element.css('min-height', '0');
            } else if (element.is('div')) {
                element.css('background-size', 'cover');
                element.css('background-position', 'center');
            }
        }
    };

    if ($.fn.Lazy) {
        $('img.lazy, div.lazy:not(.always-load)').Lazy(Object.assign({ visibleOnly: true }, lazyLoadOptions));
        $('div.lazy.always-load').Lazy(Object.assign({ visibleOnly: false }, lazyLoadOptions));
    }

    if ($.fn.tooltip) {
        $('[data-toggle="tooltip"]').tooltip();
    }

    /* ----------------------------------------------------------------------
       3. Recent News Expand / Collapse
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.js-news-toggle').forEach(function (btn) {
        var defaultLabel = btn.textContent.trim();
        btn.addEventListener('click', function () {
            var isExpanded = btn.getAttribute('data-expanded') === 'true';
            var extraItems = document.querySelectorAll('#news-section .news-extra');
            extraItems.forEach(function (el) {
                if (isExpanded) {
                    el.classList.add('news-hidden');
                } else {
                    el.classList.remove('news-hidden');
                }
            });
            btn.setAttribute('data-expanded', isExpanded ? 'false' : 'true');
            btn.textContent = isExpanded ? defaultLabel : 'Show less';
        });
    });

    /* ----------------------------------------------------------------------
       4. Publications: Abstract Drawer & All/Selected Filter
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.js-abstract-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var pubItem = btn.closest('.pub-item');
            if (!pubItem) return;
            var drawer = pubItem.querySelector('.pub-abstract-drawer');
            if (!drawer) return;

            var isOpen = drawer.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });

    var expandAllBtn = document.querySelector('.js-expand-all-abstracts');
    if (expandAllBtn) {
        expandAllBtn.addEventListener('click', function () {
            var expanded = expandAllBtn.getAttribute('data-expanded') === 'true';
            var nextState = !expanded;

            document.querySelectorAll('.pub-item').forEach(function (item) {
                if (item.style.display === 'none') return;
                var drawer = item.querySelector('.pub-abstract-drawer');
                var toggle = item.querySelector('.js-abstract-toggle');
                if (drawer) {
                    drawer.classList.toggle('is-open', nextState);
                }
                if (toggle) {
                    toggle.setAttribute('aria-expanded', nextState ? 'true' : 'false');
                }
            });

            expandAllBtn.setAttribute('data-expanded', nextState ? 'true' : 'false');
            expandAllBtn.classList.toggle('is-active', nextState);
            // Update label safely via text node
            var labelText = nextState ? ' Collapse abstracts' : ' Expand abstracts';
            var icon = document.createElement('i');
            icon.className = 'fas fa-align-left mr-1';
            var textNode = document.createTextNode(labelText);
            expandAllBtn.replaceChildren(icon, textNode);
        });
    }

    var pubFilterBtns = document.querySelectorAll('.js-pub-filter');
    if (pubFilterBtns.length > 0) {
        pubFilterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var filterMode = btn.getAttribute('data-filter') || 'all';
                pubFilterBtns.forEach(function (b) { b.classList.remove('is-active'); });
                btn.classList.add('is-active');

                document.querySelectorAll('.js-pub-year-section').forEach(function (sec) {
                    var visibleInYear = 0;
                    sec.querySelectorAll('.pub-item').forEach(function (pub) {
                        var isSelected = pub.getAttribute('data-selected') === 'true';
                        var show = (filterMode === 'all') || isSelected;
                        pub.style.display = show ? '' : 'none';
                        if (show) visibleInYear += 1;
                    });
                    sec.style.display = visibleInYear > 0 ? '' : 'none';
                });
            });
        });
    }

    /* ----------------------------------------------------------------------
       5. Showcase Masonry Grid & Category Filter
       ---------------------------------------------------------------------- */
    var $grid = $('.grid');
    if ($grid.length > 0 && $.fn.masonry) {
        $grid.masonry({
            percentPosition: true,
            itemSelector: '.grid-item:not(.is-filtered-out)',
            columnWidth: '.grid-sizer'
        });

        if ($.fn.imagesLoaded) {
            $grid.imagesLoaded().progress(function () {
                $grid.masonry('layout');
            });
        }

        $grid.find('img').on('load', function () {
            $grid.masonry('layout');
        });
    }

    var galleryFilterBtns = document.querySelectorAll('.js-gallery-filter');
    if (galleryFilterBtns.length > 0) {
        galleryFilterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var targetGroup = btn.getAttribute('data-group') || 'all';
                galleryFilterBtns.forEach(function (b) { b.classList.remove('is-active'); });
                btn.classList.add('is-active');

                document.querySelectorAll('.js-gallery-item').forEach(function (item) {
                    var itemGroup = item.getAttribute('data-group') || '';
                    var match = (targetGroup === 'all') || (itemGroup === targetGroup);
                    if (match) {
                        item.classList.remove('is-filtered-out');
                        item.style.display = '';
                    } else {
                        item.classList.add('is-filtered-out');
                        item.style.display = 'none';
                    }
                });

                if ($grid.length > 0 && $.fn.masonry) {
                    $grid.masonry('reloadItems');
                    $grid.masonry('layout');
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       6. Fullscreen Lightbox (Gallery + Single Publication Figures)
       ---------------------------------------------------------------------- */
    var lightbox = document.getElementById('photo-lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxCounter = document.getElementById('lightbox-counter');
    var btnClose = document.getElementById('lightbox-close');
    var btnPrev = document.getElementById('lightbox-prev');
    var btnNext = document.getElementById('lightbox-next');

    var activeSlides = [];
    var activeIndex = 0;

    function getVisibleGalleryTriggers() {
        var list = [];
        document.querySelectorAll('.js-gallery-trigger').forEach(function (el) {
            var wrapper = el.closest('.js-gallery-item');
            if (!wrapper || !wrapper.classList.contains('is-filtered-out')) {
                list.push({
                    src: el.getAttribute('data-src') || '',
                    caption: el.getAttribute('data-caption') || ''
                });
            }
        });
        return list;
    }

    function renderLightboxSlide() {
        if (!lightbox || activeSlides.length === 0) return;
        var slide = activeSlides[activeIndex];
        lightboxImg.setAttribute('src', slide.src);
        lightboxImg.setAttribute('alt', slide.caption || 'Photo preview');
        lightboxCaption.textContent = slide.caption || '';

        if (activeSlides.length > 1) {
            lightboxCounter.textContent = (activeIndex + 1) + ' / ' + activeSlides.length;
            lightboxCounter.style.display = '';
            btnPrev.style.display = '';
            btnNext.style.display = '';
        } else {
            lightboxCounter.textContent = '';
            lightboxCounter.style.display = 'none';
            btnPrev.style.display = 'none';
            btnNext.style.display = 'none';
        }
    }

    function openLightbox(slides, startIndex) {
        if (!lightbox || !slides || slides.length === 0) return;
        activeSlides = slides;
        activeIndex = Math.max(0, Math.min(startIndex, slides.length - 1));
        renderLightboxSlide();
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.setAttribute('src', '');
        document.body.style.overflow = '';
    }

    function stepLightbox(delta) {
        if (activeSlides.length <= 1) return;
        activeIndex = (activeIndex + delta + activeSlides.length) % activeSlides.length;
        renderLightboxSlide();
    }

    document.querySelectorAll('.js-gallery-trigger').forEach(function (trigger) {
        function handleTriggerOpen() {
            var visibleSlides = getVisibleGalleryTriggers();
            var targetSrc = trigger.getAttribute('data-src') || '';
            var idx = 0;
            for (var i = 0; i < visibleSlides.length; i++) {
                if (visibleSlides[i].src === targetSrc) {
                    idx = i;
                    break;
                }
            }
            openLightbox(visibleSlides, idx);
        }

        trigger.addEventListener('click', handleTriggerOpen);
        trigger.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTriggerOpen();
            }
        });
    });

    document.querySelectorAll('.js-lightbox-single').forEach(function (trigger) {
        trigger.addEventListener('click', function () {
            var src = trigger.getAttribute('data-src') || '';
            var cap = trigger.getAttribute('data-caption') || '';
            if (src) {
                openLightbox([{ src: src, caption: cap }], 0);
            }
        });
    });

    if (btnClose) btnClose.addEventListener('click', closeLightbox);
    if (btnPrev) btnPrev.addEventListener('click', function () { stepLightbox(-1); });
    if (btnNext) btnNext.addEventListener('click', function () { stepLightbox(1); });

    if (lightbox) {
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('keydown', function (e) {
        if (!lightbox || !lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            stepLightbox(-1);
        } else if (e.key === 'ArrowRight') {
            stepLightbox(1);
        }
    });
});
