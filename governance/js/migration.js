"use strict";

const migrationDetails = {
    1: {
        description: "Preparar repositorio, ramas y estructura del proyecto.",
        evidence: "README.md"
    },
    2: {
        description: "Identificar vulnerabilidades y documentar riesgos iniciales.",
        evidence: "evidencias/auditoria/"
    },
    3: {
        description: "Corregir vulnerabilidades PHP y privilegios MariaDB.",
        evidence: "Rama feature/web-hardening"
    },
    4: {
        description: "Verificar funcionamiento y controles de seguridad locales.",
        evidence: "evidencias/remediacion/"
    },
    5: {
        description: "Configurar IAM, MFA, Budgets y CloudTrail.",
        evidence: ""
    },
    6: {
        description: "Implementar VPC, subredes, Security Groups y EC2.",
        evidence: ""
    },
    7: {
        description: "Desplegar Apache, PHP, MariaDB y aplicar HTTPS.",
        evidence: ""
    },
    8: {
        description: "Desarrollar SGSI, SoA y plataforma de gobernanza.",
        evidence: ""
    },
    9: {
        description: "Ejecutar verificaciones automatizadas sobre AWS.",
        evidence: ""
    },
    10: {
        description: "Publicar sistema, generar documento y preparar defensa.",
        evidence: ""
    }
};

function renderMigration() {
    const records = getProject().migracion;

    const completed = records.filter(
        m => m.estado === "Completado"
    ).length;

    const progress = percentage(completed, records.length);

    return `
        <div class="metrics">
            ${metric("Etapas totales", records.length, "Plan de migracion")}
            ${metric("Completadas", completed, "Etapas registradas", "metric-good")}
            ${metric("Restantes", records.length - completed, "Trabajo pendiente")}
            ${metric("Avance", progress + "%", "Progreso general")}
        </div>

        <div class="card">
            <h2>Arquitectura objetivo AWS</h2>

            <div class="architecture">
                <div class="architecture-node">
                    Internet / HTTPS
                </div>

                <div class="architecture-arrow">&#8595;</div>

                <div class="architecture-node">
                    Internet Gateway
                </div>

                <div class="architecture-arrow">&#8595;</div>

                <div class="architecture-vpc">
                    <strong>VPC - 10.10.0.0/16</strong>

                    <div class="architecture-public">
                        <h3>Subred publica</h3>
                        <p>10.10.1.0/24</p>
                        <p>EC2 Web - Apache / PHP</p>
                        <p>HTTP 80 / HTTPS 443</p>
                        <p>SSH restringido</p>
                    </div>

                    <div class="architecture-arrow">
                        &#8595; TCP 3306
                    </div>

                    <div class="architecture-private">
                        <h3>Subred privada</h3>
                        <p>10.10.2.0/24</p>
                        <p>EC2 MariaDB 10.11</p>
                        <p>Sin IP publica</p>
                        <p>Acceso desde SG Web</p>
                    </div>
                </div>
            </div>

            <p>Arquitectura planificada. Su implementacion
            debe comprobarse mediante evidencias AWS.</p>
        </div>

        <div class="card">
            <h2>Seguimiento del plan</h2>

            <div class="progress">
                <div class="progress-fill"
                    style="width:${progress}%"></div>
            </div>

            ${tableHtml(
                ["Etapa", "Actividad", "Responsable",
                 "Evidencia", "Estado", "Accion"],

                records.map((m, i) => `
                    <tr>
                        <td>${esc(m.id)}</td>

                        <td>
                            <strong>${esc(m.nombre)}</strong>
                            <small>
                                ${esc(migrationDetails[m.id]?.description)}
                            </small>
                        </td>

                        <td>${esc(m.responsable)}</td>

                        <td>${esc(m.evidencia ??
                            migrationDetails[m.id]?.evidence ??
                            "Pendiente")}</td>

                        <td>
                            <span class="badge ${
                                m.estado === "Completado"
                                ? "success" : "warning"
                            }">
                                ${esc(m.estado)}
                            </span>
                        </td>

                        <td>
                            <button class="btn-small"
                                onclick="editMigration(${i})">
                                Actualizar
                            </button>
                        </td>
                    </tr>
                `)
            )}
        </div>

        <div id="migration-editor"></div>
    `;
}

function editMigration(index) {
    const m = getProject().migracion[index];

    document.getElementById("migration-editor").innerHTML = `
        <div class="card">
            <h2>${esc(m.nombre)}</h2>

            <label>Estado</label>
            <select id="migration-state">
                ${optionList([
                    "Pendiente",
                    "En proceso",
                    "Completado",
                    "Bloqueado"
                ], m.estado)}
            </select>

            <label>Evidencia</label>
            <input id="migration-evidence"
                value="${esc(m.evidencia ??
                migrationDetails[m.id]?.evidence ?? "")}">

            <label>Observaciones</label>
            <textarea id="migration-notes"
                rows="4">${esc(m.observaciones)}</textarea>

            <button class="btn" onclick="saveMigration(${index})">
                Guardar avance
            </button>

            <button class="btn-secondary"
                onclick="navigate('migration')">
                Cancelar
            </button>
        </div>
    `;

    document.getElementById("migration-editor")
        .scrollIntoView({behavior: "smooth"});
}

function saveMigration(index) {
    const m = getProject().migracion[index];

    const state = fieldValue("migration-state");
    const evidence = fieldValue("migration-evidence");

    if (state === "Completado" && !evidence) {
        notify("Debe registrar una evidencia.");
        return;
    }

    m.estado = state;
    m.evidencia = evidence;
    m.observaciones = fieldValue("migration-notes");

    saveProject();
    navigate("migration");
    notify("Plan de migracion actualizado.");
}
