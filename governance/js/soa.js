"use strict";

const isoCatalog = {
    5: {
        category: "Organizacionales",
        names: [
            "Politicas de seguridad",
            "Roles de seguridad",
            "Separacion de funciones",
            "Responsabilidades directivas",
            "Contacto con autoridades",
            "Grupos especializados",
            "Inteligencia de amenazas",
            "Seguridad en proyectos",
            "Inventario de activos",
            "Uso aceptable de activos",
            "Devolucion de activos",
            "Clasificacion de informacion",
            "Etiquetado de informacion",
            "Transferencia de informacion",
            "Control de acceso",
            "Gestion de identidades",
            "Informacion de autenticacion",
            "Derechos de acceso",
            "Seguridad de proveedores",
            "Acuerdos con proveedores",
            "Cadena de suministro TIC",
            "Revision de servicios de proveedores",
            "Seguridad de servicios cloud",
            "Preparacion ante incidentes",
            "Evaluacion de eventos",
            "Respuesta a incidentes",
            "Aprendizaje de incidentes",
            "Recopilacion de evidencias",
            "Seguridad durante interrupciones",
            "Continuidad tecnologica",
            "Requisitos legales y contractuales",
            "Propiedad intelectual",
            "Proteccion de registros",
            "Privacidad y datos personales",
            "Revision independiente",
            "Cumplimiento de politicas",
            "Procedimientos operativos"
        ]
    },
    6: {
        category: "Personas",
        names: [
            "Seleccion de personal",
            "Condiciones laborales",
            "Concientizacion y capacitacion",
            "Proceso disciplinario",
            "Responsabilidades tras desvinculacion",
            "Acuerdos de confidencialidad",
            "Trabajo remoto",
            "Reporte de eventos de seguridad"
        ]
    },
    7: {
        category: "Fisicos",
        names: [
            "Perimetros fisicos",
            "Acceso fisico",
            "Proteccion de instalaciones",
            "Monitoreo fisico",
            "Amenazas fisicas y ambientales",
            "Trabajo en areas seguras",
            "Escritorio y pantalla limpia",
            "Ubicacion y proteccion de equipos",
            "Activos fuera de instalaciones",
            "Medios de almacenamiento",
            "Servicios de soporte",
            "Proteccion del cableado",
            "Mantenimiento de equipos",
            "Eliminacion o reutilizacion segura"
        ]
    },
    8: {
        category: "Tecnologicos",
        names: [
            "Dispositivos de usuario",
            "Accesos privilegiados",
            "Restriccion de acceso a informacion",
            "Acceso al codigo fuente",
            "Autenticacion segura",
            "Gestion de capacidad",
            "Proteccion contra malware",
            "Vulnerabilidades tecnicas",
            "Gestion de configuracion",
            "Eliminacion de informacion",
            "Enmascaramiento de datos",
            "Prevencion de fuga de datos",
            "Copias de seguridad",
            "Redundancia tecnologica",
            "Registros de eventos",
            "Monitoreo de actividades",
            "Sincronizacion de relojes",
            "Utilidades privilegiadas",
            "Instalacion de software",
            "Seguridad de redes",
            "Seguridad de servicios de red",
            "Segmentacion de redes",
            "Filtrado web",
            "Criptografia",
            "Ciclo de desarrollo seguro",
            "Requisitos de seguridad de aplicaciones",
            "Arquitectura e ingenieria segura",
            "Programacion segura",
            "Pruebas de seguridad",
            "Desarrollo externalizado",
            "Separacion de desarrollo, pruebas y produccion",
            "Gestion de cambios",
            "Informacion de pruebas",
            "Proteccion durante auditorias"
        ]
    }
};

function initializeSoA() {
    const data = getProject();

    if (data.soa.length > 0) return;

    for (const [section, group] of Object.entries(isoCatalog)) {
        group.names.forEach((name, index) => {
            const id = `A.${section}.${index + 1}`;

            const findings = data.hallazgos.filter(
                h => h.controles.includes(id)
            );

            data.soa.push({
                id,
                nombre: name,
                categoria: group.category,
                aplicable: findings.length ? true : null,
                justificacion: findings.length
                    ? "Relacionado con riesgos identificados en: "
                      + findings.map(h => h.id).join(", ")
                    : "Pendiente de evaluacion de aplicabilidad.",
                responsable: "INKA",
                estado: findings.length
                    ? "En implementacion"
                    : "Pendiente",
                evidencia: "",
                observaciones: ""
            });
        });
    }

    saveProject();
}

const soaAssessment = {
    "A.5.1": "INKA requiere politicas generales y especificas para proteger su infraestructura y datos.",
    "A.5.2": "Es necesario asignar responsabilidades entre administradores, desarrolladores y AWS.",
    "A.5.3": "La separacion de tareas reduce cambios no autorizados y conflictos de funciones.",
    "A.5.8": "La migracion a AWS debe incorporar requisitos de seguridad desde su planificacion.",
    "A.5.9": "La infraestructura original y los recursos AWS deben permanecer inventariados.",
    "A.5.12": "INKA procesa informacion comercial y datos personales que requieren clasificacion.",
    "A.5.14": "Los datos enviados por clientes requieren mecanismos seguros de transferencia.",
    "A.5.15": "El acceso administrativo y a MariaDB debe estar restringido.",
    "A.5.16": "Las identidades administrativas y de aplicacion deben gestionarse individualmente.",
    "A.5.17": "Los secretos de MariaDB y administracion deben permanecer fuera del codigo.",
    "A.5.18": "Los permisos SQL e IAM deben ajustarse al minimo privilegio.",
    "A.5.19": "AWS actua como proveedor de infraestructura tecnologica.",
    "A.5.23": "La migracion requiere controles especificos para los servicios cloud.",
    "A.5.24": "INKA necesita procedimientos para gestionar incidentes de seguridad.",
    "A.5.28": "La auditoria requiere evidencias reproducibles y trazables.",
    "A.5.30": "La disponibilidad de la tienda y MariaDB requiere medidas de continuidad.",
    "A.5.31": "INKA debe identificar sus obligaciones legales y contractuales aplicables.",
    "A.5.33": "Los registros de pedidos y auditoria requieren proteccion.",
    "A.5.34": "La plataforma procesa nombres, RUT, correos, telefonos y direcciones.",
    "A.5.36": "Las configuraciones deben contrastarse con las politicas de seguridad.",
    "A.5.37": "El despliegue y las tareas administrativas requieren procedimientos documentados.",
    "A.6.3": "Los usuarios administrativos requieren capacitacion en seguridad.",
    "A.6.6": "El acceso a datos personales requiere compromisos de confidencialidad.",
    "A.6.8": "Los usuarios deben disponer de mecanismos de reporte de incidentes.",
    "A.8.1": "Las estaciones administrativas acceden a recursos sensibles.",
    "A.8.2": "Se deben restringir privilegios administrativos y permisos MariaDB.",
    "A.8.3": "El acceso a pedidos y datos personales requiere autorizacion.",
    "A.8.4": "El repositorio requiere permisos de escritura y control de cambios.",
    "A.8.5": "La autenticacion administrativa, las sesiones y MFA requieren controles verificables.",
    "A.8.6": "Las instancias EC2 deben dimensionarse para la carga y presupuesto.",
    "A.8.7": "Los sistemas operativos requieren medidas de prevencion de malware.",
    "A.8.8": "La aplicacion PHP, Apache y MariaDB requieren gestion de vulnerabilidades.",
    "A.8.9": "Las configuraciones y secretos deben mantenerse bajo control.",
    "A.8.11": "Los datos utilizados en demostraciones deben ser sinteticos o estar protegidos.",
    "A.8.12": "Se debe impedir la exposicion de credenciales y datos personales.",
    "A.8.13": "La base de datos y los recursos persistentes requieren respaldos.",
    "A.8.15": "PHP, Apache y AWS requieren registros de eventos administrativos.",
    "A.8.16": "CloudTrail y otras evidencias permiten supervisar actividades.",
    "A.8.17": "La trazabilidad requiere marcas de tiempo coherentes.",
    "A.8.19": "La instalacion de software en EC2 debe estar autorizada.",
    "A.8.20": "La VPC y Security Groups deben restringir el trafico.",
    "A.8.21": "Los servicios de red deben limitarse a los necesarios.",
    "A.8.22": "MariaDB debe quedar aislada en una subred privada.",
    "A.8.24": "HTTPS y EBS cifrado protegen informacion en transito y reposo.",
    "A.8.25": "Las correcciones PHP y SQL deben seguir un proceso de desarrollo seguro.",
    "A.8.26": "La aplicacion requiere validacion de datos, autenticacion y CSRF.",
    "A.8.27": "La arquitectura separa redes publicas y privadas.",
    "A.8.28": "El codigo PHP requiere consultas preparadas y manejo seguro de errores.",
    "A.8.29": "Se requieren pruebas funcionales y de seguridad reproducibles.",
    "A.8.31": "Las pruebas locales deben mantenerse separadas del entorno AWS.",
    "A.8.32": "GitHub permite registrar y revisar cambios del proyecto.",
    "A.8.33": "Las pruebas utilizan registros sinteticos para proteger informacion personal.",
    "A.8.34": "Las verificaciones deben ejecutarse sobre infraestructura autorizada."
};

function applySoAAssessment() {
    const data = getProject();

    data.soa.forEach(control => {
        if (control.aplicable === null &&
            Object.hasOwn(soaAssessment, control.id)) {

            control.aplicable = true;
            control.justificacion = soaAssessment[control.id];
        }

        if (!control.evidencia) {
            const related = data.hallazgos.filter(
                h => h.controles.includes(control.id)
            );

            const evidence = related
                .map(h => h.prueba)
                .filter(Boolean);

            control.evidencia = [...new Set(evidence)].join("\n");
        }
    });

    saveProject();
}

function renderSoA() {
    const controls = getProject().soa;

    const applicable = controls.filter(
        c => c.aplicable === true
    ).length;

    const excluded = controls.filter(
        c => c.aplicable === false
    ).length;

    const pending = controls.filter(
        c => c.aplicable === null
    ).length;

    const verified = controls.filter(
        c => c.aplicable === true &&
             c.estado === "Verificado"
    ).length;

    return `
        <div class="metrics">
            ${metric("Controles ISO", controls.length, "Anexo A - 2022")}
            ${metric("Aplicables", applicable, "Seleccionados para INKA")}
            ${metric("No aplicables", excluded, "Exclusiones justificadas")}
            ${metric("Por evaluar", pending, verified + " verificados")}
        </div>

        <div class="card">
            <h2>Declaracion de Aplicabilidad (SoA)</h2>

            <p>ISO/IEC 27001:2022 - Anexo A.</p>

            <div class="notice">
                La aplicabilidad no implica cumplimiento.
                Cada control requiere una justificacion y
                evidencia suficiente de implementacion.
            </div>

            <div class="form-grid">
                <div>
                    <label>Buscar control</label>
                    <input id="soa-search"
                        placeholder="A.8.24, criptografia..."
                        oninput="filterSoA()">
                </div>

                <div>
                    <label>Categoria</label>
                    <select id="soa-category" onchange="filterSoA()">
                        ${optionList([
                            "Todas",
                            "Organizacionales",
                            "Personas",
                            "Fisicos",
                            "Tecnologicos"
                        ], "Todas")}
                    </select>
                </div>

                <div>
                    <label>Aplicabilidad</label>
                    <select id="soa-applicable" onchange="filterSoA()">
                        ${optionList([
                            "Todos",
                            "Aplicable",
                            "No aplicable",
                            "Por evaluar"
                        ], "Todos")}
                    </select>
                </div>

                <div>
                    <label>Estado</label>
                    <select id="soa-state" onchange="filterSoA()">
                        ${optionList([
                            "Todos",
                            "Pendiente",
                            "En implementacion",
                            "Validacion parcial",
                            "Verificado",
                            "No cumple",
                            "No aplica"
                        ], "Todos")}
                    </select>
                </div>
            </div>
        </div>

        <div class="card" id="soa-results">
            ${soaTable(controls)}
        </div>

        <div id="soa-editor"></div>
    `;
}

function soaTable(controls) {
    const data = getProject();

    return `
        <p>${controls.length} controles encontrados.</p>

        ${tableHtml(
            [
                "ID", "Control", "Aplicabilidad",
                "Justificacion", "Hallazgos",
                "Estado", "Accion"
            ],

            controls.map(c => {
                const index = data.soa.indexOf(c);

                const related = data.hallazgos
                    .filter(h => h.controles.includes(c.id))
                    .map(h => h.id);

                return `
                    <tr>
                        <td><strong>${esc(c.id)}</strong></td>
                        <td>
                            ${esc(c.nombre)}
                            <small>${esc(c.categoria)}</small>
                        </td>
                        <td>
                            <span class="badge ${
                                c.aplicable === null
                                    ? "warning" : ""
                            }">
                                ${
                                    c.aplicable === true
                                        ? "Si"
                                        : c.aplicable === false
                                        ? "No"
                                        : "Por evaluar"
                                }
                            </span>
                        </td>
                        <td>${esc(c.justificacion)}</td>
                        <td>${esc(related.join(", ") || "-")}</td>
                        <td>
                            <span class="badge ${
                                c.estado === "Verificado"
                                    ? "success"
                                    : c.estado === "No cumple"
                                    ? "danger"
                                    : "warning"
                            }">
                                ${esc(c.estado)}
                            </span>
                        </td>
                        <td>
                            <button class="btn-small"
                                onclick="editSoA(${index})">
                                Evaluar
                            </button>
                        </td>
                    </tr>
                `;
            })
        )}
    `;
}

function filterSoA() {
    const query = fieldValue("soa-search").toLowerCase();
    const category = fieldValue("soa-category");
    const applicability = fieldValue("soa-applicable");
    const state = fieldValue("soa-state");

    const controls = getProject().soa.filter(c => {
        const label = c.aplicable === true
            ? "Aplicable"
            : c.aplicable === false
            ? "No aplicable"
            : "Por evaluar";

        return (
            (c.id + " " + c.nombre).toLowerCase().includes(query) &&
            (category === "Todas" || c.categoria === category) &&
            (applicability === "Todos" || label === applicability) &&
            (state === "Todos" || c.estado === state)
        );
    });

    document.getElementById("soa-results").innerHTML =
        soaTable(controls);
}

function editSoA(index) {
    const c = getProject().soa[index];

    document.getElementById("soa-editor").innerHTML = `
        <div class="card">
            <h2>${esc(c.id)} - ${esc(c.nombre)}</h2>

            <form id="soa-form">

                <div class="form-grid">
                    <div>
                        <label>Aplicabilidad</label>
                        <select id="soa-edit-applicable">
                            ${optionList(
                                ["Por evaluar", "Si", "No"],
                                c.aplicable === true
                                    ? "Si"
                                    : c.aplicable === false
                                    ? "No"
                                    : "Por evaluar"
                            )}
                        </select>
                    </div>

                    <div>
                        <label>Responsable</label>
                        <select id="soa-edit-owner">
                            ${optionList([
                                "INKA", "AWS", "AWS / INKA"
                            ], c.responsable)}
                        </select>
                    </div>

                    <div>
                        <label>Estado del control</label>
                        <select id="soa-edit-state">
                            ${optionList([
                                "Pendiente",
                                "En implementacion",
                                "Validacion parcial",
                                "Verificado",
                                "No cumple",
                                "No aplica"
                            ], c.estado)}
                        </select>
                    </div>
                </div>

                <label>Justificacion de aplicabilidad o exclusion</label>
                <textarea id="soa-edit-reason" required rows="5">${esc(c.justificacion)}</textarea>

                <label>Evidencias de implementacion y verificacion</label>
                <textarea id="soa-edit-evidence" rows="5">${esc(c.evidencia)}</textarea>

                <label>Observaciones y acciones pendientes</label>
                <textarea id="soa-edit-notes" rows="4">${esc(c.observaciones)}</textarea>

                <button class="btn" type="submit">
                    Guardar evaluacion
                </button>

                <button type="button" class="btn-secondary"
                    onclick="navigate('soa')">
                    Cancelar
                </button>
            </form>
        </div>
    `;

    document.getElementById("soa-form")
        .addEventListener("submit", event => {
            event.preventDefault();
            saveSoA(index);
        });

    document.getElementById("soa-editor")
        .scrollIntoView({ behavior: "smooth" });
}

function saveSoA(index) {
    const c = getProject().soa[index];

    const applicability = fieldValue("soa-edit-applicable");

    const applicable = applicability === "Si"
        ? true : applicability === "No"
        ? false : null;

    const state = fieldValue("soa-edit-state");
    const reason = fieldValue("soa-edit-reason");
    const evidence = fieldValue("soa-edit-evidence");

    if (!reason || reason.length < 15 ||
        reason === "Pendiente de evaluacion de aplicabilidad.") {
        if (applicable !== null) {
            notify("Debe registrar una justificacion especifica.");
            return;
        }
    }

    if (applicable === true && state === "No aplica") {
        notify("El estado no coincide con la aplicabilidad.");
        return;
    }

    if (state === "Verificado" &&
        (applicable !== true || !evidence)) {
        notify("La verificacion requiere aplicabilidad y evidencia.");
        return;
    }

    c.aplicable = applicable;
    c.responsable = fieldValue("soa-edit-owner");

    c.estado = applicable === false
        ? "No aplica"
        : applicable === null
        ? "Pendiente"
        : state;

    c.justificacion = reason;
    c.evidencia = evidence;
    c.observaciones = fieldValue("soa-edit-notes");

    saveProject();

    navigate("soa");
    notify("Evaluacion del control guardada.");
}

const remainingAssessment = {
    "A.5.4": "La direccion de INKA debe asignar y supervisar las obligaciones de seguridad.",
    "A.5.5": "Se requiere identificar autoridades competentes y canales de notificacion ante incidentes.",
    "A.5.6": "El equipo debe consultar comunidades y fuentes especializadas de ciberseguridad.",
    "A.5.7": "INKA necesita conocer amenazas que afecten Apache, PHP, MariaDB y AWS.",
    "A.5.10": "Los usuarios deben utilizar los equipos, cuentas y servicios tecnologicos de forma autorizada.",
    "A.5.11": "La desvinculacion de personal debe contemplar la devolucion de equipos y activos asignados.",
    "A.5.13": "La informacion confidencial y las evidencias deben identificarse segun su clasificacion.",
    "A.5.20": "Los acuerdos con proveedores tecnologicos deben contemplar requisitos de seguridad.",
    "A.5.21": "INKA depende de software, bibliotecas y proveedores de infraestructura tecnologica.",
    "A.5.22": "Los servicios de AWS y otros proveedores deben revisarse ante cambios relevantes.",
    "A.5.25": "Los eventos registrados deben clasificarse para determinar si constituyen incidentes.",
    "A.5.26": "INKA necesita procedimientos de contencion, recuperacion y respuesta a incidentes.",
    "A.5.27": "Los hallazgos e incidentes deben utilizarse para mejorar los controles existentes.",
    "A.5.29": "Durante la migracion y las interrupciones deben mantenerse las medidas de seguridad.",
    "A.5.32": "El software y los componentes utilizados deben respetar sus licencias.",
    "A.5.35": "Las medidas implementadas requieren revision por una persona distinta de quien las ejecuta.",

    "A.6.1": "El personal con acceso a sistemas sensibles requiere procesos de seleccion proporcionales al riesgo.",
    "A.6.2": "Las responsabilidades de seguridad deben incorporarse a las condiciones laborales.",
    "A.6.4": "Los incumplimientos de seguridad requieren procedimientos disciplinarios definidos.",
    "A.6.5": "Los accesos deben revocarse cuando una persona cambie de funciones o deje la organizacion.",
    "A.6.7": "La administracion remota de AWS y SSH requiere condiciones de acceso seguro.",

    "A.7.1": "Los servidores y equipos locales requieren limites fisicos de proteccion.",
    "A.7.2": "El acceso fisico a servidores y dispositivos de red debe estar restringido.",
    "A.7.3": "Las instalaciones de INKA requieren medidas contra accesos fisicos no autorizados.",
    "A.7.4": "Las areas que contienen activos criticos requieren mecanismos de vigilancia.",
    "A.7.5": "Los equipos requieren proteccion frente a incendios, agua y amenazas ambientales.",
    "A.7.6": "Las actividades realizadas en areas sensibles requieren procedimientos autorizados.",
    "A.7.7": "Las estaciones administrativas deben evitar la exposicion visual de informacion confidencial.",
    "A.7.8": "Los equipos locales deben ubicarse en lugares protegidos frente a danos y accesos indebidos.",
    "A.7.9": "Los dispositivos utilizados fuera de las instalaciones requieren medidas de proteccion.",
    "A.7.10": "Los medios que almacenan respaldos y datos deben protegerse durante su ciclo de vida.",
    "A.7.11": "Los servicios electricos y de soporte son necesarios para la disponibilidad de los activos.",
    "A.7.12": "El cableado de las redes locales debe protegerse frente a danos e intervenciones.",
    "A.7.13": "Los servidores y dispositivos de red requieren mantenimiento autorizado.",
    "A.7.14": "Los equipos retirados deben someterse a procedimientos seguros de eliminacion de datos.",

    "A.8.10": "Los datos personales y respaldos deben eliminarse cuando finalice su periodo de conservacion.",
    "A.8.14": "La disponibilidad de la tienda y MariaDB requiere evaluar redundancia y alternativas de recuperacion.",
    "A.8.18": "Las herramientas administrativas de Linux y MariaDB requieren accesos restringidos.",
    "A.8.23": "Las estaciones de trabajo requieren medidas para reducir el acceso a sitios web maliciosos.",
    "A.8.30": "No se contempla desarrollo externalizado dentro del alcance academico actual. Confirmar esta exclusion antes de aprobar la SoA."
};

function completeRemainingAssessment() {
    const data = getProject();

    data.soa.forEach(control => {
        if (control.aplicable !== null) return;

        const reason = remainingAssessment[control.id];

        if (!reason) return;

        control.justificacion = reason;

        if (control.id === "A.8.30") {
            control.aplicable = false;
            control.estado = "No aplica";
            control.observaciones =
                "Exclusion preliminar limitada al proyecto academico. Requiere confirmacion.";
            return;
        }

        control.aplicable = true;
        control.estado = "Pendiente";

        if (control.categoria === "Fisicos") {
            control.responsable = "AWS / INKA";
            control.observaciones =
                "AWS protege sus instalaciones. INKA mantiene responsabilidad sobre sus activos locales. Falta evidencia.";
        } else {
            control.observaciones =
                "Aplicabilidad propuesta. Implementacion pendiente de verificar.";
        }
    });

    saveProject();
}
