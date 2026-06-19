document.addEventListener('DOMContentLoaded', () => {
  // Inyectar metadatos estructurados JSON-LD de forma dinámica (CSP compliant)
  const ldJson = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "niuton.",
    "url": "https://niuton.com.ar/",
    "description": "niuton. ciberseguridad y take out. Guías de bolsillo rápidas sobre privacidad digital, hardening de navegadores, seguridad Wi-Fi y soberanía tecnológica."
  };
  const ldScript = document.createElement('script');
  ldScript.type = 'application/ld+json';
  ldScript.textContent = JSON.stringify(ldJson);
  document.head.appendChild(ldScript);

  // Control de visibilidad y acción del botón Ir Arriba (Back-To-Top)
  const backToTopBtn = document.getElementById('back-to-top');

  let scrollTimeout;
  window.addEventListener('scroll', () => {
    if (!scrollTimeout) {
      window.requestAnimationFrame(() => {
        if (backToTopBtn) {
          if (window.scrollY > window.innerHeight * 0.8) {
            backToTopBtn.classList.add('visible');
          } else {
            backToTopBtn.classList.remove('visible');
          }
        }
        scrollTimeout = false;
      });
      scrollTimeout = true;
    }
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Easter Egg: Doble clic/tap en el astronauta para girar 360°
  const astroContainer = document.querySelector('.astronaut-container');
  if (astroContainer) {
    let isSpinning = false;
    const triggerSpin = () => {
      if (isSpinning) return;
      isSpinning = true;
      astroContainer.classList.add('astronaut-spin');
      // Quitar clase al terminar la animación para permitir giros subsecuentes
      setTimeout(() => {
        astroContainer.classList.remove('astronaut-spin');
        isSpinning = false;
      }, 1200);
    };

    astroContainer.addEventListener('dblclick', triggerSpin);
    // Soporte para doble toque táctil en móviles
    let lastTap = 0;
    astroContainer.addEventListener('touchstart', (e) => {
      const currentTime = new Date().getTime();
      const tapLength = currentTime - lastTap;
      if (tapLength < 300 && tapLength > 0) {
        triggerSpin();
        e.preventDefault(); // Prevenir zoom por defecto
      }
      lastTap = currentTime;
    });
  }

  // LÓGICA DE MODALES DE GUÍAS
  const serviceCards = document.querySelectorAll('.service-card');
  const modals = document.querySelectorAll('.guide-modal');
  const closeButtons = document.querySelectorAll('.close-btn');

  // Abrir modales
  serviceCards.forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const cardId = card.getAttribute('id');
      const targetModal = document.getElementById('modal-' + cardId);
      if (targetModal) {
        targetModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  // Cerrar modales (botón cerrar)
  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeModal = btn.closest('.guide-modal');
      if (activeModal) {
        activeModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // Cerrar modales (clic fuera del contenido)
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // Cerrar modales (tecla Escape)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modals.forEach(modal => {
        if (modal.classList.contains('active')) {
          modal.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    }
  });

  // LÓGICA DE CONFIRMACIÓN CONSCIENTE PARA CRYPTPAD
  const cryptpadBtn = document.getElementById('cryptpad-link-btn');
  const cryptpadModal = document.getElementById('modal-cryptpad-warning');
  if (cryptpadBtn && cryptpadModal) {
    cryptpadBtn.addEventListener('click', (e) => {
      e.preventDefault();
      cryptpadModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }

  // Botón Cancelar del modal de aviso
  const closeBtnAction = document.querySelector('.close-btn-action');
  if (closeBtnAction && cryptpadModal) {
    closeBtnAction.addEventListener('click', () => {
      cryptpadModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // LÓGICA DE COPIAR CÓDIGO (Con soporte de fallback para file:// y contextos inseguros)
  const copyToClipboard = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    } else {
      // Fallback robusto usando textarea temporal
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
      } catch (err) {
        console.error('Fallback copy failed', err);
      }
      document.body.removeChild(textArea);
      return Promise.resolve();
    }
  };

  const copyBtns = document.querySelectorAll('.copy-btn');
  copyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // Evitar navegación o activación de modales superiores
      const codeText = btn.previousElementSibling.textContent;
      copyToClipboard(codeText).then(() => {
        const originalText = btn.textContent;
        btn.textContent = '¡Copiado! ✓';
        btn.style.background = '#10b981'; // Cambio visual temporal a verde esmeralda
        btn.style.borderColor = '#10b981';
        btn.style.color = '#ffffff';
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.color = '';
        }, 2000);
      });
    });
  });

  // LÓGICA DE BÚSQUEDA Y FILTRADO EN TIEMPO REAL (Insensible a mayúsculas y guiones como en "Wi-Fi" / "wifi")
  const searchInput = document.getElementById('guide-search');
  const branches = document.querySelectorAll('.service-branch');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      // Normalizar la query quitando guiones y convirtiendo a minúsculas
      const query = e.target.value.toLowerCase().trim().replace(/[-]/g, '');

      branches.forEach(branch => {
        const cards = branch.querySelectorAll('.service-card');
        let visibleCardsCount = 0;

        cards.forEach(card => {
          // Normalizar títulos y descripciones quitando guiones y convirtiendo a minúsculas
          const title = card.querySelector('.service-card-title').textContent.toLowerCase().replace(/[-]/g, '');
          const desc = card.querySelector('.service-card-desc').textContent.toLowerCase().replace(/[-]/g, '');

          if (title.includes(query) || desc.includes(query)) {
            card.style.display = 'block';
            visibleCardsCount++;
          } else {
            card.style.display = 'none';
          }
        });

        // Si una columna se queda sin tarjetas que coincidan, ocultar la columna entera
        if (visibleCardsCount > 0) {
          branch.style.display = 'block';
        } else {
          branch.style.display = 'none';
        }
      });
    });
  }
});
