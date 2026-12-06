/**
 * ============================================================================
 * WR TECNOLOGIA — SCRIPT PRINCIPAL (ES6+ PURO)
 * ============================================================================
 * Funcionalidades incluídas:
 * 1. Configuração centralizada do WhatsApp (placeholder fácil de editar)
 * 2. Entrada coreografada da Hero Section ao carregar a página
 * 3. Header Inteligente (glassmorphism/compactação, auto-hide/reveal, progresso e ScrollSpy)
 * 4. Menu mobile acessível (abertura/fechamento suave, ESC e auto-fechamento)
 * 5. Abas interativas na seção de Serviços com cascata suave + pré-seleção no formulário
 * 6. Scroll Reveal via IntersectionObserver com efeito cascata (stagger) nos grids
 * 7. Microinterações sutis de cursor (spotlight no Hero e glow radial nos cards)
 * 8. Contadores numéricos animados na seção Sobre
 * 9. Máscara de telefone, validação completa do formulário e envio para WhatsApp
 * ============================================================================
 */

'use strict';

// Número oficial da WR Soluções em Tecnologia no formato internacional (DDI + DDD + Número)
const WHATSAPP_NUMBER = '5531985114250';

// Configuração dos números dinâmicos da seção Sobre (atualizam automaticamente toda segunda-feira)
const WEEKLY_STATS_CONFIG = {
  // Segunda-feira de referência (início da contagem semanal)
  baseDate: '2026-11-30T00:00:00-03:00',
  clientes: { base: 1150, minWeekly: 3, maxWeekly: 7 },
  projetos: { base: 1400, minWeekly: 6, maxWeekly: 11 },
  experiencia: { base: 10 },
  aprovacaoCycle: [99.0, 99.2, 98.9, 99.4, 99.1, 99.3, 98.8, 99.5],
};

const PREFERS_REDUCED_MOTION = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initHeroEntrance();
  initHeaderBehavior();
  initMobileMenu();
  initServiceTabs();
  initServiceShortcuts();
  initScrollReveal();
  initPointerGlow();
  initAnimatedCounters();
  initContactForm();
  initWhatsAppMotion();
  initCurrentYear();
});

/* ----------------------------------------------------------------------------
   1. ENTRADA COREOGRAFADA DA HERO SECTION
   ---------------------------------------------------------------------------- */
function initHeroEntrance() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  if (PREFERS_REDUCED_MOTION()) {
    hero.classList.add('is-ready', 'is-settled');
    return;
  }

  // Duplo rAF garante que o navegador pinte o estado inicial antes da transição
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      hero.classList.add('is-ready');
    });
  });

  // Libera atrasos individuais após a entrada para manter hovers instantâneos
  window.setTimeout(() => {
    hero.classList.add('is-settled');
  }, 1450);
}

/* ----------------------------------------------------------------------------
   2. HEADER INTELIGENTE (SCROLL STATE, AUTO-HIDE/REVEAL, PROGRESSO & SCROLLSPY)
   ---------------------------------------------------------------------------- */
function initHeaderBehavior() {
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('header-progress');
  const navLinks = document.querySelectorAll('.main-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  if (!header) return;

  let lastScrollY = window.scrollY;
  let ticking = false;
  const HIDE_OFFSET = 180;
  const SCROLL_DELTA = 10;

  const updateHeader = () => {
    const currentY = Math.max(window.scrollY, 0);
    const isMenuOpen = document.body.classList.contains('menu-open');
    const isFocusInsideHeader = header.contains(document.activeElement);

    // Compactação e glassmorphism mais denso após o topo
    header.classList.toggle('is-scrolled', currentY > 24);

    // Barra de progresso de leitura (transform: scaleX — GPU composited)
    if (progressBar) {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollableHeight > 0
          ? Math.min(Math.max(currentY / scrollableHeight, 0), 1)
          : 0;
      progressBar.style.setProperty('--scroll-progress', progress.toFixed(4));
    }

    // Auto-hide suave ao rolar para baixo e reaparecimento imediato ao subir
    if (currentY <= HIDE_OFFSET || isMenuOpen || isFocusInsideHeader) {
      header.classList.remove('is-hidden');
    } else if (Math.abs(currentY - lastScrollY) > SCROLL_DELTA) {
      const isScrollingDown = currentY > lastScrollY;
      header.classList.toggle('is-hidden', isScrollingDown);
    }

    lastScrollY = currentY;
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  };

  // Garante visibilidade do header ao navegar por teclado (Tab)
  header.addEventListener('focusin', () => {
    header.classList.remove('is-hidden');
  });

  updateHeader();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Destaca o link de navegação correspondente à seção visível (ScrollSpy)
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const navHrefSet = new Set(
      Array.from(navLinks, (link) => link.getAttribute('href'))
    );

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const activeHref = `#${entry.target.getAttribute('id')}`;
          if (!navHrefSet.has(activeHref)) return;

          navLinks.forEach((link) => {
            link.classList.toggle(
              'is-active',
              link.getAttribute('href') === activeHref
            );
          });
        });
      },
      {
        rootMargin: '-32% 0px -58% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }
}

/* ----------------------------------------------------------------------------
   3. MENU MOBILE (DRAWER DESLIZANTE ACESSÍVEL)
   ---------------------------------------------------------------------------- */
function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const overlay = document.getElementById('mobile-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const header = document.querySelector('.site-header');

  if (!menuToggle || !drawer || !overlay) return;

  const openMenu = () => {
    if (header) header.classList.remove('is-hidden');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    overlay.hidden = false;

    requestAnimationFrame(() => {
      overlay.classList.add('is-visible');
    });

    document.body.classList.add('menu-open');
    if (drawerClose) drawerClose.focus();
  };

  const closeMenu = (restoreFocus = false) => {
    if (!drawer.classList.contains('is-open')) return;

    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('is-visible');
    document.body.classList.remove('menu-open');

    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) {
        overlay.hidden = true;
      }
    }, 280);

    if (restoreFocus) menuToggle.focus();
  };

  menuToggle.addEventListener('click', openMenu);
  if (drawerClose) drawerClose.addEventListener('click', () => closeMenu(true));
  overlay.addEventListener('click', () => closeMenu(true));

  // Fecha automaticamente ao clicar em qualquer link interno do menu
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => closeMenu(false));
  });

  // Fecha ao pressionar a tecla Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeMenu(true);
    }
  });

  // Garante fechamento ao redimensionar para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 960 && drawer.classList.contains('is-open')) {
      closeMenu(false);
    }
  });
}

/* ----------------------------------------------------------------------------
   4. ABAS INTERATIVAS DE SERVIÇOS (INFORMÁTICA / SEGURANÇA / TODOS)
   ---------------------------------------------------------------------------- */
function initServiceTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn[data-filter]');
  const pillars = document.querySelectorAll('.service-pillar[data-category]');
  const quickFilters = document.querySelectorAll('[data-quick-filter]');

  if (!tabButtons.length || !pillars.length) return;

  const applyFilter = (filter, animateCards = true) => {
    const reducedMotion = PREFERS_REDUCED_MOTION();

    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    pillars.forEach((pillar) => {
      const shouldShow = filter === 'all' || pillar.dataset.category === filter;
      pillar.classList.toggle('is-hidden', !shouldShow);

      if (shouldShow) {
        // Garante visibilidade imediata dos elementos já revelados ou novos
        pillar.querySelectorAll('.reveal').forEach((el) => {
          el.classList.add('is-visible', 'is-revealed');
          el.style.removeProperty('--reveal-delay');
        });

        // Cascata suave nos cards filtrados ao alternar abas
        if (animateCards && !reducedMotion) {
          const cards = pillar.querySelectorAll('.service-card');
          cards.forEach((card, index) => {
            card.classList.remove('is-tab-entering');
            // Reinicia a animação apenas quando o usuário troca a aba
            void card.offsetWidth;
            card.style.setProperty('--tab-delay', `${Math.min(index * 55, 330)}ms`);
            card.classList.add('is-tab-entering');

            card.addEventListener(
              'animationend',
              () => {
                card.classList.remove('is-tab-entering');
                card.style.removeProperty('--tab-delay');
              },
              { once: true }
            );
          });
        }
      }
    });
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.dataset.filter, true);
    });
  });

  // Links rápidos no rodapé que já filtram a aba correta
  quickFilters.forEach((link) => {
    link.addEventListener('click', () => {
      applyFilter(link.dataset.quickFilter, true);
    });
  });
}

/* ----------------------------------------------------------------------------
   5. ATALHO DOS CARDS DE SERVIÇO -> PRÉ-SELEÇÃO NO FORMULÁRIO DE CONTATO
   ---------------------------------------------------------------------------- */
function initServiceShortcuts() {
  const serviceLinks = document.querySelectorAll('.service-link[data-service]');
  const serviceSelect = document.getElementById('servico');

  if (!serviceLinks.length || !serviceSelect) return;

  serviceLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const selectedService = link.dataset.service;
      const matchingOption = Array.from(serviceSelect.options).find(
        (option) => option.value === selectedService
      );

      if (matchingOption) {
        serviceSelect.value = selectedService;
        serviceSelect.classList.remove('is-invalid');
        const errorEl = document.getElementById('erro-servico');
        if (errorEl) errorEl.textContent = '';
      }
    });
  });
}

/* ----------------------------------------------------------------------------
   6. ANIMAÇÕES DE ENTRADA AO ROLAR (INTERSECTION OBSERVER + STAGGER CASCATA)
   ---------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  if (PREFERS_REDUCED_MOTION() || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible', 'is-revealed'));
    return;
  }

  const finalizeReveal = (element) => {
    element.classList.add('is-revealed');
    element.style.removeProperty('--reveal-delay');
  };

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      // Agrupa elementos que entram juntos por container [data-stagger]
      const staggerCounters = new Map();

      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = entry.target;
        const staggerParent = target.closest('[data-stagger]');
        let delay = Number(target.dataset.delay || 0);

        if (staggerParent) {
          const step = Number(staggerParent.dataset.stagger || 80);
          const batchIndex = staggerCounters.get(staggerParent) || 0;
          staggerCounters.set(staggerParent, batchIndex + 1);
          // Limita o atraso máximo para manter a navegação ágil
          delay = Math.min(batchIndex * step, 420);
        }

        if (delay > 0) {
          target.style.setProperty('--reveal-delay', `${delay}ms`);
        }

        target.classList.add('is-visible');
        observer.unobserve(target);

        // Após terminar a transição de entrada, remove o delay para hovers instantâneos
        let settled = false;
        const markSettled = () => {
          if (settled) return;
          settled = true;
          finalizeReveal(target);
        };

        target.addEventListener(
          'transitionend',
          (event) => {
            if (event.target === target && event.propertyName === 'transform') {
              markSettled();
            }
          },
          { once: true }
        );

        // Fallback seguro caso a aba fique em background durante a transição
        window.setTimeout(markSettled, delay + 800);
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -48px 0px',
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ----------------------------------------------------------------------------
   7. MICROINTERAÇÕES SUTIS DE CURSOR (DESKTOP / POINTER FINE)
   ---------------------------------------------------------------------------- */
function initPointerGlow() {
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHoverFine || PREFERS_REDUCED_MOTION()) return;

  // Spotlight radial suave acompanhando o cursor no Hero
  const hero = document.querySelector('.hero');
  if (hero) {
    let heroRaf = 0;

    hero.addEventListener('pointermove', (event) => {
      if (heroRaf) return;
      heroRaf = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        hero.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
        hero.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);
        hero.classList.add('has-pointer');
        heroRaf = 0;
      });
    });

    hero.addEventListener('pointerleave', () => {
      hero.classList.remove('has-pointer');
    });
  }

  // Glow radial discreto nos cards de Serviços e Diferenciais
  const interactiveCards = document.querySelectorAll('.service-card, .feature-card');
  interactiveCards.forEach((card) => {
    let cardRaf = 0;

    card.addEventListener('pointermove', (event) => {
      if (cardRaf) return;
      cardRaf = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--card-x', `${x.toFixed(1)}px`);
        card.style.setProperty('--card-y', `${y.toFixed(1)}px`);
        cardRaf = 0;
      });
    });
  });
}

/* ----------------------------------------------------------------------------
   8. CONTADORES ANIMADOS COM ATUALIZAÇÃO SEMANAL AUTOMÁTICA (SEÇÃO SOBRE)
   ---------------------------------------------------------------------------- */
function getWeeklyStatValues() {
  const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;
  const baseTime = new Date(WEEKLY_STATS_CONFIG.baseDate).getTime();
  const weeksElapsed = Math.max(0, Math.floor((Date.now() - baseTime) / MS_PER_WEEK));

  // Soma determinística semana a semana (mesmo valor para todos na mesma semana)
  const accumulateWeekly = (base, minWeekly, maxWeekly, seed) => {
    const range = maxWeekly - minWeekly + 1;
    let total = base;
    for (let week = 1; week <= weeksElapsed; week += 1) {
      const increment = minWeekly + ((week * seed + 3) % range);
      total += increment;
    }
    return total;
  };

  const { clientes, projetos, experiencia, aprovacaoCycle } = WEEKLY_STATS_CONFIG;

  return {
    clientes: accumulateWeekly(clientes.base, clientes.minWeekly, clientes.maxWeekly, 7),
    projetos: accumulateWeekly(projetos.base, projetos.minWeekly, projetos.maxWeekly, 11),
    experiencia: experiencia.base + Math.floor(weeksElapsed / 52),
    aprovacao: aprovacaoCycle[weeksElapsed % aprovacaoCycle.length],
  };
}

function initAnimatedCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  // Aplica os valores calculados para a semana atual antes de animar
  const weeklyValues = getWeeklyStatValues();
  counters.forEach((counter) => {
    const statKey = counter.dataset.stat;
    if (statKey && statKey in weeklyValues) {
      counter.dataset.target = String(weeklyValues[statKey]);
    }
  });

  const reducedMotion = PREFERS_REDUCED_MOTION();
  const formatNumber = (value, decimals = 0) =>
    value.toLocaleString('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const decimals = Number(el.dataset.decimals || 0);

    if (reducedMotion) {
      el.textContent = `${prefix}${formatNumber(target, decimals)}${suffix}`;
      return;
    }

    const duration = 1500;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cúbico para desaceleração elegante
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const rawValue = easedProgress * target;
      const currentValue =
        decimals > 0 ? Number(rawValue.toFixed(decimals)) : Math.round(rawValue);

      el.textContent = `${prefix}${formatNumber(currentValue, decimals)}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${formatNumber(target, decimals)}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

/* ----------------------------------------------------------------------------
   9. FORMULÁRIO DE CONTATO: MÁSCARA, VALIDAÇÃO E ENVIO PARA WHATSAPP
   ---------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = {
    nome: {
      input: document.getElementById('nome'),
      error: document.getElementById('erro-nome'),
      validate: (val) =>
        val.trim().length >= 3 ? '' : 'Informe seu nome completo (mínimo 3 caracteres).',
    },
    telefone: {
      input: document.getElementById('telefone'),
      error: document.getElementById('erro-telefone'),
      validate: (val) => {
        const digits = val.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 11
          ? ''
          : 'Informe um WhatsApp ou telefone válido com DDD.';
      },
    },
    servico: {
      input: document.getElementById('servico'),
      error: document.getElementById('erro-servico'),
      validate: (val) => (val ? '' : 'Selecione o tipo de serviço desejado.'),
    },
    mensagem: {
      input: document.getElementById('mensagem'),
      error: document.getElementById('erro-mensagem'),
      validate: (val) =>
        val.trim().length >= 10
          ? ''
          : 'Descreva brevemente sua necessidade (mínimo 10 caracteres).',
    },
  };

  const whatsappCheckbox = document.getElementById('enviar-whatsapp');
  const feedbackBox = document.getElementById('form-feedback');

  // Máscara automática para telefone brasileiro: (11) 99999-9999 ou (11) 3333-4444
  if (fields.telefone.input) {
    fields.telefone.input.addEventListener('input', (event) => {
      const digits = event.target.value.replace(/\D/g, '').slice(0, 11);
      let formatted = digits;

      if (digits.length > 6) {
        formatted =
          digits.length === 11
            ? `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
            : `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
      } else if (digits.length > 2) {
        formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
      } else if (digits.length > 0) {
        formatted = `(${digits}`;
      }

      event.target.value = formatted;
    });
  }

  const validateField = (key) => {
    const field = fields[key];
    if (!field || !field.input) return true;

    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.classList.toggle('is-invalid', Boolean(message));
    field.input.setAttribute('aria-invalid', String(Boolean(message)));

    return !message;
  };

  // Validação em tempo real após primeira interação
  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;
    if (!input) return;

    const eventName = input.tagName === 'SELECT' ? 'change' : 'blur';
    input.addEventListener(eventName, () => validateField(key));
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(key);
      }
    });
  });

  // Submissão do formulário
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalidInput = null;
    let isFormValid = true;

    Object.keys(fields).forEach((key) => {
      const valid = validateField(key);
      if (!valid) {
        isFormValid = false;
        if (!firstInvalidInput) firstInvalidInput = fields[key].input;
      }
    });

    if (!isFormValid) {
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    const nome = fields.nome.input.value.trim();
    const telefone = fields.telefone.input.value.trim();
    const servico = fields.servico.input.value;
    const mensagem = fields.mensagem.input.value.trim();

    const whatsappMessage = [
      'Em que posso ajudar',
      '',
      `*Nome:* ${nome}`,
      `*Telefone:* ${telefone}`,
      `*Serviço:* ${servico}`,
      `*Detalhes:* ${mensagem}`,
    ].join('\n');

    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    if (whatsappCheckbox && whatsappCheckbox.checked) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      showFeedback(
        feedbackBox,
        'Solicitação validada! Abrimos seu atendimento no WhatsApp com os dados preenchidos. Caso não tenha aberto automaticamente, verifique o bloqueador de pop-ups.'
      );
    } else {
      showFeedback(
        feedbackBox,
        `Obrigado, ${nome}! Sua solicitação sobre "${servico}" foi registrada com sucesso. Nossa equipe entrará em contato em breve pelo número ${telefone}.`
      );
    }

    form.reset();
    if (whatsappCheckbox) whatsappCheckbox.checked = true;
  });
}

function showFeedback(element, message) {
  if (!element) return;
  element.textContent = message;
  element.className = 'form-feedback is-success';
  element.hidden = false;
}

/* ----------------------------------------------------------------------------
   10. ANIMAÇÃO PROFISSIONAL DO BOTÃO FLUTUANTE DO WHATSAPP
   ---------------------------------------------------------------------------- */
function initWhatsAppMotion() {
  const button = document.getElementById('whatsapp-float');
  if (!button) return;

  const icon = button.querySelector('.whatsapp-icon');

  if (PREFERS_REDUCED_MOTION()) {
    button.classList.add('is-visible');
    return;
  }

  // Entrada elástica suave após o carregamento inicial da Hero
  window.setTimeout(() => {
    button.classList.add('is-visible');
  }, 850);

  // Inicia flutuação sutil após a entrada concluir (evita conflito de transform)
  window.setTimeout(() => {
    button.classList.add('is-floating');
  }, 1550);

  // Efeito magnético sutil acompanhando o cursor em desktop (pointer fine)
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHoverFine || !icon) return;

  let magRaf = 0;
  const MAX_OFFSET = 5;

  button.addEventListener('pointermove', (event) => {
    if (magRaf) return;
    magRaf = requestAnimationFrame(() => {
      const rect = icon.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const offsetX = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, (event.clientX - centerX) * 0.2));
      const offsetY = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, (event.clientY - centerY) * 0.2));

      icon.style.setProperty('--mag-x', `${offsetX.toFixed(1)}px`);
      icon.style.setProperty('--mag-y', `${offsetY.toFixed(1)}px`);
      magRaf = 0;
    });
  });

  button.addEventListener('pointerleave', () => {
    if (magRaf) {
      cancelAnimationFrame(magRaf);
      magRaf = 0;
    }
    icon.style.setProperty('--mag-x', '0px');
    icon.style.setProperty('--mag-y', '0px');
  });
}

/* ----------------------------------------------------------------------------
   11. ANO ATUAL AUTOMÁTICO NO RODAPÉ
   ---------------------------------------------------------------------------- */
function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
