import re
import json
from urllib.parse import urlparse

from aws_checks import load_config


def collect_network(report, run_command, register_result):
    cfg = load_config()
    host = cfg["web_public_ip"]
    hostname = cfg.get("web_hostname") or host

    http_url = f"http://{hostname}"
    https_url = f"https://{hostname}"

    def curl(url):
        return run_command([
            "curl",
            "--silent",
            "--show-error",
            "--connect-timeout", "8",
            "--max-time", "15",
            "--head",
            "--write-out", "\nHTTP_CODE:%{http_code}\n",
            url
        ], timeout=25)

    def http_code(result):
        match = re.search(
            r"HTTP_CODE:(\d{3})",
            result["stdout"]
        )

        return int(match.group(1)) if match else None

    def record(rule_id, value, evidence):
        register_result(
            report, rule_id, value, evidence
        )

        status = (
            "PENDIENTE" if value is None
            else "OBSERVADO"
        )

        print(f"[{status}] {rule_id}: {value}")

    print("\n=== VERIFICACIONES HTTP Y TLS ===")

    https = curl(https_url)
    code = http_code(https)

    if https["ok"] and code and 200 <= code < 400:
        record(
            "CC-09", True,
            f"Curl HTTPS con validacion TLS; HTTP {code}"
        )

    elif https["returncode"] == 60:
        record(
            "CC-09", False,
            "Curl: certificado TLS no valido para el destino"
        )

    else:
        record(
            "CC-09", None,
            "HTTPS no concluyente"
        )

    http = curl(http_url)
    code = http_code(http)

    if http["ok"] and code:
        location = re.search(
            r"^location:\s*(.+)$",
            http["stdout"],
            re.IGNORECASE | re.MULTILINE
        )

        destination = (
            urlparse(location.group(1).strip())
            if location else None
        )

        valid = (
            code in (301, 302, 307, 308)
            and destination is not None
            and destination.scheme == "https"
            and destination.hostname == hostname
        )

        record(
            "CC-10", valid,
            f"Curl HTTP: codigo {code}; "
            f"redireccion HTTPS valida={valid}"
        )

    else:
        record(
            "CC-10", None,
            "Servicio HTTP no disponible"
        )

    print("\n=== VERIFICACION DE ARCHIVOS SENSIBLES ===")

    record(
        "CC-15", None,
        "Requiere revision autorizada de archivos "
        "y evidencias del servidor"
    )

    print("\n=== VERIFICACION NMAP ===")

    scan = run_command([
        "nmap",
        "-sT",
        "-Pn",
        "-n",
        "-p", "22,80,443,3306,8888",
        "--host-timeout", "60s",
        host
    ], timeout=75)

    if scan["ok"]:
        print(scan["stdout"])
        print(
            "[INFO] Nmap: evidencia complementaria. "
            "No reemplaza la revision de Security Groups."
        )
    else:
        print("[PENDIENTE] Nmap no concluyente")

    return {
        "destino": host,
        "nmap_ok": scan["ok"],
        "nmap_salida": scan["stdout"]
    }
