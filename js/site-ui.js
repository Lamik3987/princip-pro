(() => {
    'use strict';

    const header = document.querySelector('[data-header]');
    const menuButton = document.querySelector('.menu-button');
    const nav = document.querySelector('.site-nav');

    if (header) {
        const updateHeader = () => header.classList.toggle('is-scrolled', scrollY > 30);
        updateHeader();
        addEventListener('scroll', updateHeader, { passive: true });
    }

    if (menuButton && nav) {
        const closeMenu = () => {
            menuButton.setAttribute('aria-expanded', 'false');
            menuButton.setAttribute('aria-label', 'Открыть меню');
            nav.classList.remove('is-open');
            document.body.classList.remove('modal-open');
        };
        menuButton.addEventListener('click', () => {
            const opening = menuButton.getAttribute('aria-expanded') !== 'true';
            menuButton.setAttribute('aria-expanded', String(opening));
            menuButton.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
            nav.classList.toggle('is-open', opening);
            document.body.classList.toggle('modal-open', opening);
        });
        nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
        addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    }

    const currentPage = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.site-nav a').forEach(link => {
        const page = link.getAttribute('href').split('#')[0];
        if (page === currentPage) link.setAttribute('aria-current', 'page');
    });

    const modal = document.querySelector('[data-modal]');
    if (!modal) return;

    const solutions = {
        electrolysis: {
            number: '01', title: 'Электролизные установки',
            lead: 'Автоматизированное получение низкоконцентрированного гипохлорита натрия из поваренной соли непосредственно на объекте.',
            description: 'Подготовленный солевой раствор проходит через электролизёр. Полученный безопасный дезинфицирующий раствор автоматически дозируется по показаниям приборов контроля.',
            image: 'images/equipment/index_electrolysis.png', href: 'equipment/direct-electrolysis.html',
            specs: [['Производительность', 'по заданию проекта'], ['Концентрация продукта', 'до 8 г/л'], ['Режим работы', 'автоматический'], ['Исполнение', 'модульное / контейнерное']]
        },
        automation: {
            number: '02', title: 'АСУ ТП и автоматика',
            lead: 'Полный контроль технологического процесса: от локального шкафа управления до диспетчеризации всего комплекса.',
            description: 'Контроллер собирает данные с датчиков, выполняет алгоритмы и управляет исполнительными механизмами. Оператор получает мнемосхемы, архив событий и ключевых параметров.',
            image: 'images/equipment/index_asutp.jpg', href: 'equipment/control-cabinet.html',
            specs: [['Контроллеры', 'Siemens / ОВЕН / Schneider'], ['Интерфейсы', 'Modbus, Ethernet, RS-485'], ['Диспетчеризация', 'SCADA / Web HMI'], ['Документация', 'полный комплект ЭД']]
        },
        water: {
            number: '03', title: 'Системы водоподготовки',
            lead: 'Комплексные технологические линии для промышленной, питьевой и технической воды с заданными показателями качества.',
            description: 'Состав ступеней определяется анализом исходной воды: механическая и сорбционная фильтрация, обезжелезивание, умягчение, мембранное разделение и обеззараживание.',
            image: 'images/equipment/index_watertreatment.png', href: 'equipment/modular-water-treatment.html',
            specs: [['Производительность', 'индивидуальный расчёт'], ['Автоматизация', 'до 100%'], ['Технологии', 'фильтрация / RO / UF'], ['Компоновка', 'рамная / блочно-модульная']]
        }
    };
    const panel = modal.querySelector('.modal-panel');
    let lastFocused;

    function closeModal() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (lastFocused) lastFocused.focus();
    }

    document.querySelectorAll('[data-solution]').forEach(card => card.addEventListener('click', () => {
        const data = solutions[card.dataset.solution];
        if (!data) return;
        lastFocused = document.activeElement;
        modal.querySelector('[data-modal-number]').textContent = data.number;
        modal.querySelector('[data-modal-title]').textContent = data.title;
        modal.querySelector('[data-modal-lead]').textContent = data.lead;
        modal.querySelector('[data-modal-description]').textContent = data.description;
        const image = modal.querySelector('[data-modal-image]');
        image.src = data.image; image.alt = data.title;
        modal.querySelector('[data-modal-specs]').innerHTML = data.specs.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join('');
        const detail = modal.querySelector('[data-modal-detail]');
        if (detail) detail.href = data.href;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        requestAnimationFrame(() => panel.focus());
    }));
    modal.querySelectorAll('[data-close-modal]').forEach(item => item.addEventListener('click', closeModal));
    addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
})();
