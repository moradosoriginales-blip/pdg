// script.js - Código JavaScript externo para el plan de gobierno

document.addEventListener("DOMContentLoaded", async function() {
    // Sidebar toggle
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
            sidebarOverlay.classList.toggle('active');
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            sidebar.classList.remove('active');
            sidebarOverlay.classList.remove('active');
        });
    }

    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth < 992) {
                sidebar.classList.remove('active');
                sidebarOverlay.classList.remove('active');
            }
        });
    });

    // Smooth scroll para todos los enlaces con #
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Función reutilizable para cargar secciones dinámicas desde JSON
    async function loadSection(url, titleId, descId, tbodyId, modalsId, type = 'general') {
        try {
            console.log(`Cargando ${url}...`);
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} - ${response.statusText}`);
            }
            const data = await response.json();
            console.log(`Cargado ${url} OK`);

            // Título y descripción/intro
            document.getElementById(titleId).textContent = data.title || 'Cargando...';
            document.getElementById(descId).textContent = data.description || data.intro || '';

            const tbody = document.getElementById(tbodyId);
            tbody.innerHTML = '';

            const modalsContainer = document.getElementById(modalsId);
            modalsContainer.innerHTML = '';

            let entries = [];

            if (type === 'diagnostico') {
                entries = data.rows || data.problemas || [];
                entries.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row.numero || row.id}</td>
                        <td>${row.problema}</td>
                        <td>${row.descripcionBreve}</td>
                        <td>${row.datosClave}</td>
                        <td><button class="btn btn-sm btn-primary btn-detail" data-bs-toggle="modal" data-bs-target="#modal-diagn-${row.id}">Detalle</button></td>
                    `;
                    tbody.appendChild(tr);

                    const modalHTML = `
                        <div class="modal fade" id="modal-diagn-${row.id}" tabindex="-1" aria-labelledby="modalDiagn${row.id}Label" aria-hidden="true">
                            <div class="modal-dialog modal-lg modal-dialog-scrollable">
                                <div class="modal-content">
                                    <div class="modal-header">
                                        <h5 class="modal-title" id="modalDiagn${row.id}Label">${row.detalleTitulo}</h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                    </div>
                                    <div class="modal-body">
                                        <p>${row.detalleContenido}</p>
                                    </div>
                                    <div class="modal-footer">
                                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    modalsContainer.insertAdjacentHTML('beforeend', modalHTML);
                });
            } else if (type === 'eje1') {
                data.garantias?.forEach(gar => {
                    gar.lineas?.forEach(line => {
                        entries.push({ ...line, garantia: gar.garantia });
                    });
                });
                entries.forEach(entry => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${entry.garantia}</td>
                        <td>${entry.linea}</td>
                        <td>${entry.propuestas}</td>
                        <td>${entry.metas}</td>
                        <td><button class="btn btn-sm btn-primary btn-detail" data-bs-toggle="modal" data-bs-target="#modal-eje1-${entry.id}">Detalle</button></td>
                    `;
                    tbody.appendChild(tr);

                    const detalle = data.detalle?.find(d => d.id === entry.id);
                    if (detalle) {
                        modalsContainer.insertAdjacentHTML('beforeend', `
                            <div class="modal fade" id="modal-eje1-${entry.id}" tabindex="-1" aria-labelledby="modalEje1${entry.id}Label">
                                <div class="modal-dialog modal-lg modal-dialog-scrollable">
                                    <div class="modal-content">
                                        <div class="modal-header">
                                            <h5 class="modal-title" id="modalEje1${entry.id}Label">${detalle.titulo}</h5>
                                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                        </div>
                                        <div class="modal-body">
                                            <p>${detalle.contenido}</p>
                                        </div>
                                        <div class="modal-footer">
                                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `);
                    }
                });
            } else {
                // Eje 2 y Eje 3
                data.estrategias?.forEach(est => {
                    const subKey = est.ejes ? 'ejes' : 'lineas';
                    est[subKey]?.forEach(sub => {
                        entries.push({ ...sub, estrategia: est.estrategia });
                    });
                });
                entries.forEach(entry => {
                    const tr = document.createElement('tr');
                    if (type === 'eje2') {
                        tr.innerHTML = `
                            <td>${entry.estrategia}</td>
                            <td>${entry.eje}</td>
                            <td>${entry.propuestas}</td>
                            <td>${entry.metas}</td>
                            <td><button class="btn btn-sm btn-primary btn-detail" data-bs-toggle="modal" data-bs-target="#modal-eje2-${entry.id}">Detalle</button></td>
                        `;
                    } else { // eje3
                        tr.innerHTML = `
                            <td>${entry.estrategia}</td>
                            <td>${entry.linea}</td>
                            <td>${entry.propuestas}</td>
                            <td>${entry.metas}</td>
                            <td><button class="btn btn-sm btn-primary btn-detail" data-bs-toggle="modal" data-bs-target="#modal-eje3-${entry.id}">Detalle</button></td>
                        `;
                    }
                    tbody.appendChild(tr);

                    const detalle = data.detalle?.find(d => d.id === entry.id);
                    if (detalle) {
                        const modalId = `modal-${tbodyId.split('-')[0]}-${entry.id}`;
                        modalsContainer.insertAdjacentHTML('beforeend', `
                            <div class="modal fade" id="${modalId}" tabindex="-1" aria-labelledby="modalLabel${entry.id}">
                                <div class="modal-dialog modal-lg modal-dialog-scrollable">
                                    <div class="modal-content">
                                        <div class="modal-header">
                                            <h5 class="modal-title" id="modalLabel${entry.id}">${detalle.titulo}</h5>
                                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                        </div>
                                        <div class="modal-body">
                                            <p>${detalle.contenido}</p>
                                        </div>
                                        <div class="modal-footer">
                                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `);
                    }
                });
            }

            console.log(`Sección ${url} cargada correctamente. Filas: ${entries.length}`);
        } catch (err) {
            console.error(`Error al cargar ${url}:`, err);
            document.getElementById(tbodyId).innerHTML = `<tr><td colspan="5" class="text-danger text-center">Error al cargar: ${err.message}</td></tr>`;
        }
    }

    // Cargar todas las secciones dinámicas
    await loadSection('diagnostico.json', 'diagnostico-title', 'diagnostico-intro', 'diagnostico-table-body', 'diagnostico-modals', 'diagnostico');
    await loadSection('eje1.json', 'eje1-title', 'eje1-description', 'eje1-table-body', 'eje1-modals', 'eje1');
    await loadSection('eje2.json', 'eje2-title', 'eje2-description', 'eje2-table-body', 'eje2-modals', 'eje2');
    await loadSection('eje3.json', 'eje3-title', 'eje3-description', 'eje3-table-body', 'eje3-modals', 'eje3');
});