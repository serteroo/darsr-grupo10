"use strict";

function renderProjectIO() {
    const data = getProject();

    const records = [
        ["Activos", data.activos.length],
        ["Hallazgos", data.hallazgos.length],
        ["Controles ISO", data.soa.length],
        ["Responsabilidades", data.responsabilidades.length],
        ["Etapas de migracion", data.migracion.length],
        ["Reglas Compliance", data.compliance.length],
        ["Politicas", data.politicas.length],
        ["Excepciones", data.excepciones.length]
    ];

    return `
        <div class="card">
            <h2>Gestion de datos del proyecto</h2>

            <p>Importacion, exportacion y respaldo del
            sistema de gobernanza de Empresa INKA.</p>

            ${tableHtml(
                ["Componente", "Registros"],
                records.map(([name, count]) => `
                    <tr>
                        <td>${esc(name)}</td>
                        <td>${esc(count)}</td>
                    </tr>
                `)
            )}

            <div class="notice">
                Los cambios se almacenan en el navegador.
                Exporte el proyecto para conservar una copia
                independiente y compartirla con el equipo.
            </div>

            <button class="btn" onclick="exportProject()">
                Exportar proyecto JSON
            </button>

            <button class="btn-secondary"
                onclick="downloadProjectBackup()">
                Descargar respaldo
            </button>
        </div>

        <div class="card">
            <h2>Importar proyecto completo</h2>

            <p>Seleccione un archivo JSON valido del grupo 10.</p>

            <input id="project-import-file"
                type="file" accept=".json,application/json">

            <br><br>

            <button class="btn"
                onclick="importFullProject()">
                Importar proyecto
            </button>

            <button class="btn-secondary"
                onclick="restorePublishedProject()">
                Restaurar version publicada
            </button>
        </div>
    `;
}

function downloadProjectBackup() {
    const blob = new Blob(
        [JSON.stringify(getProject(), null, 2)],
        {type: "application/json"}
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "inka-g10-backup-" +
        new Date().toISOString().replace(/[:.]/g, "-") +
        ".json";

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function validateFullProject(data) {
    if (!data || typeof data !== "object" ||
        data.version !== 1 ||
        data.proyecto?.grupo !== 10) {

        throw new Error("Version o grupo incompatible.");
    }

    const arrays = [
        "activos", "hallazgos", "soa",
        "responsabilidades", "migracion",
        "compliance", "politicas",
        "excepciones", "evidenciasAws"
    ];

    for (const key of arrays) {
        if (!Array.isArray(data[key]) ||
            data[key].some(item =>
                !item ||
                typeof item !== "object" ||
                Array.isArray(item))) {

            throw new Error("Componente invalido: " + key);
        }
    }

    if (!data.alcance ||
        typeof data.alcance.descripcion !== "string") {

        throw new Error("Alcance SGSI invalido.");
    }

    for (const key of [
        "objetivos", "exclusiones", "lineamientos"
    ]) {
        if (!Array.isArray(data.alcance[key]) ||
            data.alcance[key].some(v =>
                typeof v !== "string")) {

            throw new Error("Alcance invalido: " + key);
        }
    }

    for (const key of [
        "activos", "hallazgos", "soa", "migracion",
        "compliance", "politicas", "excepciones"
    ]) {
        const ids = data[key].map(item => item.id);

        if (ids.some(id =>
            typeof id !== "string" &&
            typeof id !== "number") ||
            new Set(ids).size !== ids.length) {

            throw new Error("Identificadores invalidos: " + key);
        }
    }

    const expectedISO = Object.entries(isoCatalog)
        .flatMap(([section, group]) =>
            group.names.map((_, index) =>
                `A.${section}.${index + 1}`
            )
        );

    const isoIds = new Set(data.soa.map(c => c.id));
    const assetIds = new Set(data.activos.map(a => a.id));
    const findingIds = new Set(data.hallazgos.map(h => h.id));

    if (data.soa.length !== 93 ||
        expectedISO.some(id => !isoIds.has(id))) {

        throw new Error("Catalogo ISO incompleto.");
    }

    for (const c of data.soa) {
        if (![true, false, null].includes(c.aplicable) ||
            typeof c.justificacion !== "string" ||
            typeof c.nombre !== "string") {

            throw new Error("Control ISO invalido: " + c.id);
        }
    }

    for (const h of data.hallazgos) {
        if (!assetIds.has(h.activo) ||
            !Array.isArray(h.controles) ||
            h.controles.some(id => !isoIds.has(id))) {

            throw new Error("Hallazgo invalido: " + h.id);
        }
    }

    for (const p of data.politicas) {
        for (const key of [
            "lineamientos", "controles",
            "hallazgos", "nist", "normativa"
        ]) {
            if (!Array.isArray(p[key]) ||
                p[key].some(v => typeof v !== "string")) {

                throw new Error("Politica invalida: " + p.id);
            }
        }

        if (p.controles.some(id => !isoIds.has(id)) ||
            p.hallazgos.some(id => !findingIds.has(id))) {

            throw new Error("Referencias invalidas: " + p.id);
        }
    }

    if (data.compliance.length !== complianceRules.length) {
        throw new Error("Catalogo Compliance incompleto.");
    }

    for (const c of data.compliance) {
        const rule = complianceRules.find(r => r.id === c.id);

        if (!rule ||
            (c.observado !== null &&
             typeof c.observado !== typeof rule.esperado)) {

            throw new Error("Regla invalida: " + c.id);
        }

        c.nombre = rule.nombre;
        c.esperado = rule.esperado;
        c.controles = [...rule.controles];
    }

    return true;
}

async function importFullProject() {
    const file = document.getElementById(
        "project-import-file"
    ).files[0];

    if (!file) {
        notify("Seleccione un archivo JSON.");
        return;
    }

    try {
        if (file.size > 2097152) {
            throw new Error("Archivo demasiado grande.");
        }

        const imported = JSON.parse(await file.text());

        validateFullProject(imported);

        if (!confirm(
            "Reemplazar los datos locales con el proyecto importado?"
        )) return;

        localStorage.setItem(
            STORAGE_KEY + "-backup",
            JSON.stringify(getProject())
        );

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(imported)
        );

        location.reload();

    } catch (error) {
        notify("Importacion rechazada: " + error.message);
    }
}

async function restorePublishedProject() {
    if (!confirm(
        "Restaurar la version publicada del proyecto?"
    )) return;

    try {
        const response = await fetch(
            "data/proyecto-grupo10.json",
            {cache: "no-store"}
        );

        if (!response.ok) {
            throw new Error("No se pudo recuperar el proyecto.");
        }

        const published = await response.json();

        validateFullProject(published);

        localStorage.setItem(
            STORAGE_KEY + "-backup",
            JSON.stringify(getProject())
        );

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(published)
        );

        location.reload();

    } catch (error) {
        notify("Restauracion rechazada: " + error.message);
    }
}

function renderDocument() {
    return renderProjectIO() + `
        <div class="card">
            <h2>Generacion de documento tecnico</h2>
            <p>Informe consolidado de gobernanza,
            seguridad y migracion AWS.</p>

            <span class="badge warning">
                Generador PDF disponible
            </span>
            <br><br>
            <button class="btn" onclick="generateTechnicalReport()">Generar documento tecnico PDF</button>
            <span hidden>
            </span>
        </div>
    `;
}
