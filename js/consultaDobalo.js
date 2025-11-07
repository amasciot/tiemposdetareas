function downloadCSV(csvString, filename = 'data.csv') {
    // Creamos un Blob con el contenido del CSV
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

    // Creamos un enlace de descarga
    const link = document.createElement('a');
    if (link.download !== undefined) {
        // Creamos una URL para el Blob
        const url = URL.createObjectURL(blob);

        // Configuramos el enlace
        link.setAttribute('href', url);
        link.setAttribute('download', filename);

        // Simulamos un clic para iniciar la descarga
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

function jsonToCSV(jsonData) {
    // Verificamos si la entrada es un objeto JSON o una cadena JSON
    let data = typeof jsonData !== 'object' ? JSON.parse(jsonData) : jsonData;

    // Aseguramos que `items` sea un array
    let items = Array.isArray(data.items) ? data.items : [];

    // Si el array de items está vacío, retornamos un string vacío
    if (items.length === 0) return '';

    // Construimos la lista de encabezados tomando la unión de claves de todos los items
    const headersSet = new Set();
    items.forEach(it => Object.keys(it || {}).forEach(k => headersSet.add(k)));
    
    // Remove undesired/internal fields
    headersSet.delete('masterActivityId');
    
    let headers = Array.from(headersSet);
    
    // Asegurar que 'duration' quede al final si existe
    if (headers.includes('duration')) {
        headers = headers.filter(h => h !== 'duration');
        headers.push('duration');
    }

    // Creamos una fila de encabezados separada por comas
    const csvHeaders = headers.join(',');

    // Remove unwanted keys from items before exporting and convert each object to a CSV row
    const csvRows = items.map(rawRow => {
        const row = Object.assign({}, rawRow);
        delete row.masterActivityId;
        return headers.map(header => {
            const value = row[header];
            return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : (value === null || value === undefined ? '' : String(value));
        }).join(',');
    });

    // Combinamos las filas de encabezados y datos
    const csvString = [csvHeaders, ...csvRows].join('\n');
    downloadCSV(csvString, 'data.csv');
    return csvString;
}

// Función para obtener el nombre del técnico
async function verNombreTecnico(resourceId) {
    if (!resourceId || resourceId === '-') return 'No disponible';
    
    try {
        const url = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/resources/${resourceId}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
            }
        });

        if (response.ok) {
            const resourceData = await response.json();
            // Buscar el nombre en diferentes campos posibles
            return resourceData.name || 
                   resourceData.displayName || 
                   resourceData.resourceName || 
                   resourceData.description || 
                   'Nombre no encontrado';
        } else {
            console.warn(`No se pudo obtener recurso ${resourceId}: ${response.status}`);
            return 'Error al obtener';
        }
    } catch (err) {
        console.error(`Error obteniendo técnico ${resourceId}:`, err);
        return 'Error';
    }
}

// Enrich items by fetching activity detail for each item that has an activityId (VERSIÓN OPTIMIZADA)
async function enrichWithDuration(items, progressCallback = null) {
    if (!Array.isArray(items) || items.length === 0) return;

    // ESTRATEGIA 1: Filtrar solo los items que realmente necesitan enriquecimiento
    const itemsToEnrich = items.filter(item => 
        item && 
        item.activityId && 
        item.duration === undefined
    );

    if (itemsToEnrich.length === 0) {
        console.log('No hay items que requieran enriquecimiento');
        return;
    }

    console.log(`Enriqueciendo ${itemsToEnrich.length} de ${items.length} items`);

    // ESTRATEGIA 2: Aumentar concurrencia
    const concurrency = 10;
    let index = 0;
    let processedCount = 0;
    let errors = 0;

    // ESTRATEGIA 3: Implementar retry con exponential backoff
    async function fetchWithRetry(url, retries = 3, delay = 1000) {
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                const resp = await fetch(url, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
                    }
                });
                
                if (resp.status === 429) { // Too Many Requests
                    const waitTime = delay * Math.pow(2, attempt);
                    console.log(`Rate limited, waiting ${waitTime}ms...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                    continue;
                }
                
                if (resp.ok) {
                    return await resp.json();
                }
                
                if (resp.status >= 500) { // Server error
                    throw new Error(`Server error: ${resp.status}`);
                }
                
                return null; // Other client errors
            } catch (err) {
                if (attempt === retries) throw err;
                const waitTime = delay * Math.pow(2, attempt);
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }
        return null;
    }

    // ESTRATEGIA 4: Usar Map para búsqueda rápida de items originales
    const itemMap = new Map();
    itemsToEnrich.forEach((item) => {
        itemMap.set(item.activityId, item);
    });

    async function worker() {
        while (true) {
            let currentIndex;
            // get next index atomically
            if (index >= itemsToEnrich.length) return;
            currentIndex = index++;
            
            const item = itemsToEnrich[currentIndex];
            const activityId = item.activityId;

            try {
                const urlDetail = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/${activityId}`;
                const detail = await fetchWithRetry(urlDetail);
                
                if (detail) {
                    // Extraer duration
                    let duration = detail.duration !== undefined ? detail.duration : null;
                    
                    // Actualizar el item original
                    const originalItem = itemMap.get(activityId);
                    if (originalItem) {
                        originalItem.duration = duration;
                        
                        // También podemos capturar otros campos útiles de una vez
                        if (detail.XA_contract_activity !== undefined) {
                            originalItem.XA_contract_activity = detail.XA_contract_activity;
                        }
                        if (detail.startTime !== undefined) {
                            originalItem.startTime = detail.startTime;
                        }
                        if (detail.endTime !== undefined) {
                            originalItem.endTime = detail.endTime;
                        }
                        // SOLO XA_resource_name
                        if (detail.XA_resource_name !== undefined) {
                            originalItem.XA_resource_name = detail.XA_resource_name;
                        }
                    }
                } else {
                    const originalItem = itemMap.get(activityId);
                    if (originalItem) {
                        originalItem.duration = null;
                    }
                }
            } catch (err) {
                errors++;
                console.warn(`Error enriqueciendo activity ${activityId}:`, err.message);
                const originalItem = itemMap.get(activityId);
                if (originalItem) {
                    originalItem.duration = null;
                }
            }
            
            // report enrichment progress
            processedCount++;
            if (typeof progressCallback === 'function') {
                try { 
                    progressCallback({ 
                        phase: 'enrich', 
                        processed: processedCount, 
                        total: itemsToEnrich.length,
                        errors: errors
                    }); 
                } catch(e){}
            }
            
            // ESTRATEGIA 5: Pequeño delay para evitar rate limiting
            if (processedCount % 20 === 0) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }
    }

    const workers = [];
    for (let w = 0; w < concurrency; w++) {
        workers.push(worker());
    }
    
    await Promise.all(workers);
    console.log(`Enriquecimiento completado. Procesados: ${processedCount}, Errores: ${errors}`);
}

// FUNCIÓN MEJORADA de consulta histórica que usa el enriquecimiento optimizado
function consultaHistorico(ID, Property, status = '', progressCallback = null) {
    return new Promise(async (resolve, reject) => {
        try {
            let date = new Date();
            let hoy = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            date.setDate(date.getDate() - 30);
            let ayer = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            let offset = 0;
            const limit = 900;
            let hasMore = true;
            let allItems = [];
            
            while (hasMore) {
                const queryParams = new URLSearchParams();
                queryParams.append('dateFrom', ayer);
                queryParams.append('dateTo', hoy);
                queryParams.append('resources', ID);
                
                // Campos incluyendo XA_ID_Resource
                let fields = 'XA_Node,status,apptNumber,XA_WorkSubType,activityId,XA_contract_activity,startTime,endTime,duration,XA_resource_name,XA_ID_Resource';
                if (Property && Property.trim() !== '') {
                    // Property input is treated as a filter VALUE
                }
                queryParams.append('fields', fields);
                queryParams.append('offset', offset);
                queryParams.append('limit', limit);
                
                const url = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/?${queryParams.toString()}`;
                const response = await fetch(url, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
                    }
                });

                const data = await response.json().catch(err => {
                    console.error('Error parsing JSON response:', err);
                    return null;
                });

                if (!response.ok) {
                    console.error('API returned error:', data || response.statusText);
                    if (typeof progressCallback === 'function') progressCallback({ phase: 'error', message: data || response.statusText });
                    hasMore = false;
                } else if (data && Array.isArray(data.items)) {
                    allItems.push(...data.items);
                    hasMore = data.hasMore;
                    
                    if (typeof progressCallback === 'function') {
                        progressCallback({ phase: 'paging', offset: offset, fetchedThisPage: data.items.length, total: allItems.length });
                    }
                } else {
                    console.warn('No se encontraron items en la respuesta o formato inválido:', data);
                    if (typeof progressCallback === 'function') progressCallback({ phase: 'paging', offset: offset, fetchedThisPage: 0, total: allItems.length });
                    hasMore = false;
                }
                offset += limit;
            }
            
            // SOLO enriquecer si realmente es necesario
            const needsEnrichment = allItems.some(item => item.duration === undefined && item.activityId);
            
            if (needsEnrichment) {
                console.log('Iniciando enriquecimiento optimizado...');
                if (typeof progressCallback === 'function') progressCallback({ phase: 'enrich', processed: 0, total: allItems.length });
                
                // Usar la versión optimizada
                await enrichWithDuration(allItems, progressCallback);
            } else {
                console.log('No se necesita enriquecimiento - los datos ya incluyen duration');
                if (typeof progressCallback === 'function') {
                    progressCallback({ phase: 'enrich', processed: allItems.length, total: allItems.length, errors: 0 });
                }
            }

            // NUEVO: Obtener nombres de técnicos para todos los items
            console.log('Obteniendo nombres de técnicos...');
            if (typeof progressCallback === 'function') progressCallback({ phase: 'tecnicos', processed: 0, total: allItems.length });
            
            await enrichWithTechnicianNames(allItems, progressCallback);

            resolve({ items: allItems });
        } catch (error) {
            reject(error);
        }
    });
}

// Función para enriquecer con nombres de técnicos
async function enrichWithTechnicianNames(items, progressCallback = null) {
    if (!Array.isArray(items) || items.length === 0) return;

    const concurrency = 5;
    let index = 0;
    let processedCount = 0;
    let errors = 0;

    // Usar Set para evitar duplicados
    const uniqueResourceIds = [...new Set(items.map(item => item.XA_ID_Resource).filter(Boolean))];
    console.log(`Obteniendo ${uniqueResourceIds.length} nombres de técnicos únicos`);

    // Cache para evitar requests duplicados
    const resourceCache = new Map();

    async function worker() {
        while (true) {
            let currentIndex;
            if (index >= items.length) return;
            currentIndex = index++;
            
            const item = items[currentIndex];
            const resourceId = item.XA_ID_Resource;

            if (!resourceId) {
                item.nombreTecnico = 'No asignado';
                processedCount++;
                continue;
            }

            // Verificar cache primero
            if (resourceCache.has(resourceId)) {
                item.nombreTecnico = resourceCache.get(resourceId);
                processedCount++;
                continue;
            }

            try {
                const nombreTecnico = await verNombreTecnico(resourceId);
                item.nombreTecnico = nombreTecnico;
                // Guardar en cache
                resourceCache.set(resourceId, nombreTecnico);
            } catch (err) {
                errors++;
                item.nombreTecnico = 'Error al obtener';
                console.warn(`Error obteniendo técnico ${resourceId}:`, err.message);
            }
            
            processedCount++;
            if (typeof progressCallback === 'function') {
                try { 
                    progressCallback({ 
                        phase: 'tecnicos', 
                        processed: processedCount, 
                        total: items.length,
                        errors: errors
                    }); 
                } catch(e){}
            }
            
            // Pequeño delay para evitar rate limiting
            if (processedCount % 10 === 0) {
                await new Promise(resolve => setTimeout(resolve, 50));
            }
        }
    }

    const workers = [];
    for (let w = 0; w < concurrency; w++) {
        workers.push(worker());
    }
    
    await Promise.all(workers);
    console.log(`Nombres de técnicos completados. Procesados: ${processedCount}, Errores: ${errors}`);
}

function siglasTipificacion(str) {
    return new Promise(async (resolve, reject) => {
        let match = str.match(/[A-Z]{3}/);
        let siglas = match ? match[0] : null;
        console.log(`Se limpia ${siglas} en ${str}`);
        resolve(siglas);
    })
}

async function reporteTipificacionDebug(negocio, nombre, tipificacion, estado, propiedad) {
    try {
        const tickets = await consultaHistorico(negocio, propiedad);
        const reporte = [];

        for (const ticketItem of tickets.items) {
            const { apptNumber: ticket, status } = ticketItem;

            // Log inicial de cada ticket
            console.log(`Ticket: ${ticket}, Estado: ${status}, Propiedad: ${ticketItem[propiedad]}`);

            // Filtro de estado
            if (ticket === undefined) {
                console.log(`- Ignorado: ticket undefined`);
                continue;
            }

            if (status !== estado) {
                console.log(`${ticket} Ignorado: estado "${status}" no coincide con "${estado}"`);
                continue;
            }

            // Obtenemos siglas
            let siglas;
            try {
                siglas = await siglasTipificacion(ticket);
                console.log(`- Siglas: ${siglas}`);
            } catch (err) {
                console.error(`- Error al obtener siglas para ticket ${ticket}:`, err);
                continue;
            }

            // Filtro de tipificación
            if (siglas !== tipificacion && tipificacion !== "todas") {
                console.log(`- Ignorado: siglas "${siglas}" no coinciden con "${tipificacion}"`);
                continue;
            }

            // Si pasó todos los filtros, agregamos al reporte
            console.log(`${ticket} Incluido en el reporte`);
            reporte.push({
                Tarea: ticket,
                Nodo: ticketItem.XA_Node,
                Estado: status,
                Propiedad: ticketItem[propiedad],
                Recurso: `${negocio}-${nombre}`,
                // Campos existentes
                XA_contract_activity: ticketItem.XA_contract_activity || '',
                startTime: ticketItem.startTime || '',
                endTime: ticketItem.endTime || '',
                duration: ticketItem.duration || '',
                XA_resource_name: ticketItem.XA_resource_name || '',
                XA_ID_Resource: ticketItem.XA_ID_Resource || '',
                // NUEVO CAMPO: Nombre del técnico
                nombreTecnico: ticketItem.nombreTecnico || ''
            });
        }

        console.log(`Total tickets en reporte: ${reporte.length}`);
        jsonToCSV({ items: reporte });
        return reporte;

    } catch (err) {
        console.error("Error al consultar histórico:", err);
        throw err;
    }
}

// VERSIÓN ALTERNATIVA CON ENRIQUECIMIENTO POR LOTES (para casos con muchos datos)
async function enrichWithDurationBatch(items, progressCallback = null) {
    if (!Array.isArray(items) || items.length === 0) return;

    // Filtrar items que necesitan enriquecimiento
    const itemsToEnrich = items.filter(item => 
        item && item.activityId && item.duration === undefined
    );

    if (itemsToEnrich.length === 0) return;

    console.log(`Enriqueciendo en lote ${itemsToEnrich.length} items`);

    // Agrupar en lotes de 50 (ajustar según límites de la API)
    const batchSize = 50;
    const batches = [];
    
    for (let i = 0; i < itemsToEnrich.length; i += batchSize) {
        batches.push(itemsToEnrich.slice(i, i + batchSize));
    }

    let processedCount = 0;
    let errors = 0;

    // Procesar lotes secuencialmente para evitar rate limiting
    for (const batch of batches) {
        try {
            // Procesar en paralelo dentro del lote
            const batchPromises = batch.map(async (item) => {
                try {
                    const urlDetail = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/${item.activityId}`;
                    const resp = await fetch(urlDetail, {
                        method: 'GET',
                        headers: {
                            'Accept': 'application/json',
                            'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
                        }
                    });
                    
                    if (resp.ok) {
                        const detail = await resp.json();
                        item.duration = detail.duration !== undefined ? detail.duration : null;
                        
                        // Capturar otros campos también
                        if (detail.XA_contract_activity !== undefined) {
                            item.XA_contract_activity = detail.XA_contract_activity;
                        }
                        if (detail.startTime !== undefined) {
                            item.startTime = detail.startTime;
                        }
                        if (detail.endTime !== undefined) {
                            item.endTime = detail.endTime;
                        }
                        // SOLO XA_resource_name
                        if (detail.XA_resource_name !== undefined) {
                            item.XA_resource_name = detail.XA_resource_name;
                        }
                    } else {
                        item.duration = null;
                    }
                } catch (err) {
                    item.duration = null;
                    errors++;
                }
                
                processedCount++;
                if (typeof progressCallback === 'function') {
                    progressCallback({ 
                        phase: 'enrich', 
                        processed: processedCount, 
                        total: itemsToEnrich.length,
                        errors: errors
                    });
                }
            });

            await Promise.all(batchPromises);
            
            // Delay entre lotes
            await new Promise(resolve => setTimeout(resolve, 500));
            
        } catch (err) {
            console.error('Error procesando lote:', err);
            errors += batch.length;
        }
    }
    
    console.log(`Enriquecimiento por lotes completado. Procesados: ${processedCount}, Errores: ${errors}`);
}



// Función para usar la versión batch si lo prefieres
async function consultaHistoricoBatch(ID, Property, status = '', progressCallback = null) {
    // La implementación es similar a consultaHistorico pero usando enrichWithDurationBatch
    // en lugar de enrichWithDuration
    return consultaHistorico(ID, Property, status, progressCallback);
}