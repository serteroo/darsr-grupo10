"use strict";

function pdfEscape(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function pdfValue(value) {
    if (value === null || value === undefined || value === "")
        return "Pendiente / No registrado";

    if (value === true) return "Si";
    if (value === false) return "No";

    if (Array.isArray(value))
        return value.length
            ? value.map(pdfValue).join("; ")
            : "Sin registros";

    if (typeof value === "object")
        return JSON.stringify(value);

    return String(value);
}

function pdfText(value) {
    return pdfEscape(pdfValue(value));
}

function pdfList(items) {
    if (!Array.isArray(items) || !items.length)
        return "<p>Sin registros.</p>";

    return `<ul>${items.map(item =>
        `<li>${pdfText(item)}</li>`
    ).join("")}</ul>`;
}

function pdfTable(headers, rows) {
    if (!rows.length)
        return "<p>Sin registros disponibles.</p>";

    return `
        <table>
            <thead>
                <tr>${headers.map(h =>
                    `<th>${pdfEscape(h)}</th>`
                ).join("")}</tr>
            </thead>

            <tbody>
                ${rows.map(row => `
                    <tr>${row.map(cell =>
                        `<td>${pdfText(cell)}</td>`
                    ).join("")}</tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

function pdfSection(number, title, content) {
    return `
        <section class="report-section">
            <h2>${number}. ${pdfEscape(title)}</h2>
            ${content}
        </section>
    `;
}

function generateTechnicalReport() {
    const d = getProject();
    const p = d.proyecto;

    const remediados = d.hallazgos.filter(h =>
        h.estado === "Remediado localmente"
    ).length;

    const aplicables = d.soa.filter(c =>
        c.aplicable === true
    ).length;

    const verificados = d.soa.filter(c =>
        c.aplicable === true &&
        c.estado === "Verificado"
    ).length;

    const fecha = new Date().toLocaleString("es-CL", {
        timeZone: "America/Santiago"
    });

    const report = window.open("", "_blank");

    if (!report) {
        alert("Permita abrir ventanas emergentes.");
        return;
    }

    const sections = [];

    sections.push(pdfSection(1, "Resumen ejecutivo", `
        <p>
            El presente documento consolida el estado actual
            del proyecto de migracion segura a AWS de Empresa
            INKA y su sistema de gestion de seguridad.
        </p>

        <div class="metrics">
            <div><strong>${d.activos.length}</strong>Activos</div>
            <div><strong>${d.hallazgos.length}</strong>Hallazgos</div>
            <div><strong>${remediados}</strong>Remediados localmente</div>
            <div><strong>${d.soa.length}</strong>Controles ISO</div>
        </div>

        <p>Controles aplicables: ${aplicables}.</p>
        <p>Controles verificados: ${verificados}.</p>

        <div class="notice">
            Las pruebas locales no acreditan automaticamente
            la implementacion definitiva en AWS ni la
            certificacion ISO/IEC 27001.
        </div>
    `));

    sections.push(pdfSection(2, "Alcance del SGSI", `
        <p>${pdfText(d.alcance.descripcion)}</p>

        <h3>Objetivos</h3>
        ${pdfList(d.alcance.objetivos)}

        <h3>Exclusiones</h3>
        ${pdfList(d.alcance.exclusiones)}

        <h3>Lineamientos</h3>
        ${pdfList(d.alcance.lineamientos)}
    `));

    sections.push(pdfSection(3, "Inventario de activos",
        pdfTable(
            ["ID", "Activo", "Tipo", "Zona", "IP",
             "Servicio", "Clasificacion", "Responsable",
             "Entorno", "Estado"],

            d.activos.map(a => [
                a.id, a.nombre, a.tipo, a.zona, a.ip,
                a.servicio, a.clasificacion,
                a.responsable, a.entorno, a.estado
            ])
        )
    ));

    sections.push(pdfSection(4, "Auditoria tecnica",
        d.hallazgos.map(h => `
            <article>
                <h3>${pdfText(h.id)} - ${pdfText(h.titulo)}</h3>

                ${pdfTable(["Campo", "Detalle"], [
                    ["Activo", h.activo],
                    ["Vector", h.vector],
                    ["Severidad", h.severidad],
                    ["Descripcion", h.descripcion],
                    ["Remediacion", h.remediacion],
                    ["Controles ISO", h.controles],
                    ["Estado", h.estado],
                    ["Evidencia inicial", h.evidencia],
                    ["Prueba de remediacion", h.prueba]
                ])}
            </article>
        `).join("")
    ));

    sections.push(pdfSection(5,
        "Modelo de responsabilidad compartida",

        pdfTable(
            ["Control", "Responsabilidad AWS",
             "Responsabilidad INKA", "Responsable"],

            d.responsabilidades.map(r => [
                r.control, r.aws, r.inka, r.responsable
            ])
        )
    ));

    sections.push(pdfSection(6,
        "Declaracion de Aplicabilidad (SoA)", `
        <p>ISO/IEC 27001:2022 - Anexo A.</p>

        <p>Total de controles: ${d.soa.length}.
        Aplicables: ${aplicables}.
        Verificados: ${verificados}.</p>

        <div class="notice">
            La aplicabilidad de un control no implica
            que su implementacion haya sido verificada.
        </div>

        ${["Organizacionales", "Personas", "Fisicos",
            "Tecnologicos"].map(category => `

            <h3>${pdfEscape(category)}</h3>

            ${pdfTable(
                ["ID", "Control", "Aplica",
                 "Justificacion", "Responsable",
                 "Estado", "Evidencia y observaciones"],

                d.soa.filter(c =>
                    c.categoria === category
                ).map(c => [
                    c.id, c.nombre, c.aplicable,
                    c.justificacion, c.responsable,
                    c.estado,
                    [
                        c.evidencia,
                        c.observaciones
                    ].filter(Boolean).join("\n")
                ])
            )}
        `).join("")}
    `));

    sections.push(pdfSection(7, "Plan de migracion AWS",
        pdfTable(
            ["ID", "Etapa", "Responsable", "Estado"],
            d.migracion.map(m => [
                m.id, m.nombre, m.responsable, m.estado
            ])
        )
    ));

    sections.push(pdfSection(8, "Compliance Check", `
        <p>
            Evaluacion de configuraciones y evidencias
            tecnicas correspondientes al entorno AWS.
        </p>

        ${pdfTable(
            ["ID", "Regla", "Esperado", "Observado",
             "Estado", "Controles", "Evidencia",
             "Fecha y origen"],

            d.compliance.map(c => [
                c.id, c.nombre, c.esperado,
                c.observado, c.estado, c.controles,
                c.evidencia,
                [c.fecha, c.origen].filter(Boolean).join(" | ")
            ])
        )}
    `));

    sections.push(pdfSection(9, "Politicas de seguridad",
        d.politicas.map(policy => `
            <article class="policy">
                <h3>${pdfText(policy.id)} -
                    ${pdfText(policy.titulo)}</h3>

                ${pdfTable(["Campo", "Detalle"], [
                    ["Entorno", policy.entorno],
                    ["Version", policy.version],
                    ["Responsable", policy.responsable],
                    ["Estado", policy.estado],
                    ["Fecha", policy.fecha],
                    ["Objetivo", policy.objetivo],
                    ["Alcance", policy.alcance]
                ])}

                <h4>Lineamientos</h4>
                ${pdfList(policy.lineamientos)}

                <h4>Controles ISO relacionados</h4>
                ${pdfList(policy.controles)}

                <h4>Hallazgos relacionados</h4>
                ${pdfList(policy.hallazgos)}

                <h4>NIST CSF</h4>
                ${pdfList(policy.nist)}

                <h4>Marco normativo</h4>
                ${pdfList(policy.normativa)}

                <h4>Verificacion</h4>
                <p>${pdfText(policy.verificacion)}</p>

                <h4>Aprobacion</h4>
                <p>${pdfText(policy.aprobacion)}</p>
            </article>
        `).join("")
    ));

    sections.push(pdfSection(10,
        "Excepciones y restricciones academicas",

        d.excepciones.map(e => `
            <h3>${pdfText(e.id)}</h3>

            ${pdfTable(["Campo", "Detalle"], [
                ["Control", e.control],
                ["Requisito", e.requisito],
                ["Motivo", e.motivo],
                ["Autorizacion", e.autorizacion],
                ["Alternativa", e.alternativa],
                ["Estado tecnico", e.estadoTecnico],
                ["Estado academico", e.estadoAcademico]
            ])}
        `).join("")
    ));

    sections.push(pdfSection(11, "Evidencias AWS",
        d.evidenciasAws.length
            ? pdfTable(
                ["Registro", "Evidencia"],
                d.evidenciasAws.map((e, i) => [
                    i + 1, e
                ])
            )
            : `<div class="notice">
                No existen evidencias AWS incorporadas
                al proyecto al momento de generar este informe.
               </div>`
    ));

    sections.push(pdfSection(12, "Conclusiones", `
        <p>
            El proyecto registra ${d.activos.length} activos,
            ${d.hallazgos.length} hallazgos de seguridad y
            ${remediados} remediaciones locales.
        </p>

        <p>
            La declaracion de aplicabilidad contempla
            ${d.soa.length} controles, de los cuales
            ${verificados} se encuentran registrados
            como verificados.
        </p>

        <p>
            La evaluacion definitiva requiere contrastar
            las configuraciones implementadas con las
            politicas, los resultados de Compliance Check
            y las evidencias tecnicas correspondientes.
        </p>

        <h3>Referencias del proyecto</h3>

        <p>Repositorio: ${pdfText(p.repositorio)}</p>
        <p>Publicacion: ${pdfText(p.publicacion)}</p>

        <p>Fecha de generacion: ${pdfEscape(fecha)}</p>
    `));

    report.document.open();

    report.document.write(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>INKA - Informe tecnico Grupo 10</title>

            <style>
                @page {
                    size: A4;
                    margin: 17mm 14mm;
                }

                * { box-sizing: border-box; }

                body {
                    font-family: Arial, sans-serif;
                    color: #172334;
                    font-size: 10pt;
                    line-height: 1.5;
                    margin: 0;
                    background: white;
                }

                .cover {
                    min-height: 250mm;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    border-left: 8px solid #2563eb;
                    padding: 20mm 12mm;
                    break-after: page;
                }

                .brand {
                    color: #2563eb;
                    font-size: 38pt;
                    font-weight: bold;
                    letter-spacing: 3px;
                }

                h1 {
                    font-size: 25pt;
                    color: #10263a;
                    line-height: 1.2;
                }

                h2 {
                    color: #10263a;
                    font-size: 17pt;
                    border-bottom: 2px solid #2563eb;
                    padding-bottom: 8px;
                    margin-top: 0;
                }

                h3 {
                    color: #174da3;
                    font-size: 12pt;
                }

                h4 { color: #10263a; }

                h2, h3, h4 {
                    break-after: avoid;
                }

                .report-section {
                    break-before: page;
                }

                .metrics {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 8px;
                    margin: 20px 0;
                }

                .metrics div {
                    border: 1px solid #ccd5e1;
                    border-top: 3px solid #2563eb;
                    padding: 10px;
                    font-size: 9pt;
                }

                .metrics strong {
                    display: block;
                    font-size: 23pt;
                    color: #10263a;
                }

                .notice {
                    background: #fffbeb;
                    border-left: 4px solid #b7791f;
                    padding: 12px;
                    margin: 14px 0;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 12px 0 20px;
                    font-size: 8pt;
                    table-layout: fixed;
                }

                th {
                    background: #10263a;
                    color: white;
                    text-align: left;
                }

                th, td {
                    border: 1px solid #d9e0e7;
                    padding: 6px;
                    vertical-align: top;
                    overflow-wrap: anywhere;
                    white-space: pre-wrap;
                }

                tbody tr:nth-child(even) {
                    background: #f4f7fa;
                }

                thead {
                    display: table-header-group;
                }

                tr { break-inside: avoid; }

                article { margin-bottom: 20px; }

                .policy + .policy {
                    break-before: page;
                }

                .toc li { margin: 9px 0; }

                .toolbar {
                    padding: 16px;
                    background: #10263a;
                    color: white;
                }

                button {
                    padding: 12px 20px;
                    background: #2563eb;
                    color: white;
                    border: 0;
                    border-radius: 5px;
                    cursor: pointer;
                }

                @media screen {
                    main {
                        max-width: 210mm;
                        margin: 25px auto;
                        padding: 15mm;
                    }
                }

                @media print {
                    .toolbar { display: none; }
                    body {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
                table { table-layout: auto; font-size: 8.5pt; }
                th, td { padding: 5px; word-break: normal; }
                table:has(th:nth-child(10)) { font-size: 8pt; }
                table:has(th:nth-child(7)):not(:has(th:nth-child(8))) th:nth-child(4) { width: 28%; }
                table:has(th:nth-child(7)):not(:has(th:nth-child(8))) th:nth-child(7) { width: 25%; }
                table:has(th:nth-child(2)):not(:has(th:nth-child(3))) th:first-child { width: 25%; }
                article:not(.policy) { break-inside: avoid; }
                .report-section { break-before: auto; margin-top: 25px; }
                .toc { break-after: page; }
                @media print {
                    h2 { break-after: avoid; }
                    .report-section { margin-top: 20px; }
                }
            </style>
        </head>

        <body>
            <div class="toolbar">
                <button onclick="window.print()">
                    Imprimir / Guardar como PDF
                </button>
            </div>

            <main>
                <div class="cover">
                    <div class="brand">INKA</div>

                    <p>GOVERNANCE &amp; SECURITY</p>

                    <h1>Informe tecnico de migracion
                    segura a AWS</h1>

                    <p>Empresa INKA - Grupo ${pdfText(p.grupo)}</p>

                    <hr>

                    <p><b>Institucion:</b>
                        ${pdfText(p.institucion)}</p>

                    <p><b>Asignatura:</b>
                        ${pdfText(p.asignatura)}</p>

                    <p><b>Docente:</b>
                        ${pdfText(p.docente)}</p>

                    <p><b>Integrantes:</b>
                        ${pdfText(p.integrantes)}</p>

                    <p><b>Plataforma:</b>
                        ${pdfText(p.plataforma)}</p>

                    <p><b>Fecha de entrega:</b>
                        ${pdfText(p.entrega)}</p>

                    <p><b>Generado:</b>
                        ${pdfEscape(fecha)}</p>

                    <p>Documento academico - Estado
                    actual del proyecto</p>
                </div>

                <h2>Indice de contenidos</h2>

                <ol class="toc">
                    ${[
                        "Resumen ejecutivo",
                        "Alcance del SGSI",
                        "Inventario de activos",
                        "Auditoria tecnica",
                        "Responsabilidad compartida",
                        "Declaracion de Aplicabilidad",
                        "Plan de migracion AWS",
                        "Compliance Check",
                        "Politicas de seguridad",
                        "Excepciones academicas",
                        "Evidencias AWS",
                        "Conclusiones"
                    ].map(t =>
                        `<li>${pdfEscape(t)}</li>`
                    ).join("")}
                </ol>

                ${sections.join("")}
            </main>
        </body>
        </html>
    `);

    report.document.close();
    report.opener = null;
}
