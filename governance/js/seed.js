"use strict";

function completeProjectData() {
    const data = getProject();

    if (!data.alcance.lineamientos) {
        data.alcance.lineamientos = [
            "Aplicar minimo privilegio y cuentas individuales.",
            "Exigir MFA para cuentas administrativas en entornos AWS compatibles.",
            "Restringir SSH a direcciones IP administrativas autorizadas.",
            "Mantener MariaDB en una subred privada sin IP publica.",
            "Proteger datos mediante HTTPS/TLS y cifrado EBS.",
            "Mantener credenciales fuera del codigo fuente.",
            "Registrar y revisar eventos administrativos.",
            "Verificar periodicamente los controles de seguridad."
        ];
    }

    if (!data.excepciones) {
        data.excepciones = [
            {
                id: "EX-G10-01",
                control: "A.8.5",
                requisito: "MFA en AWS",
                motivo: "Limitaciones del entorno AWS Academy.",
                autorizacion: "Correo del docente.",
                alternativa: "Documentar el procedimiento de activacion de MFA en cuenta root y usuarios IAM.",
                estadoTecnico: "Pendiente de confirmacion",
                estadoAcademico: "Pendiente de documentacion"
            }
        ];
    }

    if (data.responsabilidades.length === 0) {
        data.responsabilidades = [
            {
                control: "Seguridad fisica",
                aws: "Proteccion de centros de datos e instalaciones.",
                inka: "Seleccionar un proveedor adecuado.",
                responsable: "AWS"
            },
            {
                control: "Infraestructura global",
                aws: "Operar regiones, zonas y redes fisicas.",
                inka: "Seleccionar region y arquitectura.",
                responsable: "AWS / INKA"
            },
            {
                control: "Virtualizacion",
                aws: "Seguridad y mantenimiento del hipervisor.",
                inka: "Administrar las instancias EC2.",
                responsable: "AWS / INKA"
            },
            {
                control: "IAM y MFA",
                aws: "Proporcionar servicios de identidad.",
                inka: "Configurar accesos, roles, MFA y minimo privilegio.",
                responsable: "INKA"
            },
            {
                control: "VPC y Security Groups",
                aws: "Proporcionar mecanismos de red virtual.",
                inka: "Configurar subredes, rutas y reglas de acceso.",
                responsable: "INKA"
            },
            {
                control: "Sistema operativo EC2",
                aws: "Mantener la infraestructura subyacente.",
                inka: "Actualizar y endurecer Ubuntu Server.",
                responsable: "INKA"
            },
            {
                control: "Aplicacion web",
                aws: "Proporcionar capacidad de computo.",
                inka: "Corregir vulnerabilidades PHP y controlar accesos.",
                responsable: "INKA"
            },
            {
                control: "Base de datos MariaDB",
                aws: "Proporcionar infraestructura EC2.",
                inka: "Administrar MariaDB, usuarios y privilegios.",
                responsable: "INKA"
            },
            {
                control: "Cifrado en transito",
                aws: "Proporcionar infraestructura compatible.",
                inka: "Configurar HTTPS, certificados y TLS.",
                responsable: "INKA"
            },
            {
                control: "Cifrado en reposo",
                aws: "Proporcionar EBS y mecanismos KMS.",
                inka: "Habilitar cifrado y administrar permisos.",
                responsable: "AWS / INKA"
            },
            {
                control: "Proteccion de datos personales",
                aws: "Proteger la infraestructura del servicio.",
                inka: "Clasificar, proteger y gestionar los datos personales.",
                responsable: "INKA"
            },
            {
                control: "Registros y trazabilidad",
                aws: "Proporcionar AWS CloudTrail.",
                inka: "Configurar, revisar y conservar registros.",
                responsable: "AWS / INKA"
            },
            {
                control: "Copias de seguridad",
                aws: "Proporcionar mecanismos de snapshots.",
                inka: "Definir respaldos y verificar restauraciones.",
                responsable: "INKA"
            },
            {
                control: "Gestion de costos",
                aws: "Proporcionar servicios de facturacion y Budgets.",
                inka: "Configurar alertas y controlar consumo.",
                responsable: "INKA"
            },
            {
                control: "Respuesta a incidentes",
                aws: "Responder a incidentes de su infraestructura.",
                inka: "Responder a incidentes de sistemas y datos propios.",
                responsable: "AWS / INKA"
            },
            {
                control: "Cumplimiento normativo",
                aws: "Mantener certificaciones de servicios aplicables.",
                inka: "Evaluar cumplimiento del SGSI y obligaciones legales.",
                responsable: "AWS / INKA"
            }
        ];
    }

    saveProject();
}
