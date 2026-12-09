(() => {
    'use strict';

    const SOLUTIONS = Object.freeze({
        electrolysis: {
            number: '01',
            title: 'Электролизные установки',
            lead: 'Автоматизированное получение низкоконцентрированного гипохлорита натрия из поваренной соли непосредственно на объекте.',
            description: 'Подготовленный солевой раствор проходит через электролизёр. Полученный безопасный дезинфицирующий раствор автоматически дозируется по показаниям приборов контроля.',
            image: 'images/equipment/direct-electrolysis.webp',
            href: 'equipment.html#electrolysis',
            contactHref: 'contact.html?equipment=direct-electrolysis',
            specs: [
                ['Производительность', 'по заданию проекта'],
                ['Концентрация продукта', 'до 8 г/л'],
                ['Режим работы', 'автоматический'],
                ['Исполнение', 'модульное / контейнерное']
            ]
        },
        automation: {
            number: '02',
            title: 'АСУ ТП и автоматика',
            lead: 'Полный контроль технологического процесса: от локального шкафа управления до диспетчеризации всего комплекса.',
            description: 'Контроллер собирает данные с датчиков, выполняет алгоритмы и управляет исполнительными механизмами. Оператор получает мнемосхемы, архив событий и ключевых параметров.',
            image: 'images/equipment/control-cabinet.jpg',
            href: 'equipment.html#automation',
            contactHref: 'contact.html?equipment=control-cabinet',
            specs: [
                ['Контроллеры', 'Siemens / ОВЕН / Schneider'],
                ['Интерфейсы', 'Modbus, Ethernet, RS-485'],
                ['Диспетчеризация', 'SCADA / Web HMI'],
                ['Документация', 'полный комплект ЭД']
            ]
        },
        water: {
            number: '03',
            title: 'Системы водоподготовки',
            lead: 'Комплексные технологические линии для промышленной, питьевой и технической воды с заданными показателями качества.',
            description: 'Состав ступеней определяется анализом исходной воды: механическая и сорбционная фильтрация, обезжелезивание, умягчение, мембранное разделение и обеззараживание.',
            image: 'images/equipment/iron-removal.webp',
            href: 'equipment.html#water-prep',
            contactHref: 'contact.html?equipment=modular-water-treatment',
            specs: [
                ['Производительность', 'индивидуальный расчёт'],
                ['Автоматизация', 'до 100%'],
                ['Технологии', 'фильтрация / RO / UF'],
                ['Компоновка', 'рамная / блочно-модульная']
            ]
        }
    });

    const QUERY_TOPICS = Object.freeze({
        equipment: {
            'iron-removal': 'Станция обезжелезивания',
            'water-softener': 'Установка умягчения',
            'reverse-osmosis': 'Система обратного осмоса',
            'modular-water-treatment': 'Блочно-модульная станция',
            'direct-electrolysis': 'Установка прямого электролиза',
            'electrocoagulator': 'Электрокоагулятор',
            'membrane-electrolysis': 'Установка мембранного электролиза',
            'industrial-uv': 'Промышленный УФ-стерилизатор',
            'uv-components': 'УФ-лампы и комплектующие',
            'control-cabinet': 'Шкаф управления АСУ ТП',
            'operator-panel': 'Панель оператора',
            'remote-monitoring': 'Система удалённого мониторинга',
            'water-treatment-reagents': 'Реагенты для водоочистки',
            'filter-media': 'Фильтрующие загрузки',
            'pumps': 'Насосное оборудование',
            'instrumentation': 'Контрольно-измерительные приборы',
            'pipe-fittings': 'Трубопроводная арматура'
        },
        service: {
            'design': 'Проектирование систем водоочистки',
            'montazh': 'Монтаж оборудования',
            'audit': 'Технический аудит систем водоочистки',
            'modernization': 'Модернизация и оптимизация',
            'pnr': 'Пусконаладочные работы',
            'repair': 'Ремонт и сервисное обслуживание'
        },
        document: {
            'certificate': 'Сертификат соответствия ГОСТ',
            'sro': 'Допуск СРО и лицензии',
            'sez': 'Санитарно-эпидемиологическое заключение / СГР',
            'iso-9001': 'Сертификат ISO 9001',
            'manuals': 'Технические паспорта и руководства',
            'standards': 'Перечень ГОСТ и СанПиН'
        }
    });

    const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    class PageScrollLock {
        constructor(body) {
            this.body = body;
            this.reasons = new Set();
        }

        lock(reason) {
            this.reasons.add(reason);
            this.sync();
        }

        unlock(reason) {
            this.reasons.delete(reason);
            this.sync();
        }

        sync() {
            this.body.classList.toggle('modal-open', this.reasons.size > 0);
        }
    }

    class HeaderController {
        constructor(header) {
            this.header = header;
            this.update = this.update.bind(this);
        }

        init() {
            if (!this.header) return;
            this.update();
            window.addEventListener('scroll', this.update, { passive: true });
        }

        update() {
            this.header.classList.toggle('is-scrolled', window.scrollY > 24);
        }
    }

    class NavigationController {
        constructor({ button, nav, scrollLock }) {
            this.button = button;
            this.nav = nav;
            this.scrollLock = scrollLock;
            this.close = this.close.bind(this);
            this.handleKeydown = this.handleKeydown.bind(this);
            this.handleResize = this.handleResize.bind(this);
        }

        init() {
            this.markCurrentPage();
            if (!this.button || !this.nav) return;

            this.button.addEventListener('click', () => this.toggle());
            this.nav.querySelectorAll('a').forEach(link => link.addEventListener('click', this.close));
            window.addEventListener('keydown', this.handleKeydown);
            window.addEventListener('resize', this.handleResize);
        }

        markCurrentPage() {
            if (!this.nav) return;
            const currentPath = window.location.pathname;
            const isEquipmentDetail = currentPath.includes('/equipment/');

            this.nav.querySelectorAll('a:not(.site-nav-cta)').forEach(link => {
                const linkPath = new URL(link.href, document.baseURI).pathname;
                const isCurrent = linkPath === currentPath
                    || (currentPath === '/' && linkPath.endsWith('/index.html'))
                    || (isEquipmentDetail && linkPath.endsWith('/equipment.html'));
                if (isCurrent) {
                    link.setAttribute('aria-current', 'page');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        }

        toggle() {
            const shouldOpen = this.button.getAttribute('aria-expanded') !== 'true';
            shouldOpen ? this.open() : this.close(true);
        }

        open() {
            this.nav.classList.add('is-ready', 'is-open');
            this.button.setAttribute('aria-expanded', 'true');
            this.button.setAttribute('aria-label', 'Закрыть меню');
            this.scrollLock.lock('navigation');
        }

        close(restoreFocus = false) {
            if (!this.button || !this.nav) return;
            const wasOpen = this.nav.classList.contains('is-open');
            this.button.setAttribute('aria-expanded', 'false');
            this.button.setAttribute('aria-label', 'Открыть меню');
            this.nav.classList.remove('is-open');
            this.scrollLock.unlock('navigation');
            if (wasOpen && restoreFocus === true) {
                this.button.focus();
            }
        }

        handleKeydown(event) {
            if (!this.nav.classList.contains('is-open')) return;
            if (event.key === 'Escape') {
                this.close(true);
                return;
            }
            if (event.key !== 'Tab') return;

            const focusables = [this.button, ...this.nav.querySelectorAll(FOCUSABLE_SELECTOR)];
            if (focusables.length === 0) return;

            const first = focusables[0];
            const last = focusables.at(-1);
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }

        handleResize() {
            if (window.innerWidth > 900) {
                this.nav.classList.remove('is-ready');
                this.close(false);
            }
        }
    }

    class SolutionModal {
        constructor({ modal, scrollLock, solutions }) {
            this.modal = modal;
            this.scrollLock = scrollLock;
            this.solutions = solutions;
            this.panel = modal?.querySelector('.modal-panel') || null;
            this.lastFocused = null;
            this.activeTrigger = null;
            this.close = this.close.bind(this);
            this.handleKeydown = this.handleKeydown.bind(this);
        }

        init() {
            if (!this.modal || !this.panel) return;

            document.querySelectorAll('[data-solution]').forEach(trigger => {
                trigger.setAttribute('aria-controls', this.modal.id);
                trigger.setAttribute('aria-expanded', 'false');
                trigger.addEventListener('click', () => this.open(trigger));
            });
            this.modal.querySelectorAll('[data-close-modal]').forEach(element => {
                element.addEventListener('click', this.close);
            });
            window.addEventListener('keydown', this.handleKeydown);
        }

        open(trigger) {
            const solution = this.solutions[trigger.dataset.solution];
            if (!solution) return;

            this.lastFocused = document.activeElement;
            this.activeTrigger = trigger;
            this.render(solution);
            trigger.setAttribute('aria-expanded', 'true');
            this.modal.classList.add('is-open');
            this.modal.setAttribute('aria-hidden', 'false');
            this.scrollLock.lock('solution-modal');
            window.requestAnimationFrame(() => this.panel.focus());
        }

        render(solution) {
            this.setText('[data-modal-number]', solution.number);
            this.setText('[data-modal-title]', solution.title);
            this.setText('[data-modal-lead]', solution.lead);
            this.setText('[data-modal-description]', solution.description);

            const image = this.modal.querySelector('[data-modal-image]');
            if (image) {
                image.src = solution.image;
                image.alt = solution.title;
            }

            const specs = this.modal.querySelector('[data-modal-specs]');
            if (specs) {
                const rows = solution.specs.map(([label, value]) => {
                    const row = document.createElement('tr');
                    [label, value].forEach(text => {
                        const cell = document.createElement('td');
                        cell.textContent = text;
                        row.appendChild(cell);
                    });
                    return row;
                });
                specs.replaceChildren(...rows);
            }

            const detailLink = this.modal.querySelector('[data-modal-detail]');
            if (detailLink) detailLink.href = solution.href;

            const contactLink = this.modal.querySelector('[data-modal-contact]');
            if (contactLink && solution.contactHref) contactLink.href = solution.contactHref;
        }

        setText(selector, value) {
            const element = this.modal.querySelector(selector);
            if (element) element.textContent = value;
        }

        close() {
            if (!this.modal.classList.contains('is-open')) return;
            this.modal.classList.remove('is-open');
            this.modal.setAttribute('aria-hidden', 'true');
            this.activeTrigger?.setAttribute('aria-expanded', 'false');
            this.scrollLock.unlock('solution-modal');
            this.lastFocused?.focus();
            this.activeTrigger = null;
        }

        handleKeydown(event) {
            if (!this.modal.classList.contains('is-open')) return;
            if (event.key === 'Escape') {
                this.close();
                return;
            }
            if (event.key !== 'Tab') return;

            const focusable = [...this.panel.querySelectorAll(FOCUSABLE_SELECTOR)];
            if (focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable.at(-1);
            if (event.shiftKey && (document.activeElement === first || document.activeElement === this.panel)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    }

    class ContactFormController {
        constructor(form) {
            this.form = form;
            this.contextText = '';
            this.statusEl = form?.querySelector('[data-form-status]') || null;
            this.contextEl = form?.querySelector('[data-form-context]') || form?.parentElement?.querySelector('[data-form-context]') || null;
            this.handleSubmit = this.handleSubmit.bind(this);
        }

        init() {
            if (!this.form) return;
            this.applyQueryContext();
            this.form.addEventListener('submit', this.handleSubmit);
        }

        applyQueryContext() {
            const params = new URLSearchParams(window.location.search);
            const entries = [
                ['equipment', 'Оборудование'],
                ['service', 'Услуга'],
                ['document', 'Документ']
            ];

            for (const [key, prefix] of entries) {
                const raw = params.get(key);
                if (!raw) continue;
                const label = QUERY_TOPICS[key]?.[raw] || raw;
                this.contextText = `${prefix}: ${label}`;
                if (this.contextEl) {
                    this.contextEl.textContent = `Запрос по теме — ${this.contextText}`;
                    this.contextEl.hidden = false;
                }
                const messageField = this.form.querySelector('textarea[name="message"]');
                if (messageField && !messageField.value.trim()) {
                    messageField.value = `Здравствуйте! Интересует: ${label}. Прошу связаться для расчёта и консультации.`;
                }
                break;
            }
        }

        async handleSubmit(event) {
            event.preventDefault();
            const formData = new FormData(this.form);
            const name = String(formData.get('name') || '').trim();
            const phone = String(formData.get('phone') || '').trim();
            const message = String(formData.get('message') || '').trim();
            const consent = this.form.querySelector('input[name="consent"]')?.checked ?? true;

            if (name.length < 2) {
                this.setStatus('Пожалуйста, укажите ваше имя.', true);
                return;
            }
            if (phone.replace(/\D/g, '').length < 7) {
                this.setStatus('Пожалуйста, укажите корректный номер телефона.', true);
                return;
            }
            if (!consent) {
                this.setStatus('Необходимо согласие с политикой конфиденциальности.', true);
                return;
            }

            const submitButton = this.form.querySelector('button[type="submit"]');
            if (submitButton) submitButton.disabled = true;
            this.setStatus('Отправка заявки...', false);

            try {
                if (window.location.protocol === 'file:') {
                    throw new Error('offline');
                }
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, phone, message, context: this.contextText, consent })
                });
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || 'Не удалось отправить заявку.');
                }
                this.form.reset();
                if (this.contextEl) this.contextEl.hidden = true;
                this.setStatus(data.message || 'Заявка принята. Инженер свяжется с вами в ближайшее время.', false);
            } catch (error) {
                const fallback = 'Не удалось отправить заявку через сайт. Позвоните нам по номеру 8 (800) 550-75-14 или напишите на mail@princip-pro.ru.';
                this.setStatus(error.message && error.message !== 'offline' ? error.message : fallback, true);
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        }

        setStatus(text, isError) {
            if (!this.statusEl) return;
            this.statusEl.hidden = false;
            this.statusEl.textContent = text;
            this.statusEl.className = `form-status ${isError ? 'is-error' : 'is-success'}`;
        }
    }

    class SiteApplication {
        constructor(documentRoot) {
            this.document = documentRoot;
            this.scrollLock = new PageScrollLock(documentRoot.body);
            this.components = [
                new HeaderController(documentRoot.querySelector('[data-header]')),
                new NavigationController({
                    button: documentRoot.querySelector('.menu-button'),
                    nav: documentRoot.querySelector('.site-nav'),
                    scrollLock: this.scrollLock
                }),
                new SolutionModal({
                    modal: documentRoot.querySelector('[data-modal]'),
                    scrollLock: this.scrollLock,
                    solutions: SOLUTIONS
                }),
                new ContactFormController(documentRoot.querySelector('.contact-form'))
            ];
        }

        init() {
            this.components.forEach(component => component.init());
        }
    }

    new SiteApplication(document).init();
})();
