document.addEventListener('DOMContentLoaded', () => {
  // Botón Ir Arriba (Back-To-Top)
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Cambiar la clase activa del índice al hacer clic
  const menuItems = document.querySelectorAll('.entry-item');
  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      menuItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Resaltar entrada del menú según scroll
  const sections = document.querySelectorAll('.doc-section');
  window.addEventListener('scroll', () => {
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (window.scrollY >= sectionTop - 150) {
        currentSectionId = section.getAttribute('id');
      }
    });
    if (currentSectionId) {
      menuItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-target') === currentSectionId) {
          item.classList.add('active');
        }
      });
    }
  });

  // Copiar código con Fallback Local (CORS/file:// seguro)
  const copyToClipboard = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    } else {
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
    btn.addEventListener('click', () => {
      const codeText = btn.previousElementSibling.textContent;
      copyToClipboard(codeText).then(() => {
        const originalText = btn.textContent;
        btn.textContent = '¡Copiado! ✓';
        btn.style.background = '#10b981';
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

  // BUSCADOR LOCAL DE MANUALES (100% file:// seguro, sin dependencias)
  const searchInput = document.getElementById('sidebar-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim().replace(/[-]/g, '');

      sections.forEach(section => {
        const title = section.querySelector('h2').textContent.toLowerCase().replace(/[-]/g, '');
        const bodyText = section.textContent.toLowerCase().replace(/[-]/g, '');
        const sectionId = section.getAttribute('id');
        const correspondingMenuItem = document.querySelector(`.entry-item[data-target="${sectionId}"]`);

        if (title.includes(query) || bodyText.includes(query)) {
          section.style.display = 'block';
          if (correspondingMenuItem) {
            correspondingMenuItem.style.display = 'block';
          }
        } else {
          section.style.display = 'none';
          if (correspondingMenuItem) {
            correspondingMenuItem.style.display = 'none';
          }
        }
      });
    });
  }
});
