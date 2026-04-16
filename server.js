const express = require('express');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.static(path.join(__dirname))); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

//Rutas API
app.get('/', (req, res) => {
res.sendFile(path.join(__dirname, 'index.html'));
});

// AHORA DEBE QUEDAR ASÍ:
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html')); // <--- Agregamos 'public'
});

// API para contactos
app.post('/api/contacto', (req, res) => {
  try {
    const { nombre, correo, telefono, asunto, mensaje, propiedad_id } = req.body;

    // Validar datos
    if (!nombre || !correo || !asunto || !mensaje) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    // Crear objeto de contacto
    const contacto = {
      id: Date.now(),
      nombre,
      correo,
      telefono: telefono || '',
      asunto,
      mensaje,
      propiedad_id: propiedad_id || null,
      fecha: new Date().toISOString(),
      leido: false
    };

    // Guardar en archivo JSON
    const archivoContactos = path.join(__dirname, 'data', 'contactos.json');
    let contactos = [];

    if (fs.existsSync(archivoContactos)) {
      const contenido = fs.readFileSync(archivoContactos, 'utf8');
      contactos = JSON.parse(contenido);
    }

    contactos.push(contacto);
    fs.writeFileSync(archivoContactos, JSON.stringify(contactos, null, 2));

    // Opcional: Enviar email (requiere configuración de nodemailer)
    // enviarEmail(contacto);

    res.json({
      exito: true,
      mensaje: 'Contacto guardado correctamente',
      id: contacto.id
    });
  } catch (error) {
    console.error('Error en /api/contacto:', error);
    res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
});

// API para obtener contactos (con autenticación simple)
app.get('/api/contactos', (req, res) => {
  try {
    const token = req.headers.authorization;
    
    // Simple token check (en producción usar JWT)
    if (!token || token !== 'Bearer token123') {
      return res.status(401).json({ error: 'No autorizado' });
    }

    const archivoContactos = path.join(__dirname, 'data', 'contactos.json');
    
    if (!fs.existsSync(archivoContactos)) {
      return res.json([]);
    }

    const contenido = fs.readFileSync(archivoContactos, 'utf8');
    const contactos = JSON.parse(contenido);

    res.json(contactos);
  } catch (error) {
    console.error('Error en /api/contactos:', error);
    res.status(500).json({ error: 'Error al obtener contactos' });
  }
});

// API para obtener propiedades
app.get('/api/propiedades', (req, res) => {
  try {
    const archivoPropiedades = path.join(__dirname, 'data', 'propiedades.json');
    const contenido = fs.readFileSync(archivoPropiedades, 'utf8');
    const datos = JSON.parse(contenido);
    res.json(datos.propiedades);
  } catch (error) {
    console.error('Error en /api/propiedades:', error);
    res.status(500).json({ error: 'Error al obtener propiedades' });
  }
});

// API para obtener una propiedad específica
app.get('/api/propiedades/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const archivoPropiedades = path.join(__dirname, 'data', 'propiedades.json');
    const contenido = fs.readFileSync(archivoPropiedades, 'utf8');
    const datos = JSON.parse(contenido);
    
    const propiedad = datos.propiedades.find(p => p.id === id);
    
    if (!propiedad) {
      return res.status(404).json({ error: 'Propiedad no encontrada' });
    }

    res.json(propiedad);
  } catch (error) {
    console.error('Error en /api/propiedades/:id:', error);
    res.status(500).json({ error: 'Error al obtener la propiedad' });
  }
});

// API para actualizar propiedad
app.put('/api/propiedades/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const token = req.headers.authorization;

    // Validar autenticación
    if (!token || token !== 'Bearer token123') {
      return res.status(401).json({ error: 'No autorizado' });
    }

    const archivoPropiedades = path.join(__dirname, 'data', 'propiedades.json');
    const contenido = fs.readFileSync(archivoPropiedades, 'utf8');
    const datos = JSON.parse(contenido);

    const index = datos.propiedades.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Propiedad no encontrada' });
    }

    // Actualizar propiedad
    datos.propiedades[index] = { ...datos.propiedades[index], ...req.body };
    fs.writeFileSync(archivoPropiedades, JSON.stringify(datos, null, 2));

    res.json({
      exito: true,
      mensaje: 'Propiedad actualizada',
      propiedad: datos.propiedades[index]
    });
  } catch (error) {
    console.error('Error en PUT /api/propiedades/:id:', error);
    res.status(500).json({ error: 'Error al actualizar la propiedad' });
  }
});

// API para cargar archivo Excel (requiere librería xlsx)
app.post('/api/upload-excel', (req, res) => {
  try {
    const token = req.headers.authorization;

    // Validar autenticación
    if (!token || token !== 'Bearer token123') {
      return res.status(401).json({ error: 'No autorizado' });
    }

    // Implementar después con express-fileupload y xlsx
    res.json({ exito: false, mensaje: 'Función no implementada aún' });
  } catch (error) {
    console.error('Error en /api/upload-excel:', error);
    res.status(500).json({ error: 'Error al cargar archivo' });
  }
});

// Función para enviar email (opcional)
async function enviarEmail(contacto) {
  try {
    // Configurar transporte (reemplazar con credenciales reales)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'tu@email.com',
        pass: process.env.EMAIL_PASS || 'tu_password'
      }
    });

    const mailOptions = {
      from: contacto.correo,
      to: process.env.ADMIN_EMAIL || 'admin@inmobiliaria.com',
      subject: `Nuevo contacto: ${contacto.asunto}`,
      html: `
        <h2>Nuevo Contacto</h2>
        <p><strong>Nombre:</strong> ${contacto.nombre}</p>
        <p><strong>Correo:</strong> ${contacto.correo}</p>
        <p><strong>Teléfono:</strong> ${contacto.telefono}</p>
        <p><strong>Asunto:</strong> ${contacto.asunto}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${contacto.mensaje.replace(/\n/g, '<br>')}</p>
        ${contacto.propiedad_id ? `<p><strong>Propiedad ID:</strong> ${contacto.propiedad_id}</p>` : ''}
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Email enviado a:', mailOptions.to);
  } catch (error) {
    console.error('Error enviando email:', error);
  }
}

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n╔════════════════════════════════════════════╗`);
  console.log(`║   Servidor Inmobiliaria Premium           ║`);
  console.log(`║   Corriendo en: http://localhost:${PORT}        ║`);
  console.log(`╚════════════════════════════════════════════╝\n`);
  
  console.log('Rutas disponibles:');
  console.log('  GET  /                           - Página de inicio');
  console.log('  GET  /api/propiedades            - Obtener todas las propiedades');
  console.log('  GET  /api/propiedades/:id        - Obtener propiedad específica');
  console.log('  POST /api/contacto               - Enviar formulario de contacto');
  console.log('  GET  /api/contactos              - Obtener contactos (auth requerida)');
  console.log('  PUT  /api/propiedades/:id        - Actualizar propiedad (auth requerida)');
});
