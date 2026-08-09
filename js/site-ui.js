(() => {
    'use strict';

    const SOLUTIONS = Object.freeze({
        electrolysis: {
            number: '01',
            title: 'Электролизные установки',
            lead: 'Автоматизированное получение низкоконцентрированного гипохлорита натрия из поваренной соли непосредственно на объекте.',
            description: 'Подготовленный солевой раствор проходит через электролизёр. Полученный безопасный дезинфицирующий раствор автоматически дозируется по показаниям приборов контроля.',
            image: 'images/equipment/index_electrolysis.png',
            href: 'equipment/direct-electrolysis.html',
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
            image: 'images/equipment/index_asutp.jpg',
            href: 'equipment/control-cabinet.html',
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
            image: 'images/equipment/index_watertreatment.png',
            href: 'equipment/modular-water-treatment.html',
            specs: [
                ['Производительность', 'индивидуальный расчёт'],
                ['Автоматизация', 'до 100%'],
                ['Технологии', 'фильтрация / RO / UF'],
                ['Компоновка', 'рамная / блочно-модульная']
            ]
        }
    });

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
            this.header.classList.toggle('is-scrolled', window.scrollY > 30);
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

            this.nav.querySelectorAll('a').forEach(link => {
                const linkPath = new URL(link.href, document.baseURI).pathname;
                const isCurrent = linkPath === currentPath
                    || (isEquipmentDetail && linkPath.endsWith('/equipment.html'));
                link.toggleAttribute('aria-current', isCurrent);
                if (isCurrent) link.setAttribute('aria-current', 'page');
            });
        }

        toggle() {
            const shouldOpen = this.button.getAttribute('aria-expanded') !== 'true';
            shouldOpen ? this.open() : this.close();
        }

        open() {
            this.button.setAttribute('aria-expanded', 'true');
            this.button.setAttribute('aria-label', 'Закрыть меню');
            this.nav.classList.add('is-open');
            this.scrollLock.lock('navigation');
        }

        close() {
            if (!this.button || !this.nav) return;
            this.button.setAttribute('aria-expanded', 'false');
            this.button.setAttribute('aria-label', 'Открыть меню');
            this.nav.classList.remove('is-open');
            this.scrollLock.unlock('navigation');
        }

        handleKeydown(event) {
            if (event.key === 'Escape') this.close();
        }

        handleResize() {
            if (window.innerWidth > 900) this.close();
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
            image.src = solution.image;
            image.alt = solution.title;

            const specs = this.modal.querySelector('[data-modal-specs]');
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

            const detailLink = this.modal.querySelector('[data-modal-detail]');
            if (detailLink) detailLink.href = solution.href;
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

            const focusable = [...this.panel.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )];
            if (focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable.at(-1);
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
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
                })
            ];
        }

        init() {
            this.components.forEach(component => component.init());
        }
    }

    new SiteApplication(document).init();
})();
