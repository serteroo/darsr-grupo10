"use strict";

const pages = {
    dashboard: "Dashboard",
    scope: "Alcance del SGSI",
    assets: "Inventario de activos",
    findings: "Auditoria tecnica",
    responsibility: "Matriz de responsabilidad compartida",
    soa: "Declaracion de Aplicabilidad",
    migration: "Plan de migracion AWS",
    compliance: "Compliance Check",
    policies: "Politicas de seguridad",
    document: "Documento tecnico"
};

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function percentage(value, total) {
    return total ? Math.round(value / total * 100) : 0;
}

function metric(label, value, detail, style = "") {
    return `
        <div class="metric ${style}">
            <span>${esc(label)}</span>
            <strong>${esc(value)}</strong>
            <small>${esc(detail)}</small>
        </div>
    `;
}

function renderDashboard() {
    const data = getProject();

    const findings = data.hallazgos.length;

    const remediated = data.hallazgos.filter(
        h => h.estado === "Remediado localmente"
    ).length;

    const completed = data.migracion.filter(
        m => m.estado === "Completado"
    ).length;

    const migrationProgress = percentage(
        completed, data.migracion.length
    );

    const applicable = data.soa.filter(
        c => c.aplicable === true
    );

    const verified = applicable.filter(
        c => c.estado === "Verificado"
    ).length;

    const compliance = applicable.length
        ? percentage(verified, applicable.length) + "%"
        : "Pendiente";

    const critical = data.hallazgos.filter(
        h => h.severidad === "Critica"
    ).length;

    const high = data.hallazgos.filter(
        h => h.severidad === "Alta"
    ).length;

    const medium = data.hallazgos.filter(
        h => h.severidad === "Media"
    ).length;

    const bar = (name, value, color) => `
        <div class="bar-row">
            <div class="bar-label">
                <span>${esc(name)}</span>
                <strong>${value}</strong>
            </div>
            <div class="progress">
                <div class="progress-fill"
                    style="width:${percentage(value, findings)}%;
                           background:${color}">
                </div>
            </div>
        </div>
    `;

    return `
        <div class="notice">
            Proyecto de migracion segura en ejecucion.
            Las pruebas locales no equivalen a cumplimiento
            definitivo en AWS.
        </div>

        <div class="metrics">
            ${metric("Activos inventariados",
                data.activos.length,
                "On-premise y AWS")}

            ${metric("Hallazgos detectados",
                findings,
                critical + " criticos iniciales",
                "metric-danger")}

            ${metric("Remediados localmente",
                remediated + "/" + findings,
                percentage(remediated, findings) + "% de hallazgos",
                "metric-good")}

            ${metric("Cumplimiento SoA",
                compliance,
                verified + " controles verificados",
                "metric-warning")}
        </div>

        <div class="two-columns">

            <div class="card">
                <h3>Clasificacion de hallazgos</h3>
                ${bar("Criticos", critical, "#dc2626")}
                ${bar("Altos", high, "#ea580c")}
                ${bar("Medios", medium, "#d97706")}
            </div>

            <div class="card">
                <h3>Avance del plan de migracion</h3>

                <h2>${migrationProgress}%</h2>

                <div class="progress">
                    <div class="progress-fill"
                        style="width:${migrationProgress}%">
                    </div>
                </div>

                <p>${completed} de ${data.migracion.length}
                    etapas completadas.</p>

                <p>Infraestructura definitiva:
                    implementacion documentada; validacion final pendiente.</p>
            </div>

        </div>

        <div class="card">
            <h3>Resumen de auditoria</h3>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Identificador</th>
                            <th>Hallazgo</th>
                            <th>Severidad</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${data.hallazgos.map(h => `
                            <tr>
                                <td>${esc(h.id)}</td>
                                <td>${esc(h.titulo)}</td>
                                <td>
                                    <span class="badge ${
                                        h.severidad === "Critica"
                                        ? "danger" : "warning"
                                    }">
                                        ${esc(h.severidad)}
                                    </span>
                                </td>
                                <td>
                                    <span class="badge ${
                                        h.estado === "Remediado localmente"
                                        ? "success" : "warning"
                                    }">
                                        ${esc(h.estado)}
                                    </span>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function navigate(page) {
    if (!Object.hasOwn(pages, page)) return;

    document.getElementById("page-title").textContent = pages[page];

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active", button.dataset.page === page
        );
    });

    const content = document.getElementById("content");

    const modules = {
        scope: renderScope,
        assets: renderAssets,
        findings: renderFindings,
        responsibility: renderResponsibility,
        soa: renderSoA,
        migration: renderMigration,
        compliance: renderCompliance,
        policies: renderPolicies,
        document: renderDocument
    };

    if (Object.hasOwn(modules, page)) {
        content.innerHTML = modules[page]();
        return;
    }

    if (page === "dashboard") {
        content.innerHTML = renderDashboard();
        return;
    }

    content.innerHTML = `
        <div class="card">
            <h2>${esc(pages[page])}</h2>
            <p>Modulo pendiente de implementacion.</p>
        </div>
    `;
}

async function init() {
    try {
        await loadProject();
        completeProjectData();
        initializeSoA();
        applySoAAssessment();
        completeRemainingAssessment();
        initializeCompliance();
        initializePolicies();

        document.querySelectorAll(".nav-item").forEach(button => {
            button.addEventListener("click", () => {
                navigate(button.dataset.page);
            });
        });

        navigate("dashboard");

    } catch (error) {
        document.getElementById("content").textContent =
            "Error al cargar los datos del proyecto.";
        console.error(error);
    }
}

init();
