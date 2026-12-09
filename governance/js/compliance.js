"use strict";

const complianceRules = [
    ["CC-01", "MFA cuenta root", true, ["A.8.5"]],
    ["CC-02", "MFA usuarios IAM", true, ["A.8.5"]],
    ["CC-03", "CIDR de la VPC", "10.10.0.0/16", ["A.8.20"]],
    ["CC-04", "CIDR subred publica", "10.10.1.0/24", ["A.8.20", "A.8.22"]],
    ["CC-05", "CIDR subred privada", "10.10.2.0/24", ["A.8.22"]],
    ["CC-06", "MariaDB tiene IP publica", false, ["A.8.22"]],
    ["CC-07", "SSH abierto a Internet", false, ["A.8.20"]],
    ["CC-08", "MariaDB restringido al SG Web", true, ["A.8.3", "A.8.22"]],
    ["CC-09", "HTTPS operativo y valido", true, ["A.8.24"]],
    ["CC-10", "Redireccion HTTP a HTTPS", true, ["A.8.24"]],
    ["CC-11", "Cifrado de todos los volumenes EBS", true, ["A.8.24"]],
    ["CC-12", "CloudTrail activo", true, ["A.8.15", "A.8.16"]],
    ["CC-13", "Alerta AWS Budgets", true, ["A.8.6"]],
    ["CC-14", "Privilegios minimos MariaDB", true, ["A.8.2"]],
    ["CC-15", "Archivos sensibles accesibles", false, ["A.8.3", "A.8.9"]]
].map(([id, nombre, esperado, controles]) => ({
    id,
    nombre,
    esperado,
    controles
}));

function initializeCompliance() {
    const data = getProject();

    for (const rule of complianceRules) {
        if (!data.compliance.some(c => c.id === rule.id)) {
            data.compliance.push({
                ...rule,
                observado: null,
                evidencia: "",
                fecha: "",
                estado: "PENDIENTE",
                origen: ""
            });
        }
    }

    evaluateCompliance();
}

function evaluateCompliance() {
    const data = getProject();

    data.compliance.forEach(c => {
        const rule = complianceRules.find(r => r.id === c.id);

        if (!rule) return;

        c.esperado = rule.esperado;

        if (
            c.observado === null ||
            typeof c.observado !== typeof rule.esperado ||
            !c.evidencia ||
            !c.fecha ||
            c.origen !== "AWS"
        ) {
            c.estado = "PENDIENTE";
            return;
        }

        c.estado = c.observado === rule.esperado
            ? "CUMPLE"
            : "NO CUMPLE";
    });

    saveProject();
}

function complianceValue(value) {
    if (value === null || value === undefined) {
        return "Sin datos";
    }

    if (typeof value === "boolean") {
        return value ? "Si" : "No";
    }

    return String(value);
}

function renderCompliance() {
    const records = getProject().compliance;

    const passed = records.filter(
        c => c.estado === "CUMPLE"
    ).length;

    const failed = records.filter(
        c => c.estado === "NO CUMPLE"
    ).length;

    const pending = records.filter(
        c => c.estado === "PENDIENTE"
    ).length;

    const evaluated = passed + failed;

    return `
        <div class="metrics">
            ${metric("Verificaciones", records.length, "Reglas tecnicas")}
            ${metric("Cumple", passed, "Resultados favorables", "metric-good")}
            ${metric("No cumple", failed, "Incumplimientos", "metric-danger")}
            ${metric("Pendientes", pending, "Sin evidencia AWS", "metric-warning")}
        </div>

        <div class="two-columns">
            <div class="card">
                <h3>Cobertura de evaluacion</h3>
                <h2>${percentage(evaluated, records.length)}%</h2>
                <p>${evaluated} de ${records.length} reglas evaluadas.</p>
            </div>

            <div class="card">
                <h3>Cumplimiento tecnico observado</h3>

                <h2>${evaluated
                    ? percentage(passed, evaluated) + "%"
                    : "Pendiente"}</h2>

                <p>Calculado solo sobre reglas evaluadas.</p>
            </div>
        </div>

        <div class="card">
            <h2>Compliance-as-Code</h2>

            <div class="notice">
                El motor compara valores importados con reglas
                predefinidas. Los resultados requieren revision
                de las evidencias originales. No constituyen una
                certificacion ISO 27001.
            </div>

            <label>Importar resultados AWS en JSON</label>

            <input id="compliance-file"
                type="file" accept=".json,application/json">

            <br><br>

            <button class="btn" onclick="importCompliance()">
                Importar y evaluar
            </button>

            <button class="btn-secondary"
                onclick="downloadComplianceTemplate()">
                Descargar plantilla JSON
            </button>

            <button class="btn-secondary"
                onclick="evaluateCompliance(); navigate('compliance')">
                Recalcular resultados
            </button>
        </div>

        <div class="card">
            <h2>Resultados de verificaciones</h2>

            ${tableHtml(
                ["ID", "Verificacion", "Esperado", "Observado",
                 "Controles ISO", "Evidencia", "Estado"],

                records.map(c => `
                    <tr>
                        <td>${esc(c.id)}</td>
                        <td>${esc(c.nombre)}</td>
                        <td>${esc(complianceValue(c.esperado))}</td>
                        <td>${esc(complianceValue(c.observado))}</td>
                        <td>${esc(c.controles.join(", "))}</td>

                        <td>
                            ${esc(c.evidencia || "Pendiente")}
                            <small>${esc(c.fecha)}</small>
                        </td>

                        <td>
                            <span class="badge ${
                                c.estado === "CUMPLE"
                                    ? "success"
                                    : c.estado === "NO CUMPLE"
                                    ? "danger" : "warning"
                            }">
                                ${esc(c.estado)}
                            </span>
                        </td>
                    </tr>
                `)
            )}
        </div>

        <div class="card">
            <h2>Excepcion academica MFA</h2>

            <p>La documentacion del procedimiento puede satisfacer
            el requisito academico autorizado por el docente.</p>

            <p>Esto no modifica el resultado tecnico de CC-01
            ni CC-02.</p>

            ${getProject().excepciones.map(e => `
                <div class="notice">
                    <strong>${esc(e.requisito)}</strong>
                    <p>${esc(e.estadoAcademico)}</p>
                    <p>${esc(e.alternativa)}</p>
                </div>
            `).join("")}
        </div>
    `;
}

async function importCompliance() {
    const file = document.getElementById(
        "compliance-file"
    ).files[0];

    if (!file) {
        notify("Seleccione un archivo JSON.");
        return;
    }

    try {
        if (file.size > 1048576) {
            throw new Error("Archivo demasiado grande.");
        }

        const report = JSON.parse(await file.text());

        if (
            report.grupo !== 10 ||
            report.origen !== "AWS" ||
            !Array.isArray(report.resultados) ||
            typeof report.fecha !== "string" ||
            !Number.isFinite(Date.parse(report.fecha))
        ) {
            throw new Error("Formato de reporte invalido.");
        }

        const ids = new Set();
        const updates = [];

        for (const result of report.resultados) {
            const rule = complianceRules.find(
                r => r.id === result.id
            );

            if (!rule || ids.has(result.id)) {
                throw new Error("Regla desconocida o duplicada.");
            }

            ids.add(result.id);

            if (
                result.observado !== null &&
                typeof result.observado !==
                    typeof rule.esperado
            ) {
                throw new Error(
                    "Tipo de valor incorrecto: " + result.id
                );
            }

            if (
                result.observado !== null &&
                (
                    typeof result.evidencia !== "string" ||
                    !result.evidencia.trim()
                )
            ) {
                throw new Error(
                    "Falta evidencia: " + result.id
                );
            }

            updates.push({
                id: result.id,
                observado: result.observado,
                evidencia: typeof result.evidencia === "string"
                    ? result.evidencia.trim() : "",
                fecha: report.fecha,
                origen: report.origen
            });
        }

        const data = getProject();

        for (const update of updates) {
            const record = data.compliance.find(
                c => c.id === update.id
            );

            Object.assign(record, update);
        }

        evaluateCompliance();
        navigate("compliance");

        notify("Resultados importados y evaluados.");

    } catch (error) {
        notify("Error: " + error.message);
    }
}

function downloadComplianceTemplate() {
    const template = {
        grupo: 10,
        origen: "AWS",
        fecha: new Date().toISOString(),

        resultados: complianceRules.map(rule => ({
            id: rule.id,
            observado: null,
            evidencia: ""
        }))
    };

    const blob = new Blob(
        [JSON.stringify(template, null, 2)],
        {type: "application/json"}
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "compliance-grupo10.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
