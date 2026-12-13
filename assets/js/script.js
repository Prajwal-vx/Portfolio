document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const nav = document.getElementById('navLinks');
    const menuButton = document.getElementById('menuToggle');
    const navLinks = nav ? [...nav.querySelectorAll('.nav-link')] : [];
    const mobileNavLinks = [...document.querySelectorAll('.mobile-nav-link')];
    const progress = document.getElementById('progress');

    // Show a simple initials fallback if the portrait fails to load.
    const portrait = document.getElementById('portraitImg');
    const portraitFallback = document.getElementById('portraitFallback');
    if (portrait && portraitFallback) {
        const showFallback = () => { portrait.hidden = true; portraitFallback.style.display = 'grid'; };
        portrait.addEventListener('error', showFallback, { once: true });
        if (portrait.complete && portrait.naturalWidth === 0) showFallback();
    }

    // Keep the compact mobile menu keyboard and touch friendly.
    const setMenu = (open) => {
        nav?.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        menuButton?.setAttribute('aria-expanded', String(open));
        menuButton?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menuButton?.setAttribute('title', open ? 'Close menu' : 'Open menu');
        const menuIcon = menuButton?.querySelector('svg');
        if (menuIcon) menuIcon.innerHTML = open
            ? '<path d="m6 6 12 12M18 6 6 18"/>'
            : '<path d="M4 6h16M4 12h16M4 18h16"/>';
    };
    menuButton?.addEventListener('click', () => setMenu(!nav?.classList.contains('open')));
    navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
    mobileNavLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('click', (event) => {
        if (nav?.classList.contains('open') && !nav.contains(event.target) && !menuButton?.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && nav?.classList.contains('open')) {
            setMenu(false);
            menuButton?.focus();
        }
    });
    window.matchMedia('(min-width: 961px)').addEventListener?.('change', event => {
        if (event.matches) setMenu(false);
    });

    // Keep the active state in sync with the sections represented in the menu.
    let scrollQueued = false;
    const updateScrollState = () => {
        const sections = [...document.querySelectorAll('main section[id]')];
        let current = 'home';
        for (const section of sections) {
            if (section.getBoundingClientRect().top <= window.innerHeight * 0.36) current = section.id;
        }
        [...navLinks, ...mobileNavLinks].forEach(link => {
            const active = link.getAttribute('href') === `#${current}`;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        const total = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) progress.style.width = `${total > 0 ? Math.min(100, Math.max(0, window.scrollY / total * 100)) : 0}%`;
        header?.classList.toggle('scrolled', window.scrollY > 10);
        scrollQueued = false;
    };
    const queueScrollState = () => {
        if (!scrollQueued) {
            scrollQueued = true;
            window.requestAnimationFrame(updateScrollState);
        }
    };
    window.addEventListener('scroll', queueScrollState, { passive: true });
    window.addEventListener('resize', queueScrollState, { passive: true });
    updateScrollState();

    // A soft accent glow follows the pointer across the hero (smoothly eased).
    const hero = document.querySelector('.hero');
    if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let targetX = 74;
        let targetY = 26;
        let currentX = 74;
        let currentY = 26;
        let rafId = null;
        const tick = () => {
            currentX += (targetX - currentX) * 0.08;
            currentY += (targetY - currentY) * 0.08;
            hero.style.setProperty('--mx', `${currentX}%`);
            hero.style.setProperty('--my', `${currentY}%`);
            if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
        };
        hero.addEventListener('pointermove', event => {
            const rect = hero.getBoundingClientRect();
            targetX = ((event.clientX - rect.left) / rect.width) * 100;
            targetY = ((event.clientY - rect.top) / rect.height) * 100;
            if (!rafId) rafId = window.requestAnimationFrame(tick);
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
            targetX = 74;
            targetY = 26;
            if (!rafId) rafId = window.requestAnimationFrame(tick);
        }, { passive: true });
    }

    // Reveal content as it enters view; content remains visible without the API.
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const observer = new IntersectionObserver((entries, instance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    instance.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        revealItems.forEach(item => observer.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('visible'));
    }

    // The learning loop updates one concise panel without moving the layout.
    const workflowSteps = [...document.querySelectorAll('.workflow-step')];
    const workflowTitle = document.getElementById('workflowTitle');
    const workflowCopy = document.getElementById('workflowCopy');
    workflowSteps.forEach(button => button.addEventListener('click', () => {
        workflowSteps.forEach(step => {
            const selected = step === button;
            step.classList.toggle('active', selected);
            step.setAttribute('aria-pressed', String(selected));
        });
        if (workflowTitle) workflowTitle.textContent = button.dataset.title || '';
        if (workflowCopy) workflowCopy.textContent = button.dataset.copy || '';
    }));

    // This form opens a prefilled email draft; it does not send or store data.
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const formFields = [
        { input: document.getElementById('contactName'), error: document.getElementById('nameError'), emptyMessage: 'Enter your name.' },
        { input: document.getElementById('contactEmail'), error: document.getElementById('emailError'), emptyMessage: 'Enter your email address.' },
        { input: document.getElementById('contactMessage'), error: document.getElementById('messageError'), emptyMessage: 'Add a few details about your project.' }
    ];
    const clearFieldError = ({ input, error }) => {
        input?.removeAttribute('aria-invalid');
        if (error) { error.hidden = true; error.textContent = ''; }
    };
    formFields.forEach(field => field.input?.addEventListener('input', () => {
        const value = field.input.value.trim();
        if (value && field.input.validity.valid) clearFieldError(field);
        if (formStatus) { formStatus.textContent = ''; delete formStatus.dataset.state; }
    }));
    contactForm?.addEventListener('submit', event => {
        event.preventDefault();
        let firstInvalid = null;
        let invalidCount = 0;
        formFields.forEach(field => {
            const { input, error, emptyMessage } = field;
            if (!input) return;
            const value = input.value.trim();
            if (value && input.validity.valid) {
                clearFieldError(field);
                return;
            }
            invalidCount += 1;
            if (!firstInvalid) firstInvalid = input;
            input.setAttribute('aria-invalid', 'true');
            if (error) {
                error.textContent = value ? 'Enter a valid email address.' : emptyMessage;
                error.hidden = false;
            }
        });
        if (firstInvalid) {
            if (formStatus) {
                formStatus.dataset.state = 'error';
                formStatus.textContent = invalidCount === 1
                    ? 'Check the highlighted field and try again.'
                    : 'Check the highlighted fields and try again.';
            }
            firstInvalid.focus();
            return;
        }
        const name = formFields[0].input.value.trim();
        const email = formFields[1].input.value.trim();
        const message = formFields[2].input.value.trim();
        const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        formStatus.dataset.state = 'info';
        formStatus.textContent = 'Your email app should open with a draft. This page does not send the message.';
        window.location.href = `mailto:prajwalu143@gmail.com?subject=${subject}&body=${body}`;
    });

    const certificatesGrid = document.getElementById('certificatesGrid');
    const certificatesEmpty = document.getElementById('certificatesEmpty');
    const certificatesError = document.getElementById('certificatesError');
    if (certificatesGrid) {
        const loadCertificates = async () => {
            try {
                const response = await fetch('assets/certificates/certificates.json');
                if (!response.ok) throw new Error(`Certificate list request failed: ${response.status}`);
                const certificates = await response.json();
                if (!Array.isArray(certificates)) throw new Error('Certificate list must be a JSON array.');

                const directoryUrl = new URL('assets/certificates/', document.baseURI);
                certificates.forEach(certificate => {
                    if (!certificate || ['title', 'issuer', 'file'].some(key =>
                        typeof certificate[key] !== 'string' || !certificate[key].trim()
                    )) {
                        throw new Error('Each certificate needs a title, issuer, and file path.');
                    }

                    const fileUrl = new URL(certificate.file, document.baseURI);
                    if (fileUrl.origin !== window.location.origin ||
                        !fileUrl.pathname.startsWith(directoryUrl.pathname) ||
                        !/\.(pdf|png|jpe?g|webp)$/i.test(fileUrl.pathname)) {
                        throw new Error(`Invalid certificate file path: ${certificate.file}`);
                    }

                    const card = document.createElement('article');
                    card.className = 'certificate-card';

                    const top = document.createElement('div');
                    top.className = 'certificate-card-top';
                    const icon = document.createElement('span');
                    icon.className = 'certificate-icon';
                    icon.setAttribute('aria-hidden', 'true');
                    icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2Z"/><path d="M9 8h6M9 12h6"/></svg>';
                    top.append(icon);

                    if (certificate.year) {
                        const year = document.createElement('span');
                        year.className = 'certificate-date';
                        year.textContent = certificate.year;
                        top.append(year);
                    }

                    const title = document.createElement('h3');
                    title.textContent = certificate.title;
                    const issuer = document.createElement('p');
                    issuer.className = 'certificate-issuer';
                    issuer.textContent = certificate.issuer;

                    const link = document.createElement('a');
                    link.href = fileUrl.href;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.append(document.createTextNode('View certificate '));
                    const arrow = document.createElement('span');
                    arrow.setAttribute('aria-hidden', 'true');
                    arrow.textContent = '↗';
                    link.append(arrow);

                    card.append(top, title, issuer, link);
                    certificatesGrid.append(card);
                });

                if (certificatesEmpty) certificatesEmpty.hidden = certificates.length > 0;
            } catch (error) {
                console.error('Unable to load portfolio certificates.', error);
                if (certificatesError) certificatesError.hidden = false;
            } finally {
                certificatesGrid.setAttribute('aria-busy', 'false');
            }
        };
        loadCertificates();
    }

    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
});
