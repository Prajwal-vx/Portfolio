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
    let revealObserver = null;
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        revealObserver = new IntersectionObserver((entries, instance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    instance.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        revealItems.forEach(item => revealObserver.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('visible'));
    }
    const revealElement = element => {
        element.classList.add('reveal');
        if (revealObserver) revealObserver.observe(element);
        else element.classList.add('visible');
    };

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
    const certificateViewer = document.getElementById('certificateViewer');
    const certificateViewerTitle = document.getElementById('certificateViewerTitle');
    const certificateViewerIssuer = document.getElementById('certificateViewerIssuer');
    const certificateViewerPreview = document.getElementById('certificateViewerPreview');
    const certificateViewerOriginal = document.getElementById('certificateViewerOriginal');
    const certificateViewerClose = document.getElementById('certificateViewerClose');
    const certificateAdminPanel = document.getElementById('certificateAdminPanel');
    const certificateManageToggle = document.getElementById('certificateManageToggle');
    const certificateSetupMessage = document.getElementById('certificateSetupMessage');
    const certificateLoginForm = document.getElementById('certificateLoginForm');
    const certificateUploadForm = document.getElementById('certificateUploadForm');
    const certificateAdminStatus = document.getElementById('certificateAdminStatus');
    const supabaseConfig = window.PORTFOLIO_SUPABASE_CONFIG || {};
    const supabaseUrl = typeof supabaseConfig.url === 'string' ? supabaseConfig.url.trim().replace(/\/+$/, '') : '';
    const supabaseAnonKey = typeof supabaseConfig.anonKey === 'string' ? supabaseConfig.anonKey.trim() : '';
    const supabaseConfigured = /^https:\/\/[^/]+$/.test(supabaseUrl) && Boolean(supabaseAnonKey);
    const sessionStorageKey = 'portfolioCertificateSession';
    const maxCertificateBytes = 10 * 1024 * 1024;
    const mimeTypes = {
        pdf: 'application/pdf',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp'
    };
    let authSession = null;

    try {
        const savedSession = sessionStorage.getItem(sessionStorageKey);
        authSession = savedSession ? JSON.parse(savedSession) : null;
        if (!authSession?.access_token || !authSession?.refresh_token || !authSession?.user?.id) authSession = null;
    } catch (error) {
        console.warn('Unable to restore the certificate admin session.', error);
        sessionStorage.removeItem(sessionStorageKey);
    }

    const saveAuthSession = session => {
        authSession = {
            ...session,
            expires_at: Date.now() + Number(session.expires_in || 3600) * 1000
        };
        sessionStorage.setItem(sessionStorageKey, JSON.stringify(authSession));
    };
    const clearAuthSession = () => {
        authSession = null;
        sessionStorage.removeItem(sessionStorageKey);
    };
    const supabaseRequest = async (path, { method = 'GET', token = supabaseAnonKey, body, headers = {} } = {}) => {
        if (!supabaseConfigured) throw new Error('Certificate uploads are not configured.');
        const requestHeaders = {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${token}`,
            ...headers
        };
        let requestBody = body;
        if (body && typeof body !== 'string' && !(body instanceof Blob)) {
            requestHeaders['Content-Type'] = 'application/json';
            requestBody = JSON.stringify(body);
        }

        const response = await fetch(`${supabaseUrl}${path}`, {
            method,
            headers: requestHeaders,
            body: requestBody
        });
        const responseText = await response.text();
        let payload = null;
        if (responseText) {
            try {
                payload = JSON.parse(responseText);
            } catch {
                payload = responseText;
            }
        }
        if (!response.ok) {
            const message = payload && typeof payload === 'object'
                ? payload.message || payload.msg || payload.error_description || payload.error
                : '';
            const error = new Error(message || `Certificate service request failed (${response.status}).`);
            error.status = response.status;
            throw error;
        }
        return payload;
    };
    const getAuthSession = async () => {
        if (!authSession?.access_token || !authSession?.refresh_token) {
            throw new Error('Sign in to manage certificates.');
        }
        if (authSession.expires_at <= Date.now() + 60000) {
            const refreshedSession = await supabaseRequest('/auth/v1/token?grant_type=refresh_token', {
                method: 'POST',
                body: { refresh_token: authSession.refresh_token }
            });
            if (!refreshedSession?.access_token || !refreshedSession?.refresh_token) {
                clearAuthSession();
                throw new Error('Your session expired. Sign in again.');
            }
            saveAuthSession(refreshedSession);
        }
        return authSession;
    };
    const setAdminStatus = (message, state = '') => {
        if (!certificateAdminStatus) return;
        certificateAdminStatus.textContent = message;
        if (state) certificateAdminStatus.dataset.state = state;
        else delete certificateAdminStatus.dataset.state;
    };
    const updateAdminForms = () => {
        if (!certificateSetupMessage || !certificateLoginForm || !certificateUploadForm) return;
        certificateSetupMessage.hidden = supabaseConfigured;
        certificateLoginForm.hidden = !supabaseConfigured || Boolean(authSession?.access_token);
        certificateUploadForm.hidden = !supabaseConfigured || !authSession?.access_token;
    };
    const getCertificateFileUrl = filePath => {
        const directoryUrl = new URL('assets/certificates/', document.baseURI);
        const fileUrl = new URL(filePath, document.baseURI);
        if (fileUrl.origin !== window.location.origin ||
            !fileUrl.pathname.startsWith(directoryUrl.pathname) ||
            !/\.(pdf|png|jpe?g|webp)$/i.test(fileUrl.pathname)) {
            throw new Error(`Invalid certificate file path: ${filePath}`);
        }
        return fileUrl.href;
    };
    const getPublicStorageUrl = filePath => {
        if (typeof filePath !== 'string' || filePath.split('/').some(part => !part || part === '.' || part === '..')) {
            throw new Error('The certificate service returned an invalid file path.');
        }
        const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
        return `${supabaseUrl}/storage/v1/object/public/certificates/${encodedPath}`;
    };
    const openCertificateViewer = certificate => {
        if (!certificateViewer || !certificateViewerTitle || !certificateViewerIssuer ||
            !certificateViewerPreview || !certificateViewerOriginal) {
            window.open(certificate.fileUrl, '_blank', 'noopener');
            return;
        }
        certificateViewerTitle.textContent = certificate.title;
        certificateViewerIssuer.textContent = certificate.issuer;
        certificateViewerPreview.replaceChildren();
        certificateViewerOriginal.href = certificate.fileUrl;
        const isPdf = /\.pdf$/i.test(new URL(certificate.fileUrl).pathname);
        if (isPdf) {
            const frame = document.createElement('iframe');
            frame.src = certificate.fileUrl;
            frame.title = `${certificate.title} certificate`;
            frame.loading = 'lazy';
            certificateViewerPreview.append(frame);
        } else {
            const image = document.createElement('img');
            image.src = certificate.fileUrl;
            image.alt = certificate.title;
            image.decoding = 'async';
            certificateViewerPreview.append(image);
        }
        if (typeof certificateViewer.showModal === 'function') certificateViewer.showModal();
        else window.open(certificate.fileUrl, '_blank', 'noopener');
    };

    const renderCertificates = certificates => {
        certificatesGrid.replaceChildren();
        certificates.forEach((certificate, index) => {
            const card = document.createElement('article');
            card.className = `certificate-card reveal reveal-delay-${Math.min(index, 4)}`;

            const preview = document.createElement('button');
            preview.className = 'certificate-preview';
            preview.type = 'button';
            preview.setAttribute('aria-label', `View ${certificate.title} certificate`);
            const isImage = /\.(png|jpe?g|webp)$/i.test(new URL(certificate.fileUrl).pathname);
            if (isImage) {
                const image = document.createElement('img');
                image.src = certificate.fileUrl;
                image.alt = '';
                image.loading = 'lazy';
                image.decoding = 'async';
                preview.append(image);
            } else {
                const placeholder = document.createElement('span');
                placeholder.className = 'certificate-preview-placeholder';
                placeholder.setAttribute('aria-hidden', 'true');
                placeholder.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h8M8 17h8"/></svg>';
                preview.append(placeholder);
            }
            const hint = document.createElement('span');
            hint.className = 'certificate-preview-hint';
            hint.textContent = 'Preview certificate ↗';
            preview.append(hint);
            const format = document.createElement('span');
            format.className = 'certificate-format';
            format.textContent = isImage ? 'Image' : 'PDF';
            preview.append(format);
            preview.addEventListener('click', () => openCertificateViewer(certificate));

            const body = document.createElement('div');
            body.className = 'certificate-card-body';
            const top = document.createElement('div');
            top.className = 'certificate-card-top';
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
            const actions = document.createElement('div');
            actions.className = 'certificate-card-actions';
            const openButton = document.createElement('button');
            openButton.className = 'certificate-open-link';
            openButton.type = 'button';
            openButton.textContent = 'View certificate ↗';
            openButton.addEventListener('click', () => openCertificateViewer(certificate));
            actions.append(openButton);
            if (certificate.id && authSession?.user?.id === certificate.ownerId) {
                const deleteButton = document.createElement('button');
                deleteButton.className = 'certificate-delete';
                deleteButton.type = 'button';
                deleteButton.textContent = 'Remove';
                deleteButton.addEventListener('click', () => deleteCertificate(certificate));
                actions.append(deleteButton);
            }
            body.append(top, title, issuer, actions);
            card.append(preview, body);
            certificatesGrid.append(card);
            revealElement(card);
        });
        certificatesEmpty.hidden = certificates.length > 0;
        if (certificates.length === 0) revealElement(certificatesEmpty);
    };

    const loadCertificates = async () => {
        certificatesError.hidden = true;
        try {
            const response = await fetch('assets/certificates/certificates.json');
            if (!response.ok) throw new Error(`Certificate list request failed (${response.status}).`);
            const staticCertificates = await response.json();
            if (!Array.isArray(staticCertificates)) throw new Error('The local certificate list must be a JSON array.');
            const certificates = staticCertificates.map(certificate => {
                if (!certificate || ['title', 'issuer', 'file'].some(key =>
                    typeof certificate[key] !== 'string' || !certificate[key].trim()
                )) {
                    throw new Error('Each local certificate needs a title, issuer, and file path.');
                }
                return {
                    title: certificate.title.trim(),
                    issuer: certificate.issuer.trim(),
                    year: certificate.year ? String(certificate.year) : '',
                    fileUrl: getCertificateFileUrl(certificate.file)
                };
            });

            if (supabaseConfigured) {
                try {
                    const uploadedCertificates = await supabaseRequest(
                        '/rest/v1/certificates?select=id,owner_id,title,issuer,year,file_path,created_at&order=created_at.desc'
                    );
                    if (!Array.isArray(uploadedCertificates)) throw new Error('The certificate service returned an invalid list.');
                    uploadedCertificates.forEach(certificate => {
                        if (!certificate || !certificate.id || !certificate.owner_id || !certificate.title || !certificate.issuer || !certificate.file_path) {
                            throw new Error('The certificate service returned an incomplete certificate record.');
                        }
                        certificates.push({
                            id: certificate.id,
                            ownerId: certificate.owner_id,
                            filePath: certificate.file_path,
                            title: certificate.title,
                            issuer: certificate.issuer,
                            year: certificate.year ? String(certificate.year) : '',
                            fileUrl: getPublicStorageUrl(certificate.file_path)
                        });
                    });
                } catch (error) {
                    console.error('Unable to load online portfolio certificates.', error);
                    certificatesError.textContent = 'Online certificates could not be loaded. The certificates bundled with the site are still shown.';
                    certificatesError.hidden = false;
                    revealElement(certificatesError);
                }
            }
            renderCertificates(certificates);
        } catch (error) {
            console.error('Unable to load portfolio certificates.', error);
            certificatesError.textContent = 'Certificates could not be loaded. Please try again later.';
            certificatesError.hidden = false;
            revealElement(certificatesError);
        } finally {
            certificatesGrid.setAttribute('aria-busy', 'false');
        }
    };

    const deleteCertificate = async certificate => {
        if (!window.confirm(`Remove "${certificate.title}" from the public gallery?`)) return;
        setAdminStatus('Removing certificate…');
        try {
            const session = await getAuthSession();
            await supabaseRequest(`/rest/v1/certificates?id=eq.${encodeURIComponent(certificate.id)}`, {
                method: 'DELETE',
                token: session.access_token
            });
            try {
                await supabaseRequest(`/storage/v1/object/certificates/${certificate.filePath.split('/').map(encodeURIComponent).join('/')}`, {
                    method: 'DELETE',
                    token: session.access_token
                });
                setAdminStatus('Certificate removed.');
            } catch (error) {
                console.error('Certificate was removed from the gallery, but its file could not be deleted.', error);
                setAdminStatus('Certificate removed from the gallery, but its file may need manual cleanup in Supabase Storage.', 'error');
            }
            await loadCertificates();
        } catch (error) {
            console.error('Unable to remove the certificate.', error);
            if (error.status === 401) {
                clearAuthSession();
                updateAdminForms();
                await loadCertificates();
            }
            setAdminStatus(`Could not remove the certificate: ${error.message}`, 'error');
        }
    };

    certificateViewerClose?.addEventListener('click', () => certificateViewer?.close());
    certificateViewer?.addEventListener('click', event => {
        if (event.target === certificateViewer) certificateViewer.close();
    });

    certificateManageToggle?.addEventListener('click', () => {
        const open = certificateAdminPanel.hidden;
        certificateAdminPanel.hidden = !open;
        certificateManageToggle.setAttribute('aria-expanded', String(open));
        if (open) updateAdminForms();
    });

    certificateLoginForm?.addEventListener('submit', async event => {
        event.preventDefault();
        const submitButton = certificateLoginForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        setAdminStatus('Signing in…');
        try {
            const session = await supabaseRequest('/auth/v1/token?grant_type=password', {
                method: 'POST',
                body: {
                    email: document.getElementById('certificateAdminEmail').value.trim(),
                    password: document.getElementById('certificateAdminPassword').value
                }
            });
            if (!session?.access_token || !session?.refresh_token || !session?.user?.id) {
                throw new Error('Supabase returned an incomplete sign-in session.');
            }
            saveAuthSession(session);
            certificateLoginForm.reset();
            updateAdminForms();
            await loadCertificates();
            setAdminStatus('Signed in. You can now add or remove certificates.');
        } catch (error) {
            console.error('Certificate administrator sign-in failed.', error);
            setAdminStatus(`Sign-in failed: ${error.message}`, 'error');
        } finally {
            submitButton.disabled = false;
        }
    });

    certificateUploadForm?.addEventListener('submit', async event => {
        event.preventDefault();
        const submitButton = certificateUploadForm.querySelector('button[type="submit"]');
        const title = document.getElementById('certificateTitle').value.trim();
        const issuer = document.getElementById('certificateIssuer').value.trim();
        const year = document.getElementById('certificateYear').value.trim();
        const file = document.getElementById('certificateFile').files[0];
        const extension = file?.name.split('.').pop().toLowerCase();
        if (!file || !mimeTypes[extension] || (file.type && file.type !== mimeTypes[extension])) {
            setAdminStatus('Choose a PDF, PNG, JPG, JPEG, or WEBP certificate file.', 'error');
            return;
        }
        if (file.size > maxCertificateBytes) {
            setAdminStatus('The certificate file must be 10 MB or smaller.', 'error');
            return;
        }
        if (year && !/^\d{4}$/.test(year)) {
            setAdminStatus('Enter a four-digit year, or leave the year empty.', 'error');
            return;
        }

        submitButton.disabled = true;
        setAdminStatus('Uploading certificate…');
        let uploadedPath = '';
        let session = null;
        try {
            session = await getAuthSession();
            const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-120);
            uploadedPath = `${session.user.id}/${window.crypto.randomUUID()}-${safeFileName}`;
            await supabaseRequest(`/storage/v1/object/certificates/${uploadedPath.split('/').map(encodeURIComponent).join('/')}`, {
                method: 'POST',
                token: session.access_token,
                body: file,
                headers: { 'Content-Type': mimeTypes[extension], 'x-upsert': 'false' }
            });
            await supabaseRequest('/rest/v1/certificates', {
                method: 'POST',
                token: session.access_token,
                body: { title, issuer, year: year || null, file_path: uploadedPath }
            });
            certificateUploadForm.reset();
            setAdminStatus('Certificate uploaded and added to the public gallery.');
            await loadCertificates();
        } catch (error) {
            console.error('Certificate upload failed.', error);
            let message = `Upload failed: ${error.message}`;
            if (uploadedPath && session) {
                try {
                    await supabaseRequest(`/storage/v1/object/certificates/${uploadedPath.split('/').map(encodeURIComponent).join('/')}`, {
                        method: 'DELETE',
                        token: session.access_token
                    });
                } catch (cleanupError) {
                    console.error('Unable to remove the incomplete certificate upload.', cleanupError);
                    message += ' The uploaded file may need manual cleanup in Supabase Storage.';
                }
            }
            if (error.status === 401) {
                clearAuthSession();
                updateAdminForms();
            }
            setAdminStatus(message, 'error');
        } finally {
            submitButton.disabled = false;
        }
    });

    document.getElementById('certificateSignOut')?.addEventListener('click', () => {
        clearAuthSession();
        updateAdminForms();
        loadCertificates();
        setAdminStatus('Signed out.');
    });

    loadCertificates();
    updateAdminForms();

    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
});
