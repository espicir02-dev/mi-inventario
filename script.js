/* ================================================
   VARIABLES GLOBALES
   ================================================ */

// Array para almacenar todos los items del inventario
let inventory = [];

// Índice del item que se está editando (-1 significa nuevo item)
let editingIndex = -1;

// Contador para generar códigos únicos
let nextCode = 1;

/* ================================================
   FUNCIONES DE INICIALIZACIÓN
   ================================================ */

/**
 * Inicializa la aplicación cuando se carga la página
 */
window.addEventListener('load', function() {
    console.log('🚀 Iniciando Sistema de Inventario Avanzado...');
    
    // Cargar datos desde la base de datos local
    loadFromDatabase();
    
    // Actualizar fecha y hora
    updateDateTimeDisplay();
    
    // Configurar actualizador de hora cada segundo
    setInterval(updateDateTimeDisplay, 1000);
    
    // Configurar eventos de los filtros
    setupEventListeners();
    
    console.log('✅ Sistema iniciado correctamente');
});

/**
 * Configura todos los event listeners de la aplicación
 */
function setupEventListeners() {
    // Filtros y búsqueda
    document.getElementById('searchInput').addEventListener('input', renderTable);
    document.getElementById('categoryFilter').addEventListener('change', renderTable);
    document.getElementById('statusFilter').addEventListener('change', renderTable);
    
    // Formulario de items
    document.getElementById('itemForm').addEventListener('submit', handleFormSubmit);
    
    // Cerrar modal al hacer clic fuera
    document.getElementById('modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });
    
    // Cerrar modal con ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && document.getElementById('modal').style.display === 'block') {
            closeModal();
        }
    });
    
    // Guardar automáticamente antes de cerrar la página
    window.addEventListener('beforeunload', function() {
        saveToDatabase();
    });
}

/* ================================================
   FUNCIONES DE BASE DE DATOS LOCAL
   ================================================ */

/**
 * Guarda todos los datos en localStorage
 * @returns {boolean} True si se guardó correctamente
 */
function saveToDatabase() {
    try {
        // Crear objeto con todos los datos
        const data = {
            inventory: inventory,
            nextCode: nextCode,
            lastUpdate: new Date().toISOString()
        };
        
        // Guardar en localStorage
        localStorage.setItem('municipalidad_inventory', JSON.stringify(data));
        
        console.log('✅ Datos guardados en base de datos local');
        showToast('Datos guardados correctamente', 'success');
        return true;
    } catch (error) {
        console.error('❌ Error al guardar en base de datos:', error);
        showToast('Error al guardar los datos', 'error');
        return false;
    }
}

/**
 * Carga todos los datos desde localStorage
 * @returns {boolean} True si se cargó correctamente
 */
function loadFromDatabase() {
    try {
        // Intentar cargar datos guardados
        const savedData = localStorage.getItem('municipalidad_inventory');
        
        if (savedData) {
            const data = JSON.parse(savedData);
            
            // Cargar datos si existen
            if (data.inventory && Array.isArray(data.inventory)) {
                inventory = data.inventory;
                nextCode = data.nextCode || inventory.length + 1;
                
                console.log(`✅ ${inventory.length} items cargados desde base de datos`);
            }
        } else {
            // Si no hay datos guardados, cargar datos de ejemplo
            loadSampleData();
            saveToDatabase();
        }
        
        // Actualizar la interfaz
        renderTable();
        updateStats();
        return true;
        
    } catch (error) {
        console.error('❌ Error al cargar desde base de datos:', error);
        
        // En caso de error, cargar datos de ejemplo
        loadSampleData();
        showToast('Error al cargar datos. Cargando datos de ejemplo.', 'warning');
        return false;
    }
}

/**
 * Carga datos de ejemplo para demostración
 */
//  /*
/* function loadSampleData() {
    console.log(' Cargando datos de ejemplo...');
    
    inventory = [
        {
            codigo: 'MLL-001',
            categoria: 'Archivadores',
            descripcion: 'Archivador metálico 4 gavetas color beige',
            ubicacion: 'Oficina del Alcalde',
            estado: 'Bueno',
            fechaIngreso: '2024-01-15',
            responsable: 'María González',
            valor: 320.00,
            observaciones: 'Con llave, excelente estado'
        },
        {
            codigo: 'MLL-002',
            categoria: 'Equipos de Cómputo',
            descripcion: 'Computadora de escritorio HP Core i5',
            ubicacion: 'Secretaría',
            estado: 'Bueno',
            fechaIngreso: '2023-08-20',
            responsable: 'Carlos Pérez',
            valor: 1800.00,
            observaciones: 'Incluye monitor LED 22" y teclado'
        },
        {
            codigo: 'MLL-003',
            categoria: 'Mobiliario',
            descripcion: 'Escritorio de madera 1.50m x 0.80m',
            ubicacion: 'Oficina de Administración',
            estado: 'Regular',
            fechaIngreso: '2022-03-10',
            responsable: 'Ana López',
            valor: 450.00,
            observaciones: 'Necesita barnizado y reparación menor'
        },
        {
            codigo: 'MLL-004',
            categoria: 'Equipos de Oficina',
            descripcion: 'Impresora multifuncional Canon',
            ubicacion: 'Área de Archivo',
            estado: 'Malo',
            fechaIngreso: '2021-05-15',
            responsable: 'Pedro Ramírez',
            valor: 650.00,
            observaciones: 'Requiere reparación urgente'
        },
        {
            codigo: 'MLL-005',
            categoria: 'Vehículos',
            descripcion: 'Motocicleta Honda Wave 110cc',
            ubicacion: 'Garaje Municipal',
            estado: 'Bueno',
            fechaIngreso: '2023-11-02',
            responsable: 'José Martínez',
            valor: 3200.00,
            observaciones: 'Para gestiones y trámites'
        }
    ];
    
    nextCode = 6;
} */
/*/
/* ================================================
   FUNCIONES DE RESPALDO Y RESTAURACIÓN
   ================================================ */

/**
 * Crea un archivo de respaldo con todos los datos
 */
function backupData() {
    try {
        // Crear objeto de respaldo completo
        const backup = {
            version: '2.0',
            municipalidad: 'Centro Poblado de Llicua',
            fecha: new Date().toISOString(),
            totalItems: inventory.length,
            inventory: inventory,
            nextCode: nextCode,
            stats: {
                bueno: inventory.filter(i => i.estado === 'Bueno').length,
                regular: inventory.filter(i => i.estado === 'Regular').length,
                malo: inventory.filter(i => i.estado === 'Malo').length,
                valorTotal: inventory.reduce((sum, item) => sum + (item.valor || 0), 0)
            }
        };
        
        // Convertir a JSON formateado
        const dataStr = JSON.stringify(backup, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        // Crear y descargar archivo
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `backup_inventario_llicua_${new Date().toISOString().split('T')[0]}.json`;
        
        // Simular clic para descargar
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Mostrar confirmación
        showToast('Respaldo creado exitosamente', 'success');
        
    } catch (error) {
        console.error('Error al crear respaldo:', error);
        showToast('Error al crear el respaldo', 'error');
    }
}

/**
 * Restaura datos desde un archivo de respaldo
 * @param {Event} event - Evento del input file
 */
function restoreData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const backup = JSON.parse(e.target.result);
            
            // Validar estructura del backup
            if (!backup.inventory || !Array.isArray(backup.inventory)) {
                throw new Error('Archivo de respaldo inválido');
            }
            
            // Mostrar información del respaldo
            const backupDate = backup.fecha ? new Date(backup.fecha).toLocaleString('es-PE') : 'No disponible';
            const message = `¿Restaurar respaldo?\n\n` +
                          `📅 Fecha: ${backupDate}\n` +
                          `📦 Items: ${backup.inventory.length}\n` +
                          `🏛️ Municipalidad: ${backup.municipalidad || 'No especificada'}\n\n` +
                          `⚠️ Esto reemplazará todos los datos actuales.`;
            
            if (confirm(message)) {
                // Restaurar datos
                inventory = backup.inventory;
                nextCode = backup.nextCode || inventory.length + 1;
                
                // Guardar en base de datos
                saveToDatabase();
                
                // Actualizar interfaz
                renderTable();
                updateStats();
                
                showToast(`Respaldo restaurado: ${inventory.length} items`, 'success');
            }
            
        } catch (error) {
            console.error('Error al restaurar respaldo:', error);
            showToast('Error: Archivo de respaldo inválido', 'error');
        }
    };
    
    reader.readAsText(file);
    
    // Limpiar el input
    event.target.value = '';
}

/**
 * Limpia todos los datos de la base de datos
 */
function clearAllData() {
    const confirmMessage = `⚠️ ADVERTENCIA: ELIMINACIÓN TOTAL\n\n` +
                          `Se eliminarán TODOS los datos:\n` +
                          `• ${inventory.length} items del inventario\n` +
                          `• Todos los registros históricos\n` +
                          `• Configuraciones guardadas\n\n` +
                          `Esta acción NO se puede deshacer.\n\n` +
                          `¿Continuar?`;
    
    if (confirm(confirmMessage)) {
        if (confirm('🚨 CONFIRMACIÓN FINAL\n\n¿Eliminar TODOS los datos?')) {
            // Limpiar localStorage
            localStorage.removeItem('municipalidad_inventory');
            
            // Reiniciar variables
            inventory = [];
            nextCode = 1;
            
            // Actualizar interfaz
            renderTable();
            updateStats();
            
            showToast('Base de datos limpia completamente', 'success');
            console.log('🗑️ Base de datos limpia');
        }
    }
}

/* ================================================
   FUNCIONES DE INTERFAZ
   ================================================ */

/**
 * Actualiza la visualización de fecha y hora
 */
function updateDateTimeDisplay() {
    const now = new Date();
    
    // Fecha
    const dateOptions = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const dateStr = now.toLocaleDateString('es-PE', dateOptions);
    document.getElementById('currentDate').textContent = dateStr;
    
    // Hora
    const timeStr = now.toLocaleTimeString('es-PE');
    document.getElementById('currentTime').textContent = timeStr;
}

/**
 * Muestra una notificación toast
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo: success, error, warning
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const icon = toast.querySelector('.toast-icon i');
    const messageText = toast.querySelector('.toast-message span');
    
    // Configurar icono según tipo
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-times-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    icon.className = icons[type] || icons.success;
    messageText.textContent = message;
    
    // Aplicar clase de tipo
    toast.className = `toast ${type}`;
    
    // Mostrar toast
    toast.classList.add('show');
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Limpia todos los filtros aplicados
 */
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('statusFilter').value = '';
    renderTable();
    showToast('Filtros limpiados', 'success');
}

/* ================================================
   FUNCIONES DE RENDERIZADO
   ================================================ */

/**
 * Renderiza la tabla con los datos filtrados
 */
function renderTable() {
    const tbody = document.getElementById('inventoryBody');
    const noDataMessage = document.getElementById('noDataMessage');
    const resultsCount = document.getElementById('resultsCount');
    
    // Obtener valores de los filtros
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    // Filtrar datos
    let filteredInventory = inventory.filter(item => {
        // Filtro de búsqueda (busca en múltiples campos)
        const matchesSearch = !searchTerm || 
            item.descripcion.toLowerCase().includes(searchTerm) ||
            item.codigo.toLowerCase().includes(searchTerm) ||
            (item.responsable && item.responsable.toLowerCase().includes(searchTerm)) ||
            (item.ubicacion && item.ubicacion.toLowerCase().includes(searchTerm)) ||
            (item.observaciones && item.observaciones.toLowerCase().includes(searchTerm));
        
        // Filtro de categoría
        const matchesCategory = !categoryFilter || item.categoria === categoryFilter;
        
        // Filtro de estado
        const matchesStatus = !statusFilter || item.estado === statusFilter;
        
        return matchesSearch && matchesCategory && matchesStatus;
    });
    
    // Actualizar contador de resultados
    resultsCount.textContent = `${filteredInventory.length} elemento${filteredInventory.length !== 1 ? 's' : ''} encontrado${filteredInventory.length !== 1 ? 's' : ''}`;
    
    // Mostrar/ocultar mensaje sin datos
    if (filteredInventory.length === 0) {
        tbody.innerHTML = '';
        noDataMessage.style.display = 'block';
        return;
    } else {
        noDataMessage.style.display = 'none';
    }
    
    // Generar HTML de la tabla
    tbody.innerHTML = filteredInventory.map((item, index) => {
        const originalIndex = inventory.indexOf(item);
        const statusClass = `status-${item.estado.toLowerCase()}`;
        const statusIcon = getStatusIcon(item.estado);
        const categoryIcon = getCategoryIcon(item.categoria);
        
        return `
            <tr data-index="${originalIndex}">
                <td><strong>${item.codigo}</strong></td>
                <td>${categoryIcon} ${item.categoria}</td>
                <td>${item.descripcion}</td>
                <td>${item.ubicacion || '<em>No especificada</em>'}</td>
                <td><span class="${statusClass}">${statusIcon} ${item.estado}</span></td>
                <td>${formatDate(item.fechaIngreso)}</td>
                <td>${item.responsable || '<em>No asignado</em>'}</td>
                <td><strong>S/ ${formatCurrency(item.valor || 0)}</strong></td>
                <td>${item.observaciones || '<em>Sin observaciones</em>'}</td>
                <td>
                    <div class="actions">
                        <button class="btn-small btn-edit" onclick="editItem(${originalIndex})" title="Editar item">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-small btn-delete" onclick="deleteItem(${originalIndex})" title="Eliminar item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Actualiza las estadísticas del dashboard
 */
function updateStats() {
    // Calcular estadísticas
    const total = inventory.length;
    const bueno = inventory.filter(i => i.estado === 'Bueno').length;
    const regular = inventory.filter(i => i.estado === 'Regular').length;
    const malo = inventory.filter(i => i.estado === 'Malo').length;
    const valorTotal = inventory.reduce((sum, item) => sum + (item.valor || 0), 0);
    
    // Actualizar elementos del DOM con animación
    animateNumber('totalItems', total);
    animateNumber('buenoItems', bueno);
    animateNumber('regularItems', regular);
    animateNumber('maloItems', malo);
    
    // Actualizar valor total con formato de moneda
    const valueElement = document.getElementById('totalValue');
    valueElement.textContent = `S/ ${formatCurrency(valorTotal)}`;
}

/**
 * Anima un número desde 0 hasta el valor final
 * @param {string} elementId - ID del elemento
 * @param {number} finalValue - Valor final
 */
function animateNumber(elementId, finalValue) {
    const element = document.getElementById(elementId);
    const currentValue = parseInt(element.textContent) || 0;
    
    if (currentValue === finalValue) return;
    
    const duration = 1000; // 1 segundo
    const steps = 20;
    const increment = (finalValue - currentValue) / steps;
    const stepDuration = duration / steps;
    
    let current = currentValue;
    let step = 0;
    
    const timer = setInterval(() => {
        step++;
        current += increment;
        
        if (step >= steps) {
            element.textContent = finalValue;
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current);
        }
    }, stepDuration);
}

/* ================================================
   FUNCIONES DE UTILIDAD
   ================================================ */

/**
 * Genera un código único para nuevos items
 * @returns {string} Código generado
 */
function generateCode() {
    return `MLL-${String(nextCode).padStart(3, '0')}`;
}

/**
 * Obtiene el icono correspondiente al estado
 * @param {string} estado - Estado del item
 * @returns {string} Icono HTML
 */
function getStatusIcon(estado) {
    const icons = {
        'Bueno': '✅',
        'Regular': '⚠️',
        'Malo': '❌'
    };
    return icons[estado] || '❓';
}

/**
 * Obtiene el icono correspondiente a la categoría
 * @param {string} categoria - Categoría del item
 * @returns {string} Icono HTML
 */
function getCategoryIcon(categoria) {
    const icons = {
        'Archivadores': '📁',
        'Documentos': '📄',
        'Mobiliario': '🪑',
        'Equipos de Cómputo': '💻',
        'Equipos de Oficina': '🖨️',
        
    };
    return icons[categoria] || '📦';
}

/**
 * Formatea una fecha para mostrar
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatDate(dateString) {
    if (!dateString) return '<em>No especificada</em>';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        return dateString;
    }
}

/**
 * Formatea un número como moneda
 * @param {number} amount - Cantidad a formatear
 * @returns {string} Cantidad formateada
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-PE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

/* ================================================
   FUNCIONES DEL MODAL
   ================================================ */

/**
 * Muestra el formulario para agregar un nuevo item
 */
function showAddForm() {
    editingIndex = -1;
    
    // Actualizar título del modal
    const modalTitle = document.getElementById('modalTitle');
    modalTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Agregar Nuevo Item';
    
    // Limpiar formulario
    document.getElementById('itemForm').reset();
    
    // Establecer fecha actual por defecto
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fechaIngreso').value = today;
    
    // Mostrar modal
    document.getElementById('modal').style.display = 'block';
    
    // Focus en el primer campo
    setTimeout(() => {
        document.getElementById('categoria').focus();
    }, 100);
}

/**
 * Muestra el formulario para editar un item existente
 * @param {number} index - Índice del item a editar
 */
function editItem(index) {
    if (index < 0 || index >= inventory.length) {
        showToast('Error: Item no encontrado', 'error');
        return;
    }
    
    editingIndex = index;
    const item = inventory[index];
    
    // Actualizar título del modal
    const modalTitle = document.getElementById('modalTitle');
    modalTitle.innerHTML = '<i class="fas fa-edit"></i> Editar Item';
    
    // Llenar formulario con datos existentes
    document.getElementById('categoria').value = item.categoria;
    document.getElementById('descripcion').value = item.descripcion;
    document.getElementById('ubicacion').value = item.ubicacion || '';
    document.getElementById('estado').value = item.estado;
    document.getElementById('fechaIngreso').value = item.fechaIngreso || '';
    document.getElementById('responsable').value = item.responsable || '';
    document.getElementById('valor').value = item.valor || '';
    document.getElementById('observaciones').value = item.observaciones || '';
    
    // Mostrar modal
    document.getElementById('modal').style.display = 'block';
    
    // Focus en descripción
    setTimeout(() => {
        document.getElementById('descripcion').focus();
        document.getElementById('descripcion').select();
    }, 100);
}

/**
 * Elimina un item del inventario
 * @param {number} index - Índice del item a eliminar
 */
function deleteItem(index) {
    if (index < 0 || index >= inventory.length) {
        showToast('Error: Item no encontrado', 'error');
        return;
    }
    
    const item = inventory[index];
    const confirmMessage = `¿Eliminar este item?\n\n` +
                          `📦 ${item.descripcion}\n` +
                          `🏷️ Código: ${item.codigo}\n` +
                          `💰 Valor: S/ ${formatCurrency(item.valor || 0)}\n\n` +
                          `⚠️ Esta acción no se puede deshacer.`;
    
    if (confirm(confirmMessage)) {
        // Eliminar item del array
        inventory.splice(index, 1);
        
        // Guardar cambios en base de datos
        saveToDatabase();
        
        // Actualizar interfaz
        renderTable();
        updateStats();
        
        showToast('Item eliminado correctamente', 'success');
        console.log(`🗑️ Item eliminado: ${item.codigo}`);
    }
}

/**
 * Cierra el modal de formulario
 */
function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
    
    // Limpiar formulario
    document.getElementById('itemForm').reset();
    editingIndex = -1;
}

/**
 * Maneja el envío del formulario
 * @param {Event} e - Evento del formulario
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    try {
        // Obtener datos del formulario
        const formData = {
            categoria: document.getElementById('categoria').value.trim(),
            descripcion: document.getElementById('descripcion').value.trim(),
            ubicacion: document.getElementById('ubicacion').value.trim(),
            estado: document.getElementById('estado').value,
            fechaIngreso: document.getElementById('fechaIngreso').value,
            responsable: document.getElementById('responsable').value.trim(),
            valor: parseFloat(document.getElementById('valor').value) || 0,
            observaciones: document.getElementById('observaciones').value.trim()
        };
        
        // Validaciones básicas
        if (!formData.categoria) {
            showToast('Error: Selecciona una categoría', 'error');
            document.getElementById('categoria').focus();
            return;
        }
        
        if (!formData.descripcion) {
            showToast('Error: Ingresa una descripción', 'error');
            document.getElementById('descripcion').focus();
            return;
        }
        
        // Crear objeto del item
        const newItem = {
           codigo: `CPLL-${String(inventory.length + 1).padStart(3, '0')}`,
            categoria: formData.categoria,
            descripcion: formData.descripcion,
            ubicacion: formData.ubicacion,
            estado: formData.estado,
            fechaIngreso: formData.fechaIngreso,
            responsable: formData.responsable,
            valor: formData.valor,
            observaciones: formData.observaciones
        };
        
        // Agregar o actualizar item
        if (editingIndex === -1) {
            // Nuevo item
            inventory.push(newItem);
           // nextCode++;//
            showToast(`Item agregado: ${newItem.codigo}`, 'success');
            console.log(`➕ Nuevo item agregado: ${newItem.codigo}`);
        } else {
            // Actualizar item existente
            const oldCode = inventory[editingIndex].codigo;
            inventory[editingIndex] = newItem;
            showToast(`Item actualizado: ${oldCode}`, 'success');
            console.log(`✏️ Item actualizado: ${oldCode}`);
        }
        
        // Guardar en base de datos
        saveToDatabase();
        
        // Cerrar modal y actualizar interfaz
        closeModal();
        renderTable();
        updateStats();
        
    } catch (error) {
        console.error('Error al procesar formulario:', error);
        showToast('Error al guardar el item', 'error');
    }
}

/* ================================================
   FUNCIÓN DE EXPORTACIÓN A EXCEL
   ================================================ */

/**
 * Exporta el inventario completo a Excel
 */
function exportToExcel() {
    try {
        // Mostrar loading
        const exportBtn = document.querySelector('button[onclick="exportToExcel()"]');
        const originalText = exportBtn.innerHTML;
        exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exportando...';
        exportBtn.disabled = true;
        
        // Generar fecha y estadísticas
        const now = new Date();
        const fechaExport = now.toLocaleDateString('es-PE');
        const horaExport = now.toLocaleTimeString('es-PE');
        
        const stats = {
            total: inventory.length,
            bueno: inventory.filter(i => i.estado === 'Bueno').length,
            regular: inventory.filter(i => i.estado === 'Regular').length,
            malo: inventory.filter(i => i.estado === 'Malo').length,
            valorTotal: inventory.reduce((sum, item) => sum + (item.valor || 0), 0)
        };
        
        // Crear contenido HTML para Excel
        let htmlContent = `
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Calibri, Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .header h1 { color: #2C3E50; font-size: 24px; margin-bottom: 5px; }
                    .header h2 { color: #3498DB; font-size: 18px; margin-bottom: 20px; }
                    .info-table { margin-bottom: 30px; }
                    .info-table td { padding: 5px 10px; border: 1px solid #ddd; }
                    .data-table { border-collapse: collapse; width: 100%; margin-top: 20px; }
                    .data-table th { background-color: #34495E; color: white; padding: 12px 8px; border: 1px solid #2C3E50; font-weight: bold; text-align: center; }
                    .data-table td { padding: 8px; border: 1px solid #ddd; vertical-align: top; }
                    .data-table tr:nth-child(even) { background-color: #f9f9f9; }
                    .status-bueno { background-color: #D4EDDA; color: #155724; padding: 4px 8px; border-radius: 4px; font-weight: bold; }
                    .status-regular { background-color: #FFF3CD; color: #856404; padding: 4px 8px; border-radius: 4px; font-weight: bold; }
                    .status-malo { background-color: #F8D7DA; color: #721C24; padding: 4px 8px; border-radius: 4px; font-weight: bold; }
                    .currency { text-align: right; font-weight: bold; }
                    .center { text-align: center; }
                    .footer { margin-top: 30px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>INVENTARIO MUNICIPAL</h1>
                    <h2>Centro Poblado de Llicua</h2>
                    //
                    <p><strong> </strong></p>
                </div>
                
                <table class="info-table">
                    <tr><td><strong>Fecha de Exportación:</strong></td><td>${fechaExport}</td></tr>
                    <tr><td><strong>Hora de Exportación:</strong></td><td>${horaExport}</td></tr>
                    <tr><td><strong>Total de Items:</strong></td><td>${stats.total}</td></tr>
                    <tr><td><strong>Items en Buen Estado:</strong></td><td>${stats.bueno}</td></tr>
                    <tr><td><strong>Items en Estado Regular:</strong></td><td>${stats.regular}</td></tr>
                    <tr><td><strong>Items en Mal Estado:</strong></td><td>${stats.malo}</td></tr>
                    <tr><td><strong>Valor Total Estimado:</strong></td><td>S/ ${formatCurrency(stats.valorTotal)}</td></tr>
                </table>
                
                <table class="data-table">
                    <thead>
                        <tr>
                            <th style="width: 80px;">Código</th>
                            <th style="width: 120px;">Categoría</th>
                            <th style="width: 200px;">Descripción</th>
                            <th style="width: 120px;">Ubicación</th>
                            <th style="width: 80px;">Estado</th>
                            <th style="width: 100px;">Fecha Ingreso</th>
                            <th style="width: 120px;">Responsable</th>
                            <th style="width: 80px;">Valor (S/)</th>
                            <th style="width: 150px;">Observaciones</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        // Agregar filas de datos
        inventory.forEach(item => {
            const statusClass = `status-${item.estado.toLowerCase()}`;
            htmlContent += `
                <tr>
                    <td class="center"><strong>${item.codigo}</strong></td>
                    <td>${item.categoria}</td>
                    <td>${item.descripcion}</td>
                    <td>${item.ubicacion || 'No especificada'}</td>
                    <td class="center"><span class="${statusClass}">${item.estado}</span></td>
                    <td class="center">${formatDate(item.fechaIngreso)}</td>
                    <td>${item.responsable || 'No asignado'}</td>
                    <td class="currency">S/ ${formatCurrency(item.valor || 0)}</td>
                    <td>${item.observaciones || 'Sin observaciones'}</td>
                </tr>
            `;
        });
        
        // Cerrar HTML
        htmlContent += `
                    </tbody>
                </table>
                
                <div class="footer">
                    <p><strong>Generado por:</strong> Sistema de Inventario Avanzado - Municipalidad de Llicua</p>
                    <p><strong>Versión:</strong> 2.0 | <strong>Base de Datos:</strong> Local Storage</p>
                </div>
            </body>
            </html>
        `;
        
        // Crear y descargar archivo
        const blob = new Blob([htmlContent], { 
            type: 'application/vnd.ms-excel;charset=utf-8;' 
        });
        
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Inventario_Municipal_Llicua_${now.toISOString().split('T')[0]}.xls`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Restaurar botón
        setTimeout(() => {
            exportBtn.innerHTML = originalText;
            exportBtn.disabled = false;
        }, 1000);
        
        showToast(`Excel exportado: ${inventory.length} items`, 'success');
        console.log('📊 Exportación a Excel completada');
        
    } catch (error) {
        console.error('Error al exportar a Excel:', error);
        showToast('Error al exportar a Excel', 'error');
        
        // Restaurar botón en caso de error
        const exportBtn = document.querySelector('button[onclick="exportToExcel()"]');
        exportBtn.innerHTML = '<i class="fas fa-file-excel"></i> Exportar Excel';
        exportBtn.disabled = false;
    }
}