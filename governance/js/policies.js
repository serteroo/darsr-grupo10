"use strict";

const initialPolicies = [
    {
        id: "POL-G10-01",
        titulo: "Politica General de Seguridad de la Informacion",
        entorno: "General",
        version: "1.0",
        responsable: "Direccion y administracion INKA",
        estado: "Borrador",
        fecha: "2026-12-02",
        objetivo: "Proteger la confidencialidad, integridad y disponibilidad de la informacion de Empresa INKA.",
        alcance: "Personal, infraestructura, aplicaciones, bases de datos, proveedores y servicios cloud incluidos en el SGSI.",
        lineamientos: [
            "Mantener un inventario actualizado de activos de informacion.",
            "Asignar responsabilidades individuales de seguridad.",
            "Aplicar el principio de minimo privilegio.",
            "Clasificar la informacion segun su sensibilidad.",
            "Prohibir la publicacion de credenciales y datos personales.",
            "Gestionar altas, modificaciones y bajas de accesos.",
            "Capacitar al personal en seguridad de la informacion.",
            "Registrar, evaluar y responder a incidentes.",
            "Realizar respaldos y comprobar su restauracion.",
            "Evaluar periodicamente riesgos y vulnerabilidades.",
            "Utilizar datos sinteticos en las pruebas academicas.",
            "Revisar las politicas al menos anualmente y ante cambios relevantes."
        ],
        controles: [
            "A.5.1", "A.5.2", "A.5.9",
            "A.5.12", "A.5.15", "A.5.24",
            "A.5.26", "A.5.31", "A.5.34",
            "A.5.36", "A.6.3", "A.8.13"
        ],
        hallazgos: [
            "H-G10-01", "H-G10-03",
            "H-G10-04", "H-G10-07"
        ],
        nist: [
            "GV - Gobernar",
            "ID - Identificar",
            "PR - Proteger",
            "DE - Detectar",
            "RS - Responder",
            "RC - Recuperar"
        ],
        normativa: [
            "ISO/IEC 27001:2022",
            "ISO/IEC 27002:2022",
            "NIST CSF 2.0",
            "Ley 21.663 - Evaluar aplicabilidad",
            "Ley 21.719 - Proteccion de datos personales"
        ],
        verificacion: "Revision del inventario, SoA, registros de acceso, auditorias, gestion de incidentes y cumplimiento de obligaciones aplicables."
    },

    {
        id: "POL-G10-02",
        titulo: "Politica de Seguridad On-Premise",
        entorno: "On-premise",
        version: "1.0",
        responsable: "Administracion de infraestructura INKA",
        estado: "Borrador",
        fecha: "2026-12-02",
        objetivo: "Reducir la exposicion de los sistemas locales y proteger los activos durante la migracion hacia AWS.",
        alcance: "Router de borde, switches, VLAN 10, 20, 99 y 100, servidores web, MariaDB, servidor de archivos y estaciones de trabajo.",
        lineamientos: [
            "Mantener separadas las redes de usuarios, servidores y DMZ.",
            "Restringir el acceso administrativo a equipos autorizados.",
            "Utilizar SSH en lugar de protocolos administrativos inseguros.",
            "Limitar los servicios y puertos a los estrictamente necesarios.",
            "Evitar la exposicion directa de MariaDB a Internet.",
            "Eliminar archivos de respaldo del directorio web.",
            "Almacenar las credenciales fuera del codigo fuente.",
            "Aplicar autenticacion al panel administrativo.",
            "Restringir los privilegios de las cuentas MariaDB.",
            "Validar entradas, sesiones y operaciones de compra.",
            "Actualizar los sistemas operativos y aplicaciones.",
            "Proteger fisicamente los equipos y medios de almacenamiento.",
            "Realizar respaldos antes de ejecutar la migracion.",
            "Documentar los cambios y conservar evidencias tecnicas."
        ],
        controles: [
            "A.5.17", "A.5.18", "A.7.2",
            "A.7.8", "A.7.13", "A.8.2",
            "A.8.3", "A.8.5", "A.8.8",
            "A.8.9", "A.8.13", "A.8.15",
            "A.8.20", "A.8.22", "A.8.24",
            "A.8.26", "A.8.28", "A.8.29"
        ],
        hallazgos: [
            "H-G10-01", "H-G10-02",
            "H-G10-03", "H-G10-04",
            "H-G10-05", "H-G10-06",
            "H-G10-07", "H-G10-08",
            "H-G10-09", "H-G10-10",
            "H-G10-11"
        ],
        nist: [
            "ID - Identificar",
            "PR - Proteger",
            "DE - Detectar",
            "RS - Responder",
            "RC - Recuperar"
        ],
        normativa: [
            "ISO/IEC 27001:2022",
            "ISO/IEC 27002:2022",
            "NIST CSF 2.0",
            "Ley 21.663 - Evaluar aplicabilidad",
            "Ley 21.719 - Proteccion de datos personales"
        ],
        verificacion: "Auditoria de configuraciones, codigo PHP, privilegios SQL, segmentacion y pruebas de seguridad autorizadas."
    },

    {
        id: "POL-G10-03",
        titulo: "Politica de Seguridad On-Cloud",
        entorno: "AWS",
        version: "1.0",
        responsable: "Administracion cloud INKA",
        estado: "Borrador",
        fecha: "2026-12-02",
        objetivo: "Garantizar una migracion segura hacia AWS mediante controles de identidad, red, cifrado, trazabilidad y disponibilidad.",
        alcance: "Cuenta AWS Academy, IAM, VPC, subredes, EC2, Security Groups, EBS, KMS, CloudTrail, Budgets y aplicacion INKA.",
        lineamientos: [
            "Evitar el uso cotidiano de la cuenta root.",
            "Aplicar roles y permisos IAM de minimo privilegio.",
            "Habilitar MFA en cuentas administrativas cuando el entorno lo permita.",
            "Documentar el procedimiento MFA cuando AWS Academy impida su activacion.",
            "Utilizar la VPC 10.10.0.0/16.",
            "Ubicar el servidor web en la subred publica 10.10.1.0/24.",
            "Ubicar MariaDB en la subred privada 10.10.2.0/24.",
            "Mantener la base de datos sin IP publica.",
            "Restringir TCP 3306 al Security Group del servidor web.",
            "Restringir SSH a origenes administrativos autorizados.",
            "Utilizar HTTPS con certificados validos.",
            "Redirigir las solicitudes HTTP hacia HTTPS.",
            "Cifrar los volumenes EBS mediante AWS KMS.",
            "Mantener secretos fuera del directorio web.",
            "Habilitar registros administrativos mediante CloudTrail.",
            "Configurar alertas de presupuesto y revisar el consumo.",
            "Mantener Ubuntu, Apache, PHP y MariaDB actualizados.",
            "Realizar respaldos y verificar procedimientos de recuperacion.",
            "Ejecutar verificaciones automatizadas de cumplimiento.",
            "Documentar limitaciones del entorno sin declarar controles no verificados como cumplidos."
        ],
        controles: [
            "A.5.19", "A.5.23", "A.8.2",
            "A.8.3", "A.8.5", "A.8.6",
            "A.8.9", "A.8.13", "A.8.15",
            "A.8.16", "A.8.20", "A.8.21",
            "A.8.22", "A.8.24", "A.8.27",
            "A.8.29", "A.8.32"
        ],
        hallazgos: [
            "H-G10-01", "H-G10-02",
            "H-G10-04", "H-G10-09",
            "H-G10-10", "H-G10-11"
        ],
        nist: [
            "GV - Gobernar",
            "ID - Identificar",
            "PR - Proteger",
            "DE - Detectar",
            "RS - Responder",
            "RC - Recuperar"
        ],
        normativa: [
            "ISO/IEC 27001:2022",
            "ISO/IEC 27002:2022",
            "NIST CSF 2.0",
            "Ley 21.663 - Evaluar aplicabilidad",
            "Ley 21.719 - Proteccion de datos personales",
            "Modelo de responsabilidad compartida AWS"
        ],
        verificacion: "Resultados de AWS CLI, Nmap, Curl, configuraciones de servidores y revision de evidencias del Compliance Check."
    }
];

function initializePolicies() {
    const data = getProject();

    for (const policy of initialPolicies) {
        if (!data.politicas.some(p => p.id === policy.id)) {
            data.politicas.push(
                JSON.parse(JSON.stringify(policy))
            );
        }
    }

    saveProject();
}

function renderPolicies() {
    const data = getProject();
    const policies = data.politicas;

    const approved = policies.filter(
        p => p.estado === "Aprobada"
    ).length;

    const controls = new Set(
        policies.flatMap(p => p.controles)
    );

    const findings = new Set(
        policies.flatMap(p => p.hallazgos)
    );

    return `
        <div class="metrics">
            ${metric("Politicas", policies.length,
                "Documentos registrados")}

            ${metric("Aprobadas", approved,
                "Aprobacion documentada", "metric-good")}

            ${metric("Controles vinculados", controls.size,
                "Referencias SoA")}

            ${metric("Hallazgos vinculados", findings.size,
                "Auditoria tecnica")}
        </div>

        <div class="notice">
            Las politicas definen requisitos de seguridad.
            Su documentacion no demuestra por si sola
            que los controles esten implementados.
        </div>

        ${policies.map((p, i) => `
            <div class="card policy-card">

                <div class="section-header">
                    <div>
                        <small>${esc(p.id)} |
                            Version ${esc(p.version)}</small>
                        <h2>${esc(p.titulo)}</h2>
                    </div>

                    <span class="badge ${
                        p.estado === "Aprobada"
                            ? "success" : "warning"
                    }">${esc(p.estado)}</span>
                </div>

                <div class="two-columns">
                    <p><strong>Entorno:</strong>
                        ${esc(p.entorno)}</p>

                    <p><strong>Responsable:</strong>
                        ${esc(p.responsable)}</p>
                </div>

                <h3>1. Objetivo</h3>
                <p>${esc(p.objetivo)}</p>

                <h3>2. Alcance</h3>
                <p>${esc(p.alcance)}</p>

                <h3>3. Lineamientos de seguridad</h3>
                <ol class="policy-list">
                    ${p.lineamientos.map(item =>
                        `<li>${esc(item)}</li>`
                    ).join("")}
                </ol>

                <h3>4. Fundamento normativo</h3>
                <div class="policy-tags">
                    ${p.normativa.map(n =>
                        `<span class="badge">${esc(n)}</span>`
                    ).join("")}
                </div>

                <h3>5. Funciones NIST CSF 2.0</h3>
                <div class="policy-tags">
                    ${p.nist.map(n =>
                        `<span class="badge">${esc(n)}</span>`
                    ).join("")}
                </div>

                <h3>6. Controles ISO vinculados</h3>
                <div class="policy-tags">
                    ${p.controles.map(c =>
                        `<span class="badge">${esc(c)}</span>`
                    ).join("")}
                </div>

                <h3>7. Hallazgos relacionados</h3>
                <div class="policy-tags">
                    ${p.hallazgos.map(h =>
                        `<span class="badge">${esc(h)}</span>`
                    ).join("")}
                </div>

                <h3>8. Verificacion de cumplimiento</h3>
                <p>${esc(p.verificacion)}</p>

                <p><strong>Evidencia de aprobacion:</strong>
                    ${esc(p.aprobacion || "Pendiente")}</p>

                <div class="section-header">
                    <small>Actualizacion: ${esc(p.fecha)}</small>

                    <button class="btn"
                        onclick="editPolicy(${i})">
                        Editar politica
                    </button>
                </div>
            </div>
        `).join("")}

        <div id="policy-editor"></div>

        <div class="card">
            <h2>Referencias oficiales</h2>
            <ul class="policy-list">
                <li><a href="https://www.iso.org/standard/27001"
                    target="_blank" rel="noopener noreferrer">
                    ISO/IEC 27001:2022</a></li>

                <li><a href="https://www.iso.org/standard/75652.html"
                    target="_blank" rel="noopener noreferrer">
                    ISO/IEC 27002:2022</a></li>

                <li><a href="https://www.nist.gov/cyberframework"
                    target="_blank" rel="noopener noreferrer">
                    NIST Cybersecurity Framework 2.0</a></li>

                <li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1202434"
                    target="_blank" rel="noopener noreferrer">
                    Ley 21.663</a></li>

                <li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1209272"
                    target="_blank" rel="noopener noreferrer">
                    Ley 21.719</a></li>

                <li><a href="https://aws.amazon.com/compliance/shared-responsibility-model/"
                    target="_blank" rel="noopener noreferrer">
                    Responsabilidad compartida AWS</a></li>
            </ul>
        </div>
    `;
}

function editPolicy(index) {
    const p = getProject().politicas[index];

    if (!p) return;

    document.getElementById("policy-editor").innerHTML = `
        <div class="card">
            <h2>Editar ${esc(p.id)}</h2>

            <form id="policy-form">

                <label>Titulo</label>
                <input id="policy-title" required
                    value="${esc(p.titulo)}">

                <div class="form-grid">
                    <div>
                        <label>Version</label>
                        <input id="policy-version" required
                            value="${esc(p.version)}">
                    </div>

                    <div>
                        <label>Responsable</label>
                        <input id="policy-owner" required
                            value="${esc(p.responsable)}">
                    </div>

                    <div>
                        <label>Estado</label>
                        <select id="policy-state">
                            ${optionList([
                                "Borrador",
                                "En revision",
                                "Aprobada"
                            ], p.estado)}
                        </select>
                    </div>
                </div>

                <label>Objetivo</label>
                <textarea id="policy-objective" rows="4"
                    required>${esc(p.objetivo)}</textarea>

                <label>Alcance</label>
                <textarea id="policy-scope" rows="4"
                    required>${esc(p.alcance)}</textarea>

                <label>Lineamientos (uno por linea)</label>
                <textarea id="policy-guidelines" rows="18"
                    required>${esc(p.lineamientos.join("\n"))}</textarea>

                <label>Controles ISO (separados por comas)</label>
                <textarea id="policy-controls" rows="4">${esc(p.controles.join(", "))}</textarea>

                <label>Hallazgos (separados por comas)</label>
                <textarea id="policy-findings" rows="4">${esc(p.hallazgos.join(", "))}</textarea>

                <label>Funciones NIST (una por linea)</label>
                <textarea id="policy-nist" rows="6">${esc(p.nist.join("\n"))}</textarea>

                <label>Fundamentos normativos (uno por linea)</label>
                <textarea id="policy-standards" rows="6">${esc(p.normativa.join("\n"))}</textarea>

                <label>Metodo de verificacion</label>
                <textarea id="policy-verification" rows="5"
                    required>${esc(p.verificacion)}</textarea>

                <label>Evidencia de aprobacion</label>
                <input id="policy-approval"
                    value="${esc(p.aprobacion)}">

                <button class="btn" type="submit">
                    Guardar politica
                </button>

                <button class="btn-secondary" type="button"
                    onclick="navigate('policies')">
                    Cancelar
                </button>
            </form>
        </div>
    `;

    document.getElementById("policy-form")
        .addEventListener("submit", event => {
            event.preventDefault();
            savePolicy(index);
        });

    document.getElementById("policy-editor")
        .scrollIntoView({behavior: "smooth"});
}

function savePolicy(index) {
    const data = getProject();
    const p = data.politicas[index];

    const parseList = id => [...new Set(
        fieldValue(id)
            .split(",")
            .map(v => v.trim())
            .filter(Boolean)
    )];

    const controls = parseList("policy-controls");
    const findings = parseList("policy-findings");
    const state = fieldValue("policy-state");
    const approval = fieldValue("policy-approval");

    if (controls.some(id =>
        !data.soa.some(c => c.id === id))) {

        notify("Existe un control ISO desconocido.");
        return;
    }

    if (findings.some(id =>
        !data.hallazgos.some(h => h.id === id))) {

        notify("Existe un hallazgo desconocido.");
        return;
    }

    if (state === "Aprobada" && !approval) {
        notify("Debe documentar la aprobacion.");
        return;
    }

    const guidelines = readLines("policy-guidelines");

    if (!guidelines.length) {
        notify("Debe registrar lineamientos de seguridad.");
        return;
    }

    Object.assign(p, {
        titulo: fieldValue("policy-title"),
        version: fieldValue("policy-version"),
        responsable: fieldValue("policy-owner"),
        estado: state,
        objetivo: fieldValue("policy-objective"),
        alcance: fieldValue("policy-scope"),
        lineamientos: guidelines,
        controles: controls,
        hallazgos: findings,
        nist: readLines("policy-nist"),
        normativa: readLines("policy-standards"),
        verificacion: fieldValue("policy-verification"),
        aprobacion: approval,
        fecha: new Date().toISOString().slice(0, 10)
    });

    saveProject();

    navigate("policies");
    notify("Politica guardada correctamente.");
}
