const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

/**
 * Script para convertir Excel a JSON
 * Uso: node excel-to-json.js propiedades.xlsx
 * 
 * El archivo Excel debe tener una hoja llamada 'propiedades' con las columnas:
 * id, titulo, descripcion, precio, tipo, estatus, ubicacion, habitaciones, 
 * banios, parking, metros_cuadrados, destacada, imagen_principal, imagenes
 */

function convertirExcelAJSON(archivoExcel) {
  try {
    console.log(`\n📂 Leyendo archivo: ${archivoExcel}...\n`);

    // Verificar que el archivo existe
    if (!fs.existsSync(archivoExcel)) {
      console.error(`❌ Error: El archivo "${archivoExcel}" no existe.`);
      return;
    }

    // Leer el archivo Excel
    const workbook = XLSX.readFile(archivoExcel);
    
    // Obtener lista de hojas
    console.log(`📋 Hojas disponibles: ${workbook.SheetNames.join(', ')}`);
    
    // Usar la hoja 'propiedades' o la primera hoja
    const nombreHoja = workbook.SheetNames.find(h => 
      h.toLowerCase().includes('propiedad')
    ) || workbook.SheetNames[0];

    console.log(`✅ Usando hoja: "${nombreHoja}"\n`);

    // Convertir a JSON
    const datos = XLSX.utils.sheet_to_json(workbook.Sheets[nombreHoja]);

    // Procesar datos
    const propiedades = datos.map((row, index) => ({
      id: row.id || index + 1,
      titulo: row.titulo || '',
      descripcion: row.descripcion || '',
      precio: parseInt(row.precio) || 0,
      tipo: row.tipo || '',
      estatus: row.estatus || 'venta',
      ubicacion: row.ubicacion || '',
      habitaciones: parseInt(row.habitaciones) || 0,
      banios: parseInt(row.banios) || 0,
      parking: parseInt(row.parking) || 0,
      metros_cuadrados: parseInt(row.metros_cuadrados) || 0,
      destacada: row.destacada === 'sí' || row.destacada === 'si' || row.destacada === true,
      imagen_principal: row.imagen_principal || '',
      imagenes: row.imagenes 
        ? row.imagenes.split(',').map(img => img.trim())
        : []
    }));

    // Crear estructura JSON
    const jsonFinal = { propiedades };

    // Guardar archivo JSON
    const archivoSalida = 'data/propiedades.json';
    fs.writeFileSync(archivoSalida, JSON.stringify(jsonFinal, null, 2), 'utf-8');

    console.log(`✨ Conversión completada exitosamente!\n`);
    console.log(`📊 Propiedades convertidas: ${propiedades.length}`);
    console.log(`💾 Archivo guardado en: ${archivoSalida}\n`);

    // Mostrar preview
    console.log(`📝 Preview de la primera propiedad:`);
    console.log(JSON.stringify(propiedades[0], null, 2));

  } catch (error) {
    console.error(`❌ Error durante la conversión:`, error.message);
    console.log(`\n💡 Asegúrate de que:`);
    console.log(`   1. El archivo Excel existe`);
    console.log(`   2. Las columnas tengan los nombres correctos`);
    console.log(`   3. El formato de datos sea válido`);
  }
}

// Obtener archivo de argumentos
const args = process.argv.slice(2);
const archivoExcel = args[0] || 'propiedades.xlsx';

convertirExcelAJSON(archivoExcel);
