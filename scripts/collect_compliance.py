#!/usr/bin/env python3

import argparse
import json
import shutil
import subprocess
from pathlib import Path
from datetime import datetime, timezone


ROOT = Path(__file__).resolve().parent.parent
PROJECT_FILE = ROOT / "data" / "proyecto-grupo10.json"

GROUP = 10
TOOLS = ["aws", "nmap", "curl"]


def utc_now():
    return datetime.now(timezone.utc).isoformat()


def load_rules():
    with PROJECT_FILE.open(encoding="utf-8") as file:
        project = json.load(file)

    if project["proyecto"]["grupo"] != GROUP:
        raise ValueError("Grupo incorrecto.")

    rules = project["compliance"]

    expected = {
        f"CC-{number:02d}"
        for number in range(1, 16)
    }

    ids = [rule["id"] for rule in rules]

    if len(ids) != 15 or set(ids) != expected:
        raise ValueError("Catalogo Compliance invalido.")

    return rules


def run_command(command, timeout=30):
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
            shell=False
        )

        return {
            "ok": result.returncode == 0,
            "returncode": result.returncode,
            "stdout": result.stdout.strip(),
            "stderr": result.stderr.strip()
        }

    except (OSError, subprocess.TimeoutExpired) as error:
        return {
            "ok": False,
            "returncode": None,
            "stdout": "",
            "stderr": str(error)
        }


def check_tools():
    available = {}

    for tool in TOOLS:
        path = shutil.which(tool)

        available[tool] = path is not None

        status = "OK" if path else "NO DISPONIBLE"

        print(f"[{status}] {tool}")

    return available


def create_results(rules):
    return {
        "grupo": GROUP,
        "origen": "AWS",
        "fecha": utc_now(),
        "resultados": [
            {
                "id": rule["id"],
                "observado": None,
                "evidencia": ""
            }
            for rule in rules
        ]
    }


def register_result(report, rule_id, observed, evidence):
    for result in report["resultados"]:
        if result["id"] == rule_id:
            if observed is not None and not evidence:
                raise ValueError(
                    "Un resultado requiere evidencia."
                )

            result["observado"] = observed
            result["evidencia"] = evidence

            return

    raise ValueError(f"Regla desconocida: {rule_id}")


def save_report(report, destination):
    destination = Path(destination)

    destination.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with destination.open("w", encoding="utf-8") as file:
        json.dump(
            report,
            file,
            indent=2,
            ensure_ascii=False
        )

    return destination



def main():
    from aws_checks import collect_aws
    from network_checks import collect_network

    parser = argparse.ArgumentParser(
        description="INKA G10 - Compliance Collector"
    )

    modes = parser.add_mutually_exclusive_group(required=True)

    modes.add_argument("--dry-run", action="store_true")
    modes.add_argument("--aws-only", action="store_true")
    modes.add_argument("--full", action="store_true")

    parser.add_argument(
        "--output",
        default=str(
            Path.home() / "inka-backups"
            / "compliance-grupo10.json"
        )
    )

    args = parser.parse_args()

    print("=" * 50)
    print("INKA - COMPLIANCE AS CODE")
    print("Grupo 10")
    print("=" * 50)

    tools = check_tools()
    rules = load_rules()
    report = create_results(rules)

    print(f"Reglas cargadas: {len(rules)}")

    if args.dry_run:
        report["modo"] = "DRY-RUN"
        print("Modo DRY-RUN: sin consultas externas")

    else:
        report["modo"] = "AWS-ONLY" if args.aws_only else "FULL"

        if tools["aws"]:
            collect_aws(
                report,
                run_command,
                register_result
            )

        if args.full:
            if not confirm_target():
                print("Auditoria de red cancelada")
            elif tools["curl"] and tools["nmap"]:
                network = collect_network(
                    report,
                    run_command,
                    register_result
                )

                network_path = Path(args.output).with_suffix(
                    ".network.json"
                )

                save_report(network, network_path)

        print("[PENDIENTE] CC-14: requiere evidencia SQL")

    expected = {
        rule["id"]: rule["esperado"]
        for rule in rules
    }

    passed = failed = pending = 0

    print("\n=== RESULTADOS ===")

    for result in report["resultados"]:
        rule_id = result["id"]
        observed = result["observado"]

        if observed is None:
            status = "PENDIENTE"
            pending += 1

        elif (
            type(observed) is type(expected[rule_id])
            and observed == expected[rule_id]
        ):
            status = "PASS"
            passed += 1

        else:
            status = "FAIL"
            failed += 1

        print(f"[{status}] {rule_id}: {observed}")

    output = save_report(report, args.output)

    print("\n=== RESUMEN ===")
    print(f"PASS: {passed}")
    print(f"FAIL: {failed}")
    print(f"PENDIENTES: {pending}")
    print(f"TOTAL: {len(rules)}")
    print(f"JSON: {output}")


def confirm_target():
    from aws_checks import load_config

    config = load_config()

    print("Destino:", config["web_public_ip"])
    print("Confirme que el destino sigue perteneciendo al grupo 10")
    print("y que dispone de autorizacion para auditarlo.")

    return input("Escriba AUTORIZADO: ").strip() == "AUTORIZADO"


if __name__ == "__main__":
    main()
