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
            contactHref: 'contact.html?equipment=electrolysis-line',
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
            contactHref: 'contact.html?equipment=automation-line',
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
            contactHref: 'contact.html?equipment=water-line',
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
            'iron-removal': 'Станция водоподготовки',
            'water-softener': 'Установка умягчения',
            'reverse-osmosis': 'Система обратного осмоса',
            'ultrafiltration': 'Установка ультрафильтрационная (30 м³/ч)',
            'modular-water-treatment': 'Блочно‑модульная станция',
            'direct-electrolysis': 'Установка прямого электролиза',
            'electrocoagulator': 'Электрокоагулятор',
            'membrane-electrolysis': 'Установка мембранного электролиза',
            'industrial-uv': 'Промышленный УФ‑стерилизатор',
            'uv-components': 'УФ‑лампы и комплектующие',
            'control-cabinet': 'Шкаф управления АСУ ТП',
            'operator-panel': 'Панель оператора',
            'remote-monitoring': 'Система удалённого мониторинга',
            'water-treatment-reagents': 'Реагенты для водоочистки',
            'filter-media': 'Фильтрующие загрузки',
            'pumps': 'Насосное оборудование',
            'instrumentation': 'Контрольно‑измерительные приборы',
            'pipe-fittings': 'Трубопроводная арматура',
            'water-line': 'Системы водоподготовки',
            'electrolysis-line': 'Электролизные установки',
            'automation-line': 'АСУ ТП и автоматика'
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
            'certificate': 'Сертификат соответствия ГОСТ / ТР ТС',
            'sro': 'Допуск СРО и лицензии',
            'sez': 'Заключение СЭЗ и СГР',
            'iso-9001': 'Сертификат ISO 9001',
            'manuals': 'Технические паспорта и руководства',
            'standards': 'Перечень ГОСТ и СанПиН',
            'tender-pack': 'Комплект документов для тендера и экспертизы'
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
            this.lastAutoMessage = '';
            this.statusEl = form?.querySelector('[data-form-status]') || null;
            this.contextEl = form?.querySelector('[data-form-context]') || form?.parentElement?.querySelector('[data-form-context]') || null;
            this.topicSelect = form?.querySelector('[data-topic-select]') || null;
            this.messageField = form?.querySelector('textarea[name="message"]') || null;
            this.handleSubmit = this.handleSubmit.bind(this);
            this.handleTopicChange = this.handleTopicChange.bind(this);
        }

        init() {
            if (!this.form) return;
            this.applyQueryContext();
            this.topicSelect?.addEventListener('change', this.handleTopicChange);
            this.form.addEventListener('submit', this.handleSubmit);
        }

        buildTemplateMessage(key, label) {
            if (key === 'document') {
                return `Прошу направить: ${label}.`;
            }
            if (key === 'service') {
                return `Прошу подготовить коммерческое предложение по услуге «${label}».\nГород / объект: `;
            }
            return `Прошу выполнить расчёт: ${label}.\nТребуемая производительность (м³/ч): \nИсточник / параметры воды: `;
        }

        setTopic(key, prefix, raw, label) {
            this.contextText = `${prefix}: ${label}`;
            if (this.contextEl) {
                this.contextEl.textContent = `Тема запроса — ${this.contextText}`;
                this.contextEl.hidden = false;
            }
            if (this.topicSelect) {
                const value = `${key}:${raw}`;
                const exists = Array.from(this.topicSelect.options).some(opt => opt.value === value);
                if (!exists) {
                    const opt = new Option(label, value);
                    this.topicSelect.add(opt);
                }
                this.topicSelect.value = value;
            }
            if (this.messageField) {
                const current = this.messageField.value.trim();
                if (!current || current === this.lastAutoMessage.trim()) {
                    const nextMsg = this.buildTemplateMessage(key, label);
                    this.messageField.value = nextMsg;
                    this.lastAutoMessage = nextMsg;
                }
            }
        }

        handleTopicChange() {
            const val = this.topicSelect?.value || '';
            if (!val) {
                this.contextText = '';
                if (this.contextEl) this.contextEl.hidden = true;
                if (this.messageField && this.messageField.value.trim() === this.lastAutoMessage.trim()) {
                    this.messageField.value = '';
                    this.lastAutoMessage = '';
                }
                return;
            }
            const [key, raw] = val.split(':');
            const prefixMap = { equipment: 'Оборудование', service: 'Услуга', document: 'Документация' };
            const label = QUERY_TOPICS[key]?.[raw] || this.topicSelect.selectedOptions[0]?.textContent || raw;
            this.setTopic(key, prefixMap[key] || 'Запрос', raw, label);
        }

        applyQueryContext() {
            const params = new URLSearchParams(window.location.search);
            const entries = [
                ['equipment', 'Оборудование'],
                ['service', 'Услуга'],
                ['document', 'Документация']
            ];

            for (const [key, prefix] of entries) {
                const raw = params.get(key);
                if (!raw) continue;
                const label = QUERY_TOPICS[key]?.[raw] || raw;
                this.setTopic(key, prefix, raw, label);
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
                    throw new Error('static-host');
                }
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, phone, message, context: this.contextText, consent })
                });
                const contentType = response.headers.get('content-type') || '';
                if (!contentType.includes('application/json')) {
                    throw new Error('static-host');
                }
                const data = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(data.error || 'Не удалось отправить заявку.');
                }
                this.form.reset();
                this.contextText = '';
                this.lastAutoMessage = '';
                if (this.contextEl) this.contextEl.hidden = true;
                this.setStatus(data.message || 'Заявка принята. Инженер свяжется с вами в ближайшее время.', false);
            } catch (error) {
                if (error.message && error.message !== 'static-host' && error.name !== 'TypeError') {
                    this.setStatus(error.message, true);
                } else {
                    this.setStaticFallbackStatus({ name, phone, message, context: this.contextText });
                }
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        }

        setStaticFallbackStatus({ name, phone, message, context }) {
            if (!this.statusEl) return;
            const subject = context ? `Заявка с сайта Принцип‑Про: ${context}` : 'Заявка с сайта Принцип‑Про';
            const bodyLines = [
                context ? `Тема: ${context}` : null,
                `Имя: ${name}`,
                `Телефон: ${phone}`,
                message ? `Задача:\n${message}` : null
            ].filter(Boolean).join('\n');

            this.statusEl.hidden = false;
            this.statusEl.className = 'form-status is-success';
            this.statusEl.replaceChildren();

            const note = document.createElement('p');
            note.textContent = 'На статическом хостинге отправка на сервер недоступна — отправьте готовое письмо в один клик на mail@princip-pro.ru или скопируйте текст заявки:';
            this.statusEl.appendChild(note);

            const actions = document.createElement('div');
            actions.className = 'form-status-actions';

            const mailLink = document.createElement('a');
            mailLink.className = 'btn btn-sm btn-primary';
            mailLink.href = `mailto:mail@princip-pro.ru?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;
            mailLink.textContent = 'Отправить на почту ↗';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'btn btn-sm btn-outline';
            copyBtn.textContent = 'Скопировать заявку';
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(bodyLines);
                    copyBtn.textContent = 'Скопировано!';
                } catch {
                    copyBtn.textContent = 'Позвоните: 8 (800) 550‑75‑14';
                }
            });

            actions.append(mailLink, copyBtn);
            this.statusEl.appendChild(actions);
        }

        setStatus(text, isError) {
            if (!this.statusEl) return;
            this.statusEl.hidden = false;
            this.statusEl.textContent = text;
            this.statusEl.className = `form-status ${isError ? 'is-error' : 'is-success'}`;
        }
    }

    const EQUIPMENT_ALBUMS = Object.freeze({
        'iron-removal': {
            title: 'Станция водоподготовки',
            href: 'equipment/iron-removal.html',
            photos: [
                { src: 'images/equipment/iron-removal.webp', caption: 'Станция водоподготовки: комплексы аэрации и фильтрации для удаления железа, марганца и сероводорода.' },
                { src: 'images/gallery/water-columns-1.webp', caption: 'Напорные фильтрующие и аэрационные колонны на раме с трубной обвязкой НПВХ.' },
                { src: 'images/gallery/water-piping-2.webp', caption: 'Коллекторная обвязка фильтров исходной, очищенной и промывной воды.' },
                { src: 'images/gallery/water-valves-3.webp', caption: 'Запорно-регулирующая арматура с электроприводами на линии фильтрации.' },
                { src: 'images/gallery/water-kip-4.webp', caption: 'Узел КИП контроля перепада давления и мгновенного расхода воды.' },
                { src: 'images/gallery/water-line-5.webp', caption: 'Многоступенчатая промышленная линия водоподготовки.' },
                { src: 'images/equipment/cottage-filtration.webp', caption: 'Станция обезжелезивания для водозаборного узла посёлка.' }
            ]
        },
        'water-softener': {
            title: 'Установка умягчения',
            href: 'equipment/water-softener.html',
            photos: [
                { src: 'images/equipment/water-softener.webp', caption: 'Установка умягчения воды: ионообменные системы для защиты котельных и технологических линий.' },
                { src: 'images/gallery/softener-duplex-1.webp', caption: 'Дуплексная установка непрерывного умягчения с солевыми баками.' },
                { src: 'images/gallery/softener-cascade-2.webp', caption: 'Многоколонный каскад умягчения для промышленной котельной.' },
                { src: 'images/gallery/water-kip-4.webp', caption: 'Узел контроля расхода и давления линии умягчения.' }
            ]
        },
        ultrafiltration: {
            title: 'Установка ультрафильтрационная',
            href: 'equipment/ultrafiltration.html',
            photos: [
                { src: 'images/equipment/ultrafiltration.jpg', caption: 'Ультрафильтрационная установка 30 м³/ч (очищает до 0,01 мкм, затраты на промывку до 5%).' },
                { src: 'images/gallery/uf-piping-1.webp', caption: 'Обвязка мембранных модулей и дисковые затворы ультрафильтрации.' },
                { src: 'images/gallery/water-piping-2.webp', caption: 'Коллекторный узел обратной и химической промывки (CEB / CIP).' },
                { src: 'images/gallery/water-valves-3.webp', caption: 'Автоматическая арматура переключения технологических потоков.' }
            ]
        },
        'modular-water-treatment': {
            title: 'Блочно‑модульная станция',
            href: 'equipment/modular-water-treatment.html',
            photos: [
                { src: 'images/equipment/modular-station.webp', caption: 'Блочно-модульная станция водоподготовки полной заводской готовности в утеплённом контейнере.' },
                { src: 'images/equipment/real/modular-1.webp', caption: 'Блок-контейнерная станция водоподготовки — общий вид.' },
                { src: 'images/equipment/real/modular-2.webp', caption: 'Узлы фильтрации и трубопроводная обвязка внутри модуля.' },
                { src: 'images/equipment/real/modular-3.webp', caption: 'Модульная установка обеззараживания и автоматики.' },
                { src: 'images/gallery/modular-exterior-1.webp', caption: 'Утеплённый блок-контейнер водоочистки для круглогодичной эксплуатации.' },
                { src: 'images/gallery/modular-interior-2.webp', caption: 'Внутреннее размещение фильтров, насосов и щита АСУ ТП в модуле.' },
                { src: 'images/gallery/modular-site-3.webp', caption: 'Смонтированная блочно-модульная станция на площадке заказчика.' }
            ]
        },
        'direct-electrolysis': {
            title: 'Установка прямого электролиза',
            href: 'equipment/direct-electrolysis.html',
            photos: [
                { src: 'images/equipment/direct-electrolysis.webp', caption: 'Установка прямого электролиза: безреагентное обеззараживание воды на объекте.' },
                { src: 'images/equipment/real/direct-1.webp', caption: 'Линия установок прямого электролиза на объекте.' },
                { src: 'images/equipment/real/direct-2.webp', caption: 'Электролизёрный узел с титановыми электродами ОРТА / ММО.' },
                { src: 'images/equipment/real/direct-3.webp', caption: 'Автоматика и узел подключения установки электролиза.' },
                { src: 'images/gallery/direct-rack-1.webp', caption: 'Установка прямого электролиза на сварной раме.' },
                { src: 'images/gallery/direct-chamber-2.webp', caption: 'Электролизная ячейка в сборе с полимерной обвязкой.' },
                { src: 'images/gallery/direct-station-4.webp', caption: 'Смонтированная электролизная станция с ротаметрами контроля.' }
            ]
        },
        electrocoagulator: {
            title: 'Электрокоагулятор',
            href: 'equipment/electrocoagulator.html',
            photos: [
                { src: 'images/equipment/electrocoagulator.webp', caption: 'Электрокоагулятор для безреагентной очистки промышленных и ливневых сточных вод.' },
                { src: 'images/equipment/real/electrocoag-1.webp', caption: 'Промышленный электрокоагулятор в цехе.' },
                { src: 'images/equipment/real/electrocoag-2.webp', caption: 'Электродный блок электрокоагулятора со съёмными кассетами.' },
                { src: 'images/equipment/real/electrocoag-3.webp', caption: 'Комплекс очистки промышленных стоков с электрокоагуляцией.' },
                { src: 'images/gallery/electrocoag-dual-1.webp', caption: 'Сдвоенный электрокоагулятор для промышленных стоков.' },
                { src: 'images/gallery/electrocoag-wall-2.webp', caption: 'Компактный электрокоагуляционный блок на сварной раме.' },
                { src: 'images/gallery/electrocoag-shop-3.webp', caption: 'Контрольные испытания электродной сборки на производстве.' }
            ]
        },
        'membrane-electrolysis': {
            title: 'Установка мембранного электролиза',
            href: 'equipment/membrane-electrolysis.html',
            photos: [
                { src: 'images/equipment/membrane-electrolysis.jpg', caption: 'Установка мембранного электролиза для получения гипохлорита натрия из соли на объекте.' },
                { src: 'images/gallery/membrane-elsol-1.webp', caption: 'Установка мембранного электролиза «ЭЛСОЛ» в сборе на раме.' },
                { src: 'images/gallery/membrane-frame-2.webp', caption: 'Рамная сборка солевого и электролизного контуров.' },
                { src: 'images/gallery/membrane-room-3.webp', caption: 'Электролизный цех с баками рассола, продукта и вентиляцией.' },
                { src: 'images/gallery/membrane-panel-4.webp', caption: 'Щит управления установкой мембранного электролиза.' },
                { src: 'images/gallery/membrane-complex-5.webp', caption: 'Высокопроизводительный комплекс синтеза гипохлорита натрия.' },
                { src: 'images/equipment/company-plant.webp', caption: 'Промышленный узел водоподготовки и дозирования на предприятии.' }
            ]
        },
        'industrial-uv': {
            title: 'Промышленный УФ‑стерилизатор',
            href: 'equipment/industrial-uv.html',
            photos: [
                { src: 'images/equipment/uv-industrial.webp', caption: 'Промышленный УФ-стерилизатор в корпусе из нержавеющей стали AISI 304/316L.' },
                { src: 'images/gallery/bio-module-1.webp', caption: 'Модуль финишной доочистки и УФ-обеззараживания на объекте.' },
                { src: 'images/gallery/montage-weld-1.webp', caption: 'Обвязка камер обеззараживания трубопроводами из нержавеющей стали.' },
                { src: 'images/gallery/water-valves-3.webp', caption: 'Запорно-регулирующая арматура на напорной линии после УФ-стерилизатора.' }
            ]
        },
        'control-cabinet': {
            title: 'Шкаф управления АСУ ТП',
            href: 'equipment/control-cabinet.html',
            photos: [
                { src: 'images/equipment/control-cabinet.jpg', caption: 'Шкаф управления АСУ ТП на базе ПЛК, частотных приводов и сенсорных панелей.' },
                { src: 'images/equipment/real/automation-1.webp', caption: 'Шкаф автоматизации водоочистки с контроллером и модулями ввода-вывода.' },
                { src: 'images/equipment/real/automation-2.webp', caption: 'Внутренний монтаж проводников и клеммников в шкафу управления.' },
                { src: 'images/equipment/real/automation-3.webp', caption: 'Лицевая панель шкафа управления с индикацией и органами управления.' },
                { src: 'images/gallery/asutp-inside-1.webp', caption: 'Промышленная компоновка силовых автоматов, ПЛК и клеммных реек.' },
                { src: 'images/gallery/asutp-door-2.webp', caption: 'Дверца шкафа управления с сенсорной HMI-панелью и индикацией.' },
                { src: 'images/gallery/asutp-hmi-3.webp', caption: 'Подключённый узел АСУ ТП и диспетчеризации на промышленной станции.' }
            ]
        },
        'operator-panel': {
            title: 'Панель оператора HMI',
            href: 'equipment/operator-panel.html',
            photos: [
                { src: 'images/equipment/operator-panel.webp', caption: 'Сенсорная панель оператора с мнемосхемами водоподготовки и журналом аварий.' },
                { src: 'images/gallery/asutp-door-2.webp', caption: 'Сенсорная панель оператора HMI на лицевой двери шкафа АСУ ТП.' },
                { src: 'images/gallery/asutp-hmi-3.webp', caption: 'Интерфейс управления технологическими режимами водоподготовки.' },
                { src: 'images/gallery/membrane-panel-4.webp', caption: 'Щит локального управления электролизной станцией.' }
            ]
        },
        'remote-monitoring': {
            title: 'Удалённый мониторинг SCADA',
            href: 'equipment/remote-monitoring.html',
            photos: [
                { src: 'images/equipment/remote-monitoring.webp', caption: 'Удалённый мониторинг и диспетчеризация насосных и станций водоочистки 24/7.' },
                { src: 'images/gallery/asutp-hmi-3.webp', caption: 'Стойка диспетчеризации и телеметрии очистных сооружений.' },
                { src: 'images/gallery/modular-interior-2.webp', caption: 'Щит телеметрии внутри автономной блочно-модульной станции.' },
                { src: 'images/gallery/parts-kip-1.webp', caption: 'Первичные преобразователи и датчики удалённого контроля.' }
            ]
        },
        pumps: {
            title: 'Насосное оборудование',
            href: 'equipment/pumps.html',
            photos: [
                { src: 'images/equipment/pumps.webp', caption: 'Промышленные дозирующие, многоступенчатые и повысительные насосы.' },
                { src: 'images/gallery/parts-pumps-1.webp', caption: 'Мембранные насосы-дозаторы и повысительные насосные агрегаты.' },
                { src: 'images/gallery/direct-station-4.webp', caption: 'Узел дозирования реагентов с расходомерами на линии электролиза.' },
                { src: 'images/gallery/modular-interior-2.webp', caption: 'Насосная станция повышения давления внутри модульного комплекса.' }
            ]
        },
        instrumentation: {
            title: 'Контрольно‑измерительные приборы',
            href: 'equipment/instrumentation.html',
            photos: [
                { src: 'images/equipment/instrumentation.webp', caption: 'Датчики давления, расхода, pH, ОВП, электропроводности и активного хлора.' },
                { src: 'images/gallery/parts-kip-1.webp', caption: 'Приборы контроля расхода, давления и качества технологической воды.' },
                { src: 'images/gallery/water-kip-4.webp', caption: 'Манометрические и расходомерные узлы на трубопроводной линии.' },
                { src: 'images/gallery/membrane-panel-4.webp', caption: 'Индикация и управление по сигналам КИП в электролизном щите.' }
            ]
        },
        'pipe-fittings': {
            title: 'Трубопроводная арматура',
            href: 'equipment/pipe-fittings.html',
            photos: [
                { src: 'images/equipment/pipe-fittings.webp', caption: 'Трубы и фитинги НПВХ/ХПВХ, дисковые затворы с электроприводом и нержавеющая арматура.' },
                { src: 'images/gallery/montage-flange-2.webp', caption: 'Фланцевые соединения и запорные затворы высокого давления.' },
                { src: 'images/gallery/water-valves-3.webp', caption: 'Запорно-регулирующая полимерная и дисковая арматура на линии.' },
                { src: 'images/gallery/montage-weld-1.webp', caption: 'Трубопроводные узлы из нержавеющей стали с аргоновой сваркой.' }
            ]
        }
    });

    class CardLinkController {
        constructor(documentRoot) {
            this.document = documentRoot;
        }

        init() {
            const cards = this.document.querySelectorAll('.home-equipment-card, .equipment-card, .project-item, .home-project-card');
            cards.forEach(card => {
                const primaryLink = this.findPrimaryLink(card);
                if (!primaryLink) return;
                const href = primaryLink.getAttribute('href');
                if (!href) return;

                card.classList.add('is-card-link');
                card.addEventListener('click', event => {
                    if (card.closest('.projects-grid.is-album-view')) return;
                    if (event.target.closest('a, button, .zoomable-media')) return;
                    if (window.getSelection && window.getSelection().toString().trim().length > 0) return;

                    if (event.metaKey || event.ctrlKey || event.shiftKey) {
                        window.open(href, '_blank', 'noopener');
                    } else {
                        window.location.href = href;
                    }
                });
            });
        }

        findPrimaryLink(card) {
            const links = Array.from(card.querySelectorAll('a[href]'));
            return links.find(a => !a.getAttribute('href').includes('contact.html')) || links[0] || null;
        }
    }

    class PortfolioFilter {
        constructor(root, { lightbox }) {
            this.root = root;
            this.lightbox = lightbox;
            this.buttons = root ? Array.from(root.querySelectorAll('[data-filter]')) : [];
            this.viewButtons = root ? Array.from(root.querySelectorAll('[data-portfolio-view]')) : [];
            this.items = root ? Array.from(root.querySelectorAll('[data-category]')) : [];
            this.grid = root?.querySelector('.projects-grid') || null;
            this.countEl = root?.querySelector('[data-filter-count]') || null;
            this.playAlbumBtn = root?.querySelector('[data-open-full-album]') || null;
        }

        init() {
            if (!this.root || this.buttons.length === 0 || this.items.length === 0) return;
            this.buttons.forEach(btn => {
                btn.addEventListener('click', () => this.apply(btn.dataset.filter || 'all'));
            });
            this.viewButtons.forEach(btn => {
                btn.addEventListener('click', () => this.setView(btn.dataset.portfolioView || 'cards'));
            });
            if (this.playAlbumBtn) {
                this.playAlbumBtn.addEventListener('click', () => {
                    this.lightbox?.openPortfolioAlbum(this.root, this.playAlbumBtn);
                });
            }

            const params = new URLSearchParams(window.location.search);
            const initial = params.get('category') || 'all';
            const hasInitial = this.buttons.some(b => b.dataset.filter === initial);
            this.apply(hasInitial ? initial : 'all');

            const initialView = params.get('view') === 'album' ? 'album' : 'cards';
            this.setView(initialView);
        }

        setView(mode) {
            const isAlbum = mode === 'album';
            if (this.grid) {
                this.grid.classList.toggle('is-album-view', isAlbum);
            }
            this.root.dataset.view = isAlbum ? 'album' : 'cards';
            this.viewButtons.forEach(btn => {
                const active = (btn.dataset.portfolioView || 'cards') === (isAlbum ? 'album' : 'cards');
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
        }

        apply(filter) {
            this.buttons.forEach(btn => {
                const active = (btn.dataset.filter || 'all') === filter;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            let visible = 0;
            this.items.forEach(item => {
                const cats = (item.dataset.category || '').split(/\s+/);
                const match = filter === 'all' || cats.includes(filter);
                item.hidden = !match;
                if (match) visible++;
            });
            if (this.countEl) {
                if (this.countEl.classList.contains('album-play-count')) {
                    this.countEl.textContent = String(visible);
                } else {
                    this.countEl.textContent = `Показано: ${visible}`;
                }
            }
        }
    }

    class PhotoLightbox {
        constructor({ scrollLock }) {
            this.scrollLock = scrollLock;
            this.items = [];
            this.index = 0;
            this.zoom = 1;
            this.panX = 0;
            this.panY = 0;
            this.dragging = false;
            this.dragMoved = false;
            this.startX = 0;
            this.startY = 0;
            this.touchStartX = 0;
            this.lastFocused = null;
            this.root = null;
            this.handleKeydown = this.handleKeydown.bind(this);
        }

        init() {
            const selectors = [
                '.home-equipment-media img',
                '.home-project-media img',
                '.equipment-card-image img',
                '.project-image-placeholder img',
                '.product-hero__media img',
                '.gallery-grid img',
                '.service-image-placeholder img'
            ].join(', ');

            const imgs = Array.from(document.querySelectorAll(selectors));
            if (imgs.length === 0) return;

            this.buildDOM();

            imgs.forEach(img => {
                const host = img.parentElement;
                if (!host) return;
                host.classList.add('zoomable-media');

                const albumCount = this.getAlbumCountForImage(img);

                if (!host.querySelector('.zoom-badge')) {
                    const badge = document.createElement('span');
                    badge.className = albumCount > 1 ? 'zoom-badge zoom-badge--album' : 'zoom-badge';
                    badge.setAttribute('aria-hidden', 'true');
                    const countHtml = albumCount > 1 ? `<span>${albumCount}</span>` : '';
                    badge.innerHTML = `<svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5M8.5 6v5M6 8.5h5"/></svg>${countHtml}`;
                    host.appendChild(badge);
                }
                img.tabIndex = 0;
                img.setAttribute('role', 'button');
                const albumHint = albumCount > 1 ? ` (альбом: ${albumCount} фото)` : '';
                img.setAttribute('aria-label', `Открыть фото в полном размере: ${img.alt || 'оборудование'}${albumHint}`);

                const openThis = event => {
                    event.stopPropagation();
                    this.openForImage(img);
                };
                img.addEventListener('click', openThis);
                img.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        this.openForImage(img);
                    }
                });
            });
        }

        resolveAssetPath(relativePath) {
            if (!relativePath) return '';
            if (/^(https?:|\/|data:|\.\.\/)/.test(relativePath)) return relativePath;
            return window.location.pathname.includes('/equipment/') ? `../${relativePath}` : relativePath;
        }

        normalizePathKey(src) {
            if (!src) return '';
            const clean = src.split(/[?#]/)[0];
            const idx = clean.indexOf('images/');
            return idx >= 0 ? clean.slice(idx) : clean;
        }

        extractEquipmentSlug(href) {
            if (!href) return null;
            const match = href.match(/equipment\/([a-z0-9-]+)\.html/i);
            return match ? match[1] : null;
        }

        getCardDetailHref(img) {
            if (img.dataset.lightboxHref) return img.dataset.lightboxHref;
            const card = img.closest('article, .service-section, .product-hero');
            if (!card) return '';
            const links = Array.from(card.querySelectorAll('a[href]'));
            const detail = links.find(a => !a.getAttribute('href').includes('contact.html')) || links[0];
            return detail?.getAttribute('href') || '';
        }

        getAlbumCountForImage(img) {
            if (img.closest('.page-product')) return 0;
            const href = this.getCardDetailHref(img);
            const slug = this.extractEquipmentSlug(href);
            const album = slug ? EQUIPMENT_ALBUMS[slug] : null;
            return album ? album.photos.length : 0;
        }

        extractItem(img) {
            const card = img.closest('article, figure, .service-section, .about-grid, .product-hero');
            const titleEl = card?.querySelector('h3, h2, h1') || document.querySelector('h1');
            const descEl = card?.querySelector('.project-info p, .home-equipment-body p, .home-project-body p, .equipment-card-body p, .service-info > p, .product-hero__copy > p');
            const captionText = img.closest('figure')?.querySelector('figcaption')?.textContent?.trim();
            const isProductPage = Boolean(img.closest('.page-product'));
            const href = isProductPage ? '' : this.getCardDetailHref(img);

            return {
                img,
                src: img.currentSrc || img.getAttribute('src') || '',
                alt: img.alt || '',
                title: img.dataset.lightboxTitle || titleEl?.textContent?.trim() || img.alt || 'Принцип‑Про',
                desc: img.dataset.lightboxDesc || captionText || descEl?.textContent?.trim() || img.alt || '',
                href
            };
        }

        collectGroup(targetImg) {
            // 1. Inside a specific product page: cycle through ONLY this product's hero + gallery photos
            if (targetImg.closest('.page-product')) {
                const scope = targetImg.closest('[data-lightbox-scope]') || targetImg.closest('main') || document;
                const candidates = Array.from(scope.querySelectorAll('.zoomable-media img')).filter(el => !el.closest('[hidden]'));
                const items = candidates.map(el => this.extractItem(el));
                const idx = Math.max(0, candidates.indexOf(targetImg));
                return { items, idx };
            }

            // 2. Portfolio page in unified "Фотоальбом" mode: cycle through ALL visible project photos
            if (targetImg.closest('.projects-grid.is-album-view')) {
                const root = targetImg.closest('[data-portfolio-filter-root]') || document;
                const candidates = Array.from(root.querySelectorAll('.project-item:not([hidden]) .zoomable-media img'));
                const items = candidates.map(el => this.extractItem(el));
                const idx = Math.max(0, candidates.indexOf(targetImg));
                return { items, idx };
            }

            // 3. Individual Equipment / Project Card: open ONLY this specific equipment's own photo album
            const clickedItem = this.extractItem(targetImg);
            const slug = this.extractEquipmentSlug(clickedItem.href);
            const album = slug ? EQUIPMENT_ALBUMS[slug] : null;

            if (album && album.photos.length > 0) {
                const items = album.photos.map(photo => ({
                    src: this.resolveAssetPath(photo.src),
                    alt: photo.caption,
                    title: album.title,
                    desc: photo.caption,
                    href: this.resolveAssetPath(album.href)
                }));
                const clickedKey = this.normalizePathKey(targetImg.getAttribute('src') || clickedItem.src);
                const matchIdx = items.findIndex(item => this.normalizePathKey(item.src) === clickedKey);
                if (matchIdx >= 0) {
                    return { items, idx: matchIdx };
                }
                items.unshift({
                    src: clickedItem.src,
                    alt: clickedItem.alt,
                    title: clickedItem.title,
                    desc: clickedItem.desc,
                    href: this.resolveAssetPath(album.href)
                });
                return { items, idx: 0 };
            }

            // 4. Single standalone photo (no mixing unrelated equipment)
            return { items: [clickedItem], idx: 0 };
        }

        openPortfolioAlbum(root, triggerEl) {
            if (!root || !this.root) return;
            const candidates = Array.from(root.querySelectorAll('.project-item:not([hidden]) .zoomable-media img'));
            if (candidates.length === 0) return;
            const items = candidates.map(el => this.extractItem(el));
            this.openItems(items, 0, triggerEl);
        }

        buildDOM() {
            const root = document.createElement('div');
            root.className = 'photo-lightbox';
            root.setAttribute('role', 'dialog');
            root.setAttribute('aria-modal', 'true');
            root.setAttribute('aria-label', 'Просмотр фотографии в полном размере');
            root.setAttribute('aria-hidden', 'true');

            root.innerHTML = `
                <div class="lightbox-backdrop" data-lb-close></div>
                <div class="lightbox-shell" tabindex="-1">
                    <div class="lightbox-topbar">
                        <div class="lightbox-counter" data-lb-counter></div>
                        <div class="lightbox-controls">
                            <button type="button" class="lb-btn" data-lb-zoom-out aria-label="Уменьшить">−</button>
                            <button type="button" class="lb-btn lb-btn--label" data-lb-zoom-reset aria-label="Сбросить масштаб">100%</button>
                            <button type="button" class="lb-btn" data-lb-zoom-in aria-label="Приблизить">+</button>
                            <button type="button" class="lb-btn lb-btn--close" data-lb-close aria-label="Закрыть просмотр">✕</button>
                        </div>
                    </div>
                    <div class="lightbox-stage" data-lb-stage>
                        <button type="button" class="lb-nav lb-nav--prev" data-lb-prev aria-label="Предыдущее фото">‹</button>
                        <div class="lightbox-viewport" data-lb-viewport>
                            <img class="lightbox-img" data-lb-img alt="">
                        </div>
                        <button type="button" class="lb-nav lb-nav--next" data-lb-next aria-label="Следующее фото">›</button>
                    </div>
                    <div class="lightbox-footer">
                        <div class="lightbox-caption">
                            <h3 data-lb-title></h3>
                            <p data-lb-desc></p>
                        </div>
                        <div class="lightbox-footer-right">
                            <a class="btn btn-primary btn-sm lightbox-detail-btn" data-lb-link hidden>Подробнее об установке <span aria-hidden="true">↗</span></a>
                        </div>
                    </div>
                    <div class="lightbox-thumbs" data-lb-thumbs></div>
                </div>
            `;
            document.body.appendChild(root);
            this.root = root;
            this.shell = root.querySelector('.lightbox-shell');
            this.imgEl = root.querySelector('[data-lb-img]');
            this.viewportEl = root.querySelector('[data-lb-viewport]');
            this.counterEl = root.querySelector('[data-lb-counter]');
            this.titleEl = root.querySelector('[data-lb-title]');
            this.descEl = root.querySelector('[data-lb-desc]');
            this.linkEl = root.querySelector('[data-lb-link]');
            this.thumbsEl = root.querySelector('[data-lb-thumbs]');
            this.zoomResetBtn = root.querySelector('[data-lb-zoom-reset]');
            this.prevBtn = root.querySelector('[data-lb-prev]');
            this.nextBtn = root.querySelector('[data-lb-next]');

            root.querySelectorAll('[data-lb-close]').forEach(el => el.addEventListener('click', () => this.close()));
            this.prevBtn.addEventListener('click', () => this.step(-1));
            this.nextBtn.addEventListener('click', () => this.step(1));
            root.querySelector('[data-lb-zoom-in]').addEventListener('click', () => this.setZoom(this.zoom + 0.8));
            root.querySelector('[data-lb-zoom-out]').addEventListener('click', () => this.setZoom(this.zoom - 0.8));
            this.zoomResetBtn.addEventListener('click', () => this.setZoom(1));

            this.imgEl.addEventListener('dblclick', () => this.setZoom(this.zoom > 1.05 ? 1 : 2.2));
            this.viewportEl.addEventListener('wheel', e => {
                if (!this.isOpen()) return;
                e.preventDefault();
                this.setZoom(this.zoom + (e.deltaY < 0 ? 0.35 : -0.35));
            }, { passive: false });

            this.viewportEl.addEventListener('pointerdown', e => {
                if (this.zoom <= 1.05) {
                    this.touchStartX = e.clientX;
                    return;
                }
                this.dragging = true;
                this.dragMoved = false;
                this.startX = e.clientX - this.panX;
                this.startY = e.clientY - this.panY;
                this.viewportEl.classList.add('is-dragging');
                this.viewportEl.setPointerCapture(e.pointerId);
            });

            this.viewportEl.addEventListener('pointermove', e => {
                if (!this.dragging) return;
                const nx = e.clientX - this.startX;
                const ny = e.clientY - this.startY;
                if (Math.abs(nx - this.panX) > 3 || Math.abs(ny - this.panY) > 3) {
                    this.dragMoved = true;
                }
                this.applyPan(nx, ny);
            });

            const endDrag = e => {
                if (this.dragging) {
                    this.dragging = false;
                    this.viewportEl.classList.remove('is-dragging');
                    return;
                }
                if (this.zoom <= 1.05 && this.touchStartX && e.pointerType === 'touch') {
                    const dx = e.clientX - this.touchStartX;
                    this.touchStartX = 0;
                    if (Math.abs(dx) > 48) {
                        this.step(dx < 0 ? 1 : -1);
                    }
                }
            };
            this.viewportEl.addEventListener('pointerup', endDrag);
            this.viewportEl.addEventListener('pointercancel', endDrag);

            this.viewportEl.addEventListener('click', e => {
                if (e.target === this.viewportEl && !this.dragMoved && this.zoom <= 1.05) {
                    this.close();
                }
            });
        }

        isOpen() {
            return Boolean(this.root?.classList.contains('is-open'));
        }

        openItems(items, idx, focusTarget) {
            if (!items || items.length === 0) return;
            this.items = items;
            this.lastFocused = focusTarget || null;
            this.renderThumbs();
            this.show(idx);
            this.root.classList.add('is-open');
            this.root.setAttribute('aria-hidden', 'false');
            this.scrollLock.lock('lightbox');
            window.addEventListener('keydown', this.handleKeydown);
            this.shell.focus();
        }

        openForImage(targetImg) {
            const { items, idx } = this.collectGroup(targetImg);
            this.openItems(items, idx, targetImg);
        }

        close() {
            if (!this.isOpen()) return;
            this.root.classList.remove('is-open');
            this.root.setAttribute('aria-hidden', 'true');
            this.scrollLock.unlock('lightbox');
            window.removeEventListener('keydown', this.handleKeydown);
            this.setZoom(1);
            if (this.lastFocused && typeof this.lastFocused.focus === 'function') {
                this.lastFocused.focus();
            }
        }

        step(delta) {
            if (this.items.length <= 1) return;
            const next = (this.index + delta + this.items.length) % this.items.length;
            this.show(next);
        }

        show(idx) {
            this.index = idx;
            const item = this.items[idx];
            this.setZoom(1);
            this.imgEl.src = item.src;
            this.imgEl.alt = item.alt || item.title;
            this.counterEl.textContent = `${idx + 1} / ${this.items.length}`;
            this.titleEl.textContent = item.title;
            this.descEl.textContent = item.desc;

            if (item.href) {
                this.linkEl.href = item.href;
                this.linkEl.hidden = false;
            } else {
                this.linkEl.removeAttribute('href');
                this.linkEl.hidden = true;
            }

            const multi = this.items.length > 1;
            this.prevBtn.hidden = !multi;
            this.nextBtn.hidden = !multi;
            this.thumbsEl.hidden = !multi;

            this.thumbsEl.querySelectorAll('button').forEach((btn, i) => {
                btn.classList.toggle('is-active', i === idx);
                if (i === idx) {
                    btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }
            });
        }

        renderThumbs() {
            this.thumbsEl.replaceChildren();
            if (this.items.length <= 1) return;
            this.items.forEach((item, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'lb-thumb';
                btn.setAttribute('aria-label', `Фото ${i + 1}: ${item.title}`);
                const thumb = document.createElement('img');
                thumb.src = item.src;
                thumb.alt = '';
                thumb.loading = 'lazy';
                btn.appendChild(thumb);
                btn.addEventListener('click', () => this.show(i));
                this.thumbsEl.appendChild(btn);
            });
        }

        setZoom(next) {
            this.zoom = Math.min(3.5, Math.max(1, Math.round(next * 100) / 100));
            if (this.zoom <= 1.05) {
                this.zoom = 1;
                this.panX = 0;
                this.panY = 0;
            }
            this.viewportEl.classList.toggle('is-zoomed', this.zoom > 1);
            this.zoomResetBtn.textContent = `${Math.round(this.zoom * 100)}%`;
            this.applyPan(this.panX, this.panY);
        }

        applyPan(x, y) {
            const rect = this.viewportEl.getBoundingClientRect();
            const maxX = Math.max(0, (rect.width * (this.zoom - 1)) / 2);
            const maxY = Math.max(0, (rect.height * (this.zoom - 1)) / 2);
            this.panX = Math.max(-maxX, Math.min(maxX, x));
            this.panY = Math.max(-maxY, Math.min(maxY, y));
            this.imgEl.style.transform = `translate3d(${this.panX}px, ${this.panY}px, 0) scale(${this.zoom})`;
        }

        handleKeydown(event) {
            if (!this.isOpen()) return;
            if (event.key === 'Escape') {
                this.close();
                return;
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                this.step(1);
                return;
            }
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                this.step(-1);
                return;
            }
            if (event.key === '+' || event.key === '=') {
                event.preventDefault();
                this.setZoom(this.zoom + 0.6);
                return;
            }
            if (event.key === '-') {
                event.preventDefault();
                this.setZoom(this.zoom - 0.6);
                return;
            }
            if (event.key === '0') {
                this.setZoom(1);
                return;
            }
            if (event.key === 'Tab') {
                const focusables = Array.from(this.shell.querySelectorAll(FOCUSABLE_SELECTOR)).filter(el => !el.hidden && el.offsetParent !== null);
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables.at(-1);
                if (event.shiftKey && (document.activeElement === first || document.activeElement === this.shell)) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }
    }

    class SiteApplication {
        constructor(documentRoot) {
            this.document = documentRoot;
            this.scrollLock = new PageScrollLock(documentRoot.body);
            this.lightbox = new PhotoLightbox({ scrollLock: this.scrollLock });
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
                new ContactFormController(documentRoot.querySelector('.contact-form')),
                new CardLinkController(documentRoot),
                new PortfolioFilter(documentRoot.querySelector('[data-portfolio-filter-root]'), { lightbox: this.lightbox }),
                this.lightbox
            ];
        }

        init() {
            this.components.forEach(component => component.init());
        }
    }

    new SiteApplication(document).init();
})();
