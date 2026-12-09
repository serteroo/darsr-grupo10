"use strict";

function renderScope() {
    const data = getProject().alcance;

    return `
        <div class="card">
            <h2>Alcance del Sistema de Gestion de Seguridad</h2>
            <p>Empresa INKA - Grupo 10</p>

            <label>Descripcion del alcance</label>
            <textarea id="scope-description" rows="5">${esc(data.descripcion)}</textarea>

            <label>Objetivos de seguridad</label>
            <small>Escriba un objetivo por linea.</small>
            <textarea id="scope-objectives" rows="8">${esc(data.objetivos.join("\n"))}</textarea>

            <label>Exclusiones del SGSI</label>
            <textarea id="scope-exclusions" rows="4">${esc(data.exclusiones.join("\n"))}</textarea>

            <label>Lineamientos de seguridad</label>
            <textarea id="scope-guidelines" rows="10">${esc(data.lineamientos.join("\n"))}</textarea>

            <button class="btn" onclick="saveScope()">
                Guardar alcance SGSI
            </button>
        </div>
    `;
}

function readLines(id) {
    return document.getElementById(id).value
        .split("\n")
        .map(v => v.trim())
        .filter(Boolean);
}

function saveScope() {
    const data = getProject().alcance;

    data.descripcion = document
        .getElementById("scope-description").value.trim();

    data.objetivos = readLines("scope-objectives");
    data.exclusiones = readLines("scope-exclusions");
    data.lineamientos = readLines("scope-guidelines");

    saveProject();
    notify("Alcance SGSI guardado correctamente.");
}

function notify(message) {
    document.getElementById("notification")?.remove();

    const element = document.createElement("div");
    element.id = "notification";
    element.className = "notification";
    element.textContent = message;

    document.body.appendChild(element);

    setTimeout(() => element.remove(), 3000);
}

function tableHtml(headers, rows) {
    return `
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        ${headers.map(h => `<th>${esc(h)}</th>`).join("")}
                    </tr>
                </thead>
                <tbody>${rows.join("")}</tbody>
            </table>
        </div>
    `;
}

function optionList(values, selected) {
    return values.map(v => `
        <option value="${esc(v)}"
            ${v === selected ? "selected" : ""}>
            ${esc(v)}
        </option>
    `).join("");
}

function fieldValue(id) {
    return document.getElementById(id).value.trim();
}

function nextId(prefix, records) {
    const max = Math.max(0, ...records.map(
        r => Number(r.id.split("-").pop()) || 0
    ));

    return prefix + String(max + 1).padStart(2, "0");
}

function renderAssets() {
    const assets = getProject().activos;

    const onPremise = assets.filter(
        a => a.entorno === "On-premise"
    ).length;

    const cloud = assets.filter(
        a => a.entorno === "AWS"
    ).length;

    const confidential = assets.filter(
        a => a.clasificacion === "Confidencial"
    ).length;

    return `
        <div class="metrics">
            ${metric("Total de activos", assets.length, "Inventario general")}
            ${metric("On-premise", onPremise, "Infraestructura original")}
            ${metric("AWS", cloud, "Planificados o implementados")}
            ${metric("Confidenciales", confidential, "Activos sensibles")}
        </div>

        <div class="card">
            <div class="section-header">
                <h2>Inventario de activos</h2>
                <button class="btn" onclick="editAsset(-1)">
                    + Nuevo activo
                </button>
            </div>

            ${tableHtml(
                ["ID", "Activo", "Zona / IP", "Servicio",
                 "Clasificacion", "Responsable", "Estado", "Acciones"],

                assets.map((a, i) => `
                    <tr>
                        <td>${esc(a.id)}</td>
                        <td>
                            <strong>${esc(a.nombre)}</strong>
                            <small>${esc(a.tipo)} / ${esc(a.entorno)}</small>
                        </td>
                        <td>${esc(a.zona)}<small>${esc(a.ip)}</small></td>
                        <td>${esc(a.servicio)}</td>
                        <td>${esc(a.clasificacion)}</td>
                        <td>${esc(a.responsable)}</td>
                        <td><span class="badge">${esc(a.estado)}</span></td>
                        <td>
                            <button class="btn-small" onclick="editAsset(${i})">Editar</button>
                            <button class="btn-small btn-delete" onclick="deleteAsset(${i})">Eliminar</button>
                        </td>
                    </tr>
                `)
            )}
        </div>

        <div id="asset-editor"></div>
    `;
}

function editAsset(index) {
    const a = getProject().activos[index] || {};

    document.getElementById("asset-editor").innerHTML = `
        <div class="card">
            <h2>${index < 0 ? "Registrar activo" : "Editar activo"}</h2>

            <form id="asset-form">
                <div class="form-grid">
                    <div>
                        <label>Nombre</label>
                        <input id="asset-name" required value="${esc(a.nombre)}">
                    </div>
                    <div>
                        <label>Tipo</label>
                        <input id="asset-type" required value="${esc(a.tipo)}">
                    </div>
                    <div>
                        <label>Zona</label>
                        <input id="asset-zone" required value="${esc(a.zona)}">
                    </div>
                    <div>
                        <label>Direccion IP / CIDR</label>
                        <input id="asset-ip" required value="${esc(a.ip)}">
                    </div>
                    <div>
                        <label>Servicio</label>
                        <input id="asset-service" required value="${esc(a.servicio)}">
                    </div>
                    <div>
                        <label>Clasificacion</label>
                        <select id="asset-class">
                            ${optionList(["Publica", "Interna", "Confidencial"], a.clasificacion)}
                        </select>
                    </div>
                    <div>
                        <label>Responsable</label>
                        <input id="asset-owner" required value="${esc(a.responsable)}">
                    </div>
                    <div>
                        <label>Entorno</label>
                        <select id="asset-environment">
                            ${optionList(["On-premise", "AWS"], a.entorno)}
                        </select>
                    </div>
                    <div>
                        <label>Estado</label>
                        <select id="asset-state">
                            ${optionList(["Documentado", "Planificado", "Implementado", "Verificado"], a.estado)}
                        </select>
                    </div>
                    <div>
                        <label>Identificador del recurso AWS</label>
                        <input id="asset-resource" value="${esc(a.recurso)}">
                    </div>
                </div>

                <button class="btn" type="submit">Guardar activo</button>
                <button class="btn-secondary" type="button" onclick="navigate('assets')">
                    Cancelar
                </button>
            </form>
        </div>
    `;

    document.getElementById("asset-form")
        .addEventListener("submit", event => {
            event.preventDefault();
            saveAsset(index);
        });

    document.getElementById("asset-editor")
        .scrollIntoView({ behavior: "smooth" });
}

function saveAsset(index) {
    const assets = getProject().activos;

    const record = {
        id: index < 0 ? nextId("ACT-", assets) : assets[index].id,
        nombre: fieldValue("asset-name"),
        tipo: fieldValue("asset-type"),
        zona: fieldValue("asset-zone"),
        ip: fieldValue("asset-ip"),
        servicio: fieldValue("asset-service"),
        clasificacion: fieldValue("asset-class"),
        responsable: fieldValue("asset-owner"),
        entorno: fieldValue("asset-environment"),
        estado: fieldValue("asset-state"),
        recurso: fieldValue("asset-resource")
    };

    if (index < 0) {
        assets.push(record);
    } else {
        assets[index] = record;
    }

    saveProject();
    navigate("assets");
    notify("Activo guardado correctamente.");
}

function deleteAsset(index) {
    const data = getProject();
    const asset = data.activos[index];

    if (!asset) return;

    if (data.hallazgos.some(h => h.activo === asset.id)) {
        notify("No se puede eliminar un activo vinculado a hallazgos.");
        return;
    }

    if (!confirm("Eliminar el activo " + asset.nombre + "?")) {
        return;
    }

    data.activos.splice(index, 1);

    saveProject();
    navigate("assets");
    notify("Activo eliminado.");
}

function renderFindings() {
    const data = getProject();

    return `
        <div class="card">
            <div class="section-header">
                <h2>Registro de hallazgos de seguridad</h2>

                <button class="btn" onclick="editFinding(-1)">
                    + Nuevo hallazgo
                </button>
            </div>

            <p>Auditoria tecnica de infraestructura, aplicacion y base de datos.</p>

            <div class="form-grid">
                <div>
                    <label>Buscar hallazgo</label>
                    <input id="finding-search"
                        placeholder="Identificador o vulnerabilidad..."
                        oninput="filterFindings()">
                </div>
                <div>
                    <label>Severidad</label>
                    <select id="finding-filter" onchange="filterFindings()">
                        ${optionList(["Todas", "Critica", "Alta", "Media", "Baja"], "Todas")}
                    </select>
                </div>
            </div>
        </div>

        <div id="findings-list">
            ${findingCards(data.hallazgos)}
        </div>

        <div id="finding-editor"></div>
    `;
}

function findingCards(findings) {
    const data = getProject();

    return findings.map(h => {
        const index = data.hallazgos.indexOf(h);
        const asset = data.activos.find(a => a.id === h.activo);

        const color = h.severidad === "Critica"
            ? "danger" : h.severidad === "Alta"
            ? "warning" : "";

        return `
            <div class="card finding-card">
                <div class="section-header">
                    <div>
                        <small>${esc(h.id)}</small>
                        <h3>${esc(h.titulo)}</h3>
                    </div>

                    <span class="badge ${color}">
                        ${esc(h.severidad)}
                    </span>
                </div>

                <p><strong>Activo:</strong> ${esc(asset?.nombre || h.activo)}</p>
                <p><strong>Vector de riesgo:</strong> ${esc(h.vector)}</p>
                <p><strong>Descripcion:</strong> ${esc(h.descripcion)}</p>
                <p><strong>Remediacion:</strong> ${esc(h.remediacion)}</p>
                <p><strong>Controles SoA:</strong> ${esc(h.controles.join(", "))}</p>

                <div class="evidence">
                    <strong>Evidencia original</strong>
                    <code>${esc(h.evidencia || "Pendiente")}</code>

                    <strong>Evidencia de remediacion</strong>
                    <code>${esc(h.prueba || "Pendiente")}</code>
                </div>

                <div class="section-header">
                    <span class="badge ${
                        h.estado === "Remediado localmente" ||
                        h.estado === "Verificado en AWS"
                        ? "success" : "warning"
                    }">
                        ${esc(h.estado)}
                    </span>

                    <button class="btn-small" onclick="editFinding(${index})">
                        Editar hallazgo
                    </button>
                </div>
            </div>
        `;
    }).join("") || "<div class='card'>No se encontraron hallazgos.</div>";
}

function filterFindings() {
    const query = fieldValue("finding-search").toLowerCase();
    const severity = fieldValue("finding-filter");

    const records = getProject().hallazgos.filter(h =>
        (severity === "Todas" || h.severidad === severity) &&
        (h.id + " " + h.titulo + " " + h.descripcion)
            .toLowerCase().includes(query)
    );

    document.getElementById("findings-list").innerHTML =
        findingCards(records);
}

function editFinding(index) {
    const data = getProject();
    const h = data.hallazgos[index] || {};

    document.getElementById("finding-editor").innerHTML = `
        <div class="card">
            <h2>${index < 0 ? "Registrar hallazgo" : esc(h.id)}</h2>

            <form id="finding-form">
                <label>Titulo</label>
                <input id="finding-title" required value="${esc(h.titulo)}">

                <div class="form-grid">
                    <div>
                        <label>Activo relacionado</label>
                        <select id="finding-asset" required>
                            ${data.activos.map(a => `
                                <option value="${esc(a.id)}"
                                    ${a.id === h.activo ? "selected" : ""}>
                                    ${esc(a.id + " - " + a.nombre)}
                                </option>
                            `).join("")}
                        </select>
                    </div>
                    <div>
                        <label>Vector de riesgo</label>
                        <select id="finding-vector">
                            ${optionList([
                                "Identidad",
                                "Misconfigurations",
                                "Datos en transito/reposo",
                                "Exposicion de red"
                            ], h.vector)}
                        </select>
                    </div>
                    <div>
                        <label>Severidad</label>
                        <select id="finding-severity">
                            ${optionList(["Critica", "Alta", "Media", "Baja"], h.severidad)}
                        </select>
                    </div>
                    <div>
                        <label>Estado</label>
                        <select id="finding-state">
                            ${optionList([
                                "Detectado",
                                "En remediacion",
                                "Remediado localmente",
                                "Validacion parcial",
                                "Pendiente AWS",
                                "Verificado en AWS"
                            ], h.estado)}
                        </select>
                    </div>
                </div>

                <label>Descripcion tecnica</label>
                <textarea id="finding-description" rows="4" required>${esc(h.descripcion)}</textarea>

                <label>Remediacion</label>
                <textarea id="finding-remediation" rows="4" required>${esc(h.remediacion)}</textarea>

                <label>Controles ISO separados por comas</label>
                <input id="finding-controls" value="${esc((h.controles || []).join(", "))}">

                <label>Evidencia original</label>
                <input id="finding-evidence" required value="${esc(h.evidencia)}">

                <label>Evidencia de remediacion</label>
                <input id="finding-proof" value="${esc(h.prueba)}">

                <button class="btn" type="submit">
                    Guardar hallazgo
                </button>

                <button class="btn-secondary" type="button"
                    onclick="navigate('findings')">
                    Cancelar
                </button>
            </form>
        </div>
    `;

    document.getElementById("finding-form")
        .addEventListener("submit", event => {
            event.preventDefault();
            saveFinding(index);
        });

    document.getElementById("finding-editor")
        .scrollIntoView({ behavior: "smooth" });
}

function saveFinding(index) {
    const data = getProject();

    const state = fieldValue("finding-state");
    const proof = fieldValue("finding-proof");

    if (state === "Verificado en AWS" && !proof) {
        notify("Debe registrar evidencia de verificacion AWS.");
        return;
    }

    const record = {
        id: index < 0
            ? nextId("H-G10-", data.hallazgos)
            : data.hallazgos[index].id,

        titulo: fieldValue("finding-title"),
        activo: fieldValue("finding-asset"),
        vector: fieldValue("finding-vector"),
        severidad: fieldValue("finding-severity"),
        estado: state,
        descripcion: fieldValue("finding-description"),
        remediacion: fieldValue("finding-remediation"),
        controles: [...new Set(
            fieldValue("finding-controls")
                .split(",")
                .map(v => v.trim())
                .filter(Boolean)
        )],
        evidencia: fieldValue("finding-evidence"),
        prueba: proof
    };

    if (index < 0) {
        data.hallazgos.push(record);
    } else {
        data.hallazgos[index] = record;
    }

    saveProject();
    navigate("findings");
    notify("Hallazgo guardado correctamente.");
}

function renderResponsibility() {
    const data = getProject();

    return `
        <div class="two-columns">
            <div class="card">
                <h2>Amazon Web Services</h2>
                <p><strong>Seguridad de la nube</strong></p>
                <p>Infraestructura fisica, centros de datos,
                redes globales e hipervisor.</p>
            </div>

            <div class="card">
                <h2>Empresa INKA</h2>
                <p><strong>Seguridad en la nube</strong></p>
                <p>Configuracion de recursos, identidades,
                aplicaciones, sistemas operativos y datos.</p>
            </div>
        </div>

        <div class="card">
            <div class="section-header">
                <h2>Matriz de responsabilidad compartida</h2>
                <span class="badge">
                    ${data.responsabilidades.length} responsabilidades
                </span>
            </div>

            ${tableHtml(
                ["Control", "Responsabilidad AWS",
                "Responsabilidad INKA", "Responsable"],

                data.responsabilidades.map((r, i) => `
                    <tr>
                        <td><strong>${esc(r.control)}</strong></td>
                        <td>${esc(r.aws)}</td>
                        <td>${esc(r.inka)}</td>
                        <td>
                            <select aria-label="Responsable de ${esc(r.control)}"
                                onchange="updateResponsibility(${i}, this.value)">
                                ${optionList(["AWS", "INKA", "AWS / INKA"], r.responsable)}
                            </select>
                        </td>
                    </tr>
                `)
            )}
        </div>

        <div class="card">
            <h2>Excepciones academicas autorizadas</h2>

            ${data.excepciones.map(e => `
                <div class="notice">
                    <strong>${esc(e.id)} - ${esc(e.requisito)}</strong>
                    <p>${esc(e.motivo)}</p>
                    <p><strong>Autorizacion:</strong> ${esc(e.autorizacion)}</p>
                    <p><strong>Alternativa:</strong> ${esc(e.alternativa)}</p>
                    <p><strong>Estado tecnico:</strong> ${esc(e.estadoTecnico)}</p>
                    <p><strong>Estado academico:</strong> ${esc(e.estadoAcademico)}</p>
                </div>
            `).join("")}
        </div>
    `;
}

function updateResponsibility(index, value) {
    if (!["AWS", "INKA", "AWS / INKA"].includes(value)) {
        return;
    }

    getProject().responsabilidades[index].responsable = value;

    saveProject();
    notify("Responsabilidad actualizada.");
}
