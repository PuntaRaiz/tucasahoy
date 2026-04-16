function mostrarPropiedadesDestacadas(propiedades) {
  const grid = document.getElementById('propiedades-destacadas');
  
  grid.innerHTML = propiedades.map(prop => `
    <div class="property-card">
      <div class="property-image" style="background-image: url('${prop.imagen_principal}');">
        <div class="property-badge ${prop.destacada ? 'destacada' : ''}">${prop.estatus === 'venta' ? 'VENTA' : 'RENTA'}</div>
      </div>
      <div class="property-content">
        <h3 class="property-title">${prop.titulo}</h3>
        <div class="property-location">📍 ${prop.ubicacion}</div>
        <div class="property-price">${prop.estatus === 'venta' ? '$' : ''}${prop.precio.toLocaleString()}${prop.estatus === 'renta' ? '/mes' : ''}</div>
        <div class="property-features">
         
          <span class="feature">📐 ${prop.metros_cuadrados}m²</span>
        </div>
        <p class="property-description">${prop.descripcion.substring(0, 80)}...</p>
        <div class="property-footer">
          <a href="propiedad-detalle.html?id=${prop.id}" class="btn btn-primary" style="flex: 1; text-align: center;">Ver Detalles</a>
          <button class="btn btn-secondary" onclick="window.location.href='https://wa.me/522711334445?text=Hola,%20me%20interesa%20la%20propiedad:%20${prop.titulo}'" style="flex: 1;">WhatsApp</button>
        </div>
      </div>
    </div>
  `).join('');
}

function buscarPropiedades() {
  const tipo = document.getElementById('search-tipo')?.value || '';
  const estatus = document.getElementById('search-estatus')?.value || '';
  const ubicacion = document.getElementById('search-ubicacion')?.value.toLowerCase() || '';
  const precio = parseFloat(document.getElementById('search-precio')?.value) || 0;

  const filtradas = todasLasPropiedades.filter(prop => {
    const cumpleTipo = !tipo || prop.tipo === tipo;
    const cumpleEstatus = !estatus || prop.estatus === estatus;
    const cumpleUbicacion = !ubicacion || prop.ubicacion.toLowerCase().includes(ubicacion);
    const cumpleprecio = precio === 0 || prop.precio <= precio;

    return cumpleTipo && cumpleEstatus && cumpleUbicacion && cumpleprecio;
  });

  // Redirigir a página de propiedades con los parámetros
  const params = new URLSearchParams({
    tipo: tipo || '',
    estatus: estatus || '',
    ubicacion: ubicacion || '',
    precio: precio || ''
  });

  window.location.href = `propiedades.html?${params.toString()}`;
}

// Nav responsiva (móvil)
function configurarNavResponsiva() {
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (!navToggle || !navMenu) return;

  const isMobileView = () => window.matchMedia('(max-width: 768px)').matches;

  const ajustarMenu = () => {
    if (isMobileView()) {
      navMenu.style.display = 'none';
      navMenu.style.flexDirection = 'column';
      navMenu.style.gap = '1rem';
      navMenu.style.padding = '1rem 0';
      navMenu.style.backgroundColor = 'var(--primary-color)';
      navMenu.style.position = 'absolute';
      navMenu.style.top = '60px';
      navMenu.style.left = '0';
      navMenu.style.right = '0';
      navMenu.style.zIndex = '999';
    } else {
      navMenu.style.display = 'flex';
      navMenu.style.position = '';
      navMenu.style.top = '';
      navMenu.style.left = '';
      navMenu.style.right = '';
      navMenu.style.zIndex = '';
      navMenu.style.backgroundColor = '';
      navMenu.style.padding = '';
      navMenu.style.flexDirection = '';
      navMenu.style.gap = '';
    }
  };

  ajustarMenu();

  navToggle.addEventListener('click', function(event) {
    event.stopPropagation();
    if (navMenu.style.display === 'flex') {
      navMenu.style.display = 'none';
    } else {
      navMenu.style.display = 'flex';
    }
  });

  document.addEventListener('click', function(event) {
    if (!isMobileView()) return;
    if (!event.target.closest('nav') && navMenu.style.display === 'flex') {
      navMenu.style.display = 'none';
    }
  });

  window.addEventListener('resize', ajustarMenu);
}

// Validar email
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Formatear moneda
function formatearMoneda(valor, tipo = 'USD') {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: tipo
  }).format(valor);
}

// Convertir números a palabras (para descripciones)
function numeroATexto(num) {
  const numeros = {
    0: 'cero', 1: 'uno', 2: 'dos', 3: 'tres', 4: 'cuatro',
    5: 'cinco', 6: 'seis', 7: 'siete', 8: 'ocho', 9: 'nueve'
  };
  return numeros[num] || num.toString();
}

// Guardar datos en localStorage
function guardarEnLocal(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch (error) {
    console.error('Error guardando en localStorage:', error);
    return false;
  }
}

// Obtener datos de localStorage
function obtenerDelLocal(clave) {
  try {
    const valor = localStorage.getItem(clave);
    return valor ? JSON.parse(valor) : null;
  } catch (error) {
    console.error('Error obteniendo de localStorage:', error);
    return null;
  }
}

// Function para generar URL de WhatsApp
function generarWhatsAppUrl(asunto, mensaje = '') {
  const numeroWhatsApp = '1234567890'; // Reemplazar con el número real
  const texto = `${asunto}${mensaje ? ': ' + mensaje : ''}`;
  return `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`;
}

// Función para mostrar alerta personalizada
function mostrarAlerta(mensaje, tipo = 'exito') {
  const alerta = document.createElement('div');
  alerta.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 2rem;
    border-radius: 5px;
    z-index: 10000;
    animation: slideIn 0.3s ease;
    ${tipo === 'exito' ? 'background-color: #27ae60; color: white;' : 'background-color: #e74c3c; color: white;'}
  `;
  alerta.textContent = mensaje;
  document.body.appendChild(alerta);

  setTimeout(() => {
    alerta.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => alerta.remove(), 300);
  }, 3000);
}

// Agregar estilos de animación
document.addEventListener('DOMContentLoaded', function() {
  if (!document.querySelector('style[data-animation]')) {
    const style = document.createElement('style');
    style.setAttribute('data-animation', 'true');
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes slideOut {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(400px);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
});

// Función para obtener parámetros de URL
function obtenerParametroURL(nombre) {
  const params = new URLSearchParams(window.location.search);
  return params.get(nombre);
}

// Cargar filtros desde URL
function cargarFiltrosDesdeURL() {
  const tipo = obtenerParametroURL('tipo');
  const estatus = obtenerParametroURL('estatus');
  const ubicacion = obtenerParametroURL('ubicacion');
  const precio = obtenerParametroURL('precio');

  if (tipo || estatus || ubicacion || precio) {
    if (tipo) document.getElementById('filtro-tipo').value = tipo;
    if (estatus) document.getElementById('filtro-estatus').value = estatus;
    if (ubicacion) document.getElementById('filtro-ubicacion').value = ubicacion;
    if (precio) document.getElementById('filtro-precio').value = precio;
  }
}

// Cargar todas las propiedades en la página de propiedades
function cargarPropiedades() {
  const gridElement = document.getElementById('propiedades-grid');
  
  if (!gridElement) return; // No estamos en la página de propiedades
  
  fetch('data/propiedades.json')
    .then(response => response.json())
    .then(data => {
      todasLasPropiedades = data.propiedades;
      mostrarPropiedades(todasLasPropiedades);
      cargarFiltrosDesdeURL();
    })
    .catch(error => {
      console.error('Error cargando propiedades:', error);
      gridElement.innerHTML = '<p>Error cargando propiedades. Por favor intenta más tarde.</p>';
    });
}

// Mostrar propiedades en el grid
function mostrarPropiedades(propiedades) {
  const gridElement = document.getElementById('propiedades-grid');
  const sinResultados = document.getElementById('sin-resultados');
  const contador = document.getElementById('contador-propiedades');
  
  if (!gridElement) return;
  
  if (propiedades.length === 0) {
    gridElement.innerHTML = '';
    sinResultados.style.display = 'block';
    contador.textContent = 'No se encontraron propiedades';
    return;
  }
  
  sinResultados.style.display = 'none';
  contador.textContent = `Se encontraron ${propiedades.length} propiedad${propiedades.length !== 1 ? 'es' : ''}`;
  
  gridElement.innerHTML = propiedades.map(prop => `
    <div class="property-card">
      <div class="property-image" style="background-image: url('${prop.imagen_principal}');">
        <div class="property-badge">${prop.estatus === 'venta' ? 'VENTA' : prop.estatus === 'renta' ? 'RENTA' : 'COMPRA'}</div>
      </div>
      <div class="property-content">
        <h3 class="property-title">${prop.titulo}</h3>
        <div class="property-location">📍 ${prop.ubicacion}</div>
        <div class="property-price">
          ${prop.estatus === 'venta' ? '$' : ''}${prop.precio.toLocaleString()}${prop.estatus === 'renta' ? '/mes' : ''}
        </div>
        <div class="property-features">
          <span class="feature">🛏️ ${prop.habitaciones} Hab.</span>
          <span class="feature">🚿 ${prop.banios} Baños</span>
          <span class="feature">📐 ${prop.metros_cuadrados}m²</span>
        </div>
        <p class="property-description">${prop.descripcion.substring(0, 100)}...</p>
        <div class="property-footer">
          <a href="propiedad-detalle.html?id=${prop.id}" class="btn btn-primary" style="flex: 1; text-align: center;">Ver Detalles</a>
          <button class="btn btn-secondary" onclick="window.location.href='https://wa.me/1234567890?text=Hola,%20me%20interesa%20la%20propiedad:%20${prop.titulo}'" style="flex: 1;">WhatsApp</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Aplicar filtros
function aplicarFiltros() {
  const tipo = document.getElementById('filtro-tipo').value;
  const estatus = document.getElementById('filtro-estatus').value;
  const ubicacion = document.getElementById('filtro-ubicacion').value.toLowerCase();
  const precio = parseFloat(document.getElementById('filtro-precio').value) || 0;

  const filtradas = todasLasPropiedades.filter(prop => {
    const cumpleTipo = !tipo || prop.tipo === tipo;
    const cumpleEstatus = !estatus || prop.estatus === estatus;
    const cumpleUbicacion = !ubicacion || prop.ubicacion.toLowerCase().includes(ubicacion);
    const cumpleprecio = precio === 0 || prop.precio <= precio;

    return cumpleTipo && cumpleEstatus && cumpleUbicacion && cumpleprecio;
  });

  mostrarPropiedades(filtradas);
}

// Limpiar filtros
function limpiarFiltros() {
  document.getElementById('filtro-tipo').value = '';
  document.getElementById('filtro-estatus').value = '';
  document.getElementById('filtro-ubicacion').value = '';
  document.getElementById('filtro-precio').value = '';
  
  mostrarPropiedades(todasLasPropiedades);
}

// Enviar formulario de contacto
function enviarFormulario(event) {
  event.preventDefault();
  
  const nombre = document.getElementById('nombre').value;
  const correo = document.getElementById('correo').value;
  const telefono = document.getElementById('telefono').value;
  const asunto = document.getElementById('asunto').value;
  const mensaje = document.getElementById('mensaje').value;
  
  // Validar campos requeridos
  if (!nombre || !correo || !asunto || !mensaje) {
    mostrarAlerta('Por favor completa todos los campos requeridos', 'error');
    return;
  }
  
  // Validar email
  if (!validarEmail(correo)) {
    mostrarAlerta('Por favor ingresa un email válido', 'error');
    return;
  }
  
  // Enviar datos al servidor
  fetch('/api/contacto', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      nombre,
      correo,
      telefono,
      asunto,
      mensaje
    })
  })
  .then(response => response.json())
  .then(data => {
    if (data.exito) {
      // Mostrar mensaje de éxito
      document.getElementById('mensaje-exito').style.display = 'block';
      document.getElementById('contactForm').reset();
      mostrarAlerta('¡Mensaje enviado correctamente!', 'exito');
      
      // Ocultar mensaje de éxito después de 5 segundos
      setTimeout(() => {
        document.getElementById('mensaje-exito').style.display = 'none';
      }, 5000);
    } else {
      mostrarAlerta('Error al enviar el mensaje. Intenta de nuevo.', 'error');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    mostrarAlerta('Error al conectar con el servidor', 'error');
  });
}