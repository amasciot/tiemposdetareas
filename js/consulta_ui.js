document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btn-ejecutar-historico');
    const resultDiv = document.getElementById('manual-result');
    const gridContainer = document.querySelector('.grid-container[name="grid-tablas"]');

    if (!btn) return;

    // Inspector button (detail lookup)
    const btnInspect = document.getElementById('btn-inspect-detalle');
    if (btnInspect) {
        btnInspect.addEventListener('click', async () => {
            const id = document.getElementById('consulta_id').value.trim();
            if (!id) {
                alert('Por favor ingresa un ID (recurso) antes de inspeccionar');
                return;
            }
            resultDiv.textContent = 'Obteniendo activityId (limit=1)...';
            gridContainer.innerHTML = '<div style="padding:20px;">Obteniendo activityId (limit=1)...</div>';
            try {
                // Build a minimal query: date window (last 30 days) and limit=1 requesting activityId
                const date = new Date();
                const hoy = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                date.setDate(date.getDate() - 30);
                const ayer = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

                const params = new URLSearchParams();
                params.append('dateFrom', ayer);
                params.append('dateTo', hoy);
                params.append('resources', id);
                params.append('limit', '1');
                params.append('fields', 'activityId,apptNumber');

                const url = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/?${params.toString()}`;
                const resp = await fetch(url, { method: 'GET', headers: { 'Accept':'application/json', 'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`) } });
                const data = await resp.json();
                if (!resp.ok) {
                    console.error('Error obteniendo activityId:', data || resp.statusText);
                    resultDiv.textContent = 'Error obteniendo activityId. Revisa la consola.';
                    return;
                }
                if (!data.items || data.items.length === 0) {
                    resultDiv.textContent = 'No se encontraron actividades (limit=1) para ese recurso';
                    gridContainer.innerHTML = '';
                    return;
                }
                const activityId = data.items[0].activityId || data.items[0].activityId;
                if (!activityId) {
                    // If activityId not present, show the returned keys instead
                    const keys = Object.keys(data.items[0]);
                    resultDiv.innerHTML = `<strong>No se devolvió activityId. Campos en la muestra:</strong> ${keys.join(', ')}`;
                    gridContainer.innerHTML = `<pre style="padding:10px;background:#fff;border-radius:6px">${JSON.stringify(data.items[0], null, 2)}</pre>`;
                    return;
                }

                // Fetch the detail for this activityId
                resultDiv.textContent = `Obteniendo detalle de activityId ${activityId}...`;
                const urlDetail = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/${activityId}`;
                const respDetail = await fetch(urlDetail, { method: 'GET', headers: { 'Accept':'application/json', 'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`) } });
                const detail = await respDetail.json();
                if (!respDetail.ok) {
                    console.error('Error obteniendo detalle de actividad:', detail || respDetail.statusText);
                    resultDiv.textContent = 'Error obteniendo detalle de actividad. Revisa la consola.';
                    return;
                }

                const detailKeys = Object.keys(detail);
                const timeKeys = detailKeys.filter(k => /time|dur|duration|work|start|end/i.test(k));
                let html = `<div style="margin-bottom:8px;"><strong>Campos detalle:</strong> ${detailKeys.join(', ')}</div>`;
                if (timeKeys.length) {
                    html += `<div style="margin-bottom:8px;color:#00695c;"><strong>Campos relacionados con tiempo encontrados:</strong> ${timeKeys.join(', ')}</div>`;
                } else {
                    html += `<div style="margin-bottom:8px;color:#999;"><em>No se encontraron campos obvios de tiempo/duración en el detalle.</em></div>`;
                }
                html += `<pre style="padding:10px;background:#fff;border-radius:6px;max-height:400px;overflow:auto">${JSON.stringify(detail, null, 2)}</pre>`;
                resultDiv.innerHTML = html;
                gridContainer.innerHTML = '';
            } catch (err) {
                console.error('Error en inspector de detalle:', err);
                resultDiv.textContent = 'Error en inspector. Revisa la consola.';
                gridContainer.innerHTML = '';
            }
        });
    }

    btn.addEventListener('click', async () => {
        const id = document.getElementById('consulta_id').value.trim();
        const prop = document.getElementById('consulta_prop').value.trim();
        const status = document.getElementById('consulta_status').value;

        if (!id) {
            alert('Por favor ingresa un ID (recurso)');
            return;
        }

        resultDiv.textContent = 'Consultando histórico...';
        gridContainer.innerHTML = '<div style="padding:20px;">Consultando histórico...</div>';

        try {
            // Progreso: callback para mostrar paginado y enriquecimiento
            function progressCallback(info) {
                if (!info || !info.phase) return;
                if (info.phase === 'paging') {
                    resultDiv.innerHTML = `Consultando histórico... (offset ${info.offset} — obtenidos en esta página: ${info.fetchedThisPage} — total: ${info.total})`;
                    gridContainer.innerHTML = `<div style="padding:10px;">Consultando histórico... Total obtenido: ${info.total}</div>`;
                } else if (info.phase === 'enrich') {
                    resultDiv.innerHTML = `Enriqueciendo detalles: ${info.processed || 0} / ${info.total || 0}`;
                    gridContainer.innerHTML = `<div style="padding:10px;">Enriqueciendo detalles: ${info.processed || 0} / ${info.total || 0}</div>`;
                } else if (info.phase === 'error') {
                    resultDiv.innerHTML = `Error en consulta: ${info.message}`;
                } else if (info.phase === 'enrich_error') {
                    resultDiv.innerHTML = `Error al enriquecer: ${info.message}`;
                }
            }

            // Primero obtenemos todos los items
            const res = await consultaHistorico(id, prop, status, progressCallback);
            
            // Filtramos los resultados
            const filteredItems = [];
            
            if (res && Array.isArray(res.items)) {
                for (const item of res.items) {
                    // Filtro de estado
                    if (status && item.status !== status) {
                        console.log(`Ignorado: estado "${item.status}" no coincide con "${status}"`);
                        continue;
                    }
                    
                    // Filtro de propiedad (XA_WorkSubType)
                    if (prop && prop.trim() !== '') {
                        // Siempre buscamos en XA_WorkSubType
                        const workSubType = item.XA_WorkSubType;
                        console.log(`Analizando item: Estado=${item.status}, XA_WorkSubType=${workSubType}, Buscando=${prop}`);
                        
                        if (workSubType === undefined || workSubType === null) {
                            console.log(`- Ignorado: XA_WorkSubType no existe o es null`);
                            continue;
                        }
                        
                        // Comparar el valor de XA_WorkSubType con el valor buscado
                        if (workSubType !== prop) {
                            console.log(`- Ignorado: XA_WorkSubType "${workSubType}" no coincide con "${prop}"`);
                            continue;
                        }
                        
                        console.log(`- Coincidencia encontrada: XA_WorkSubType=${workSubType}`);
                    }
                    
                    // Si pasó todos los filtros, agregamos al resultado
                    console.log('- Item incluido en resultados');
                    filteredItems.push(item);
                }
                
                const items = filteredItems;
                const property = document.getElementById('consulta_prop').value.trim();
                
                resultDiv.innerHTML = `
                    <strong>Total de actividades:</strong> ${items.length}<br>
                    ${property ? `<small>Filtrando por propiedad: ${property}</small>` : ''}
                `;

                // Mostrar botón de exportar si hay resultados
                const btnExportar = document.getElementById('btn-exportar-csv');
                btnExportar.style.display = items.length > 0 ? 'block' : 'none';
                
                // Configurar evento de exportación
                btnExportar.onclick = () => jsonToCSV({ items });

                // Inspect first result to surface available fields (helpful to find time/duration keys)
                const sample = items[0] || null;
                let infoHtml = '';
                if (sample) {
                    const keys = Object.keys(sample);
                    // detect time-like keys
                    const timeKeys = keys.filter(k => /time|dur|duration|start|end/i.test(k));
                    infoHtml += `<div style="margin-bottom:8px;"><strong>Campos detectados:</strong> ${keys.join(', ')}</div>`;
                    if (timeKeys.length) {
                        infoHtml += `<div style="margin-bottom:8px;color:#00695c;"><strong>Campos relacionados con tiempo encontrados:</strong> ${timeKeys.join(', ')}</div>`;
                    } else {
                        infoHtml += `<div style="margin-bottom:8px;color:#999;"><em>No se encontraron campos obvios de tiempo/duración en la muestra.</em></div>`;
                    }
                }

                // Render simple preview in grid container with highlighted property
                const preview = items.slice(0, 10).map(i => {
                    const highlightedJson = property ?
                        JSON.stringify({ [property]: i[property], ...i }, null, 2) :
                        JSON.stringify(i, null, 2);
                    return `<pre style="background:#f5f5f5;padding:8px;border-radius:4px;overflow:auto">${highlightedJson}</pre>`;
                }).join('');

                gridContainer.innerHTML = `<div style="padding:10px;background:#fff;border-radius:6px;">${infoHtml}${preview}</div>`;
            } else {
                resultDiv.textContent = 'No se recibieron actividades para esos parámetros.';
                gridContainer.innerHTML = '';
            }
        } catch (err) {
            console.error('Error al ejecutar consultaHistorico:', err);
            resultDiv.textContent = 'Error al ejecutar la consulta. Revisa la consola para más detalles.';
            gridContainer.innerHTML = '';
        }
    });
});