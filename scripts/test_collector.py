import json

from collect_compliance import (
    load_rules,
    create_results,
    register_result
)

from aws_checks import collect_aws, load_config

cfg = load_config()
rules = load_rules()
report = create_results(rules)


def mock_command(command, timeout=30):
    service = command[1]
    operation = command[2]

    if service == "sts":
        data = {"Account": "000000000000"}

    elif operation == "get-account-summary":
        data = {
            "SummaryMap": {
                "AccountMFAEnabled": 0
            }
        }

    elif operation == "describe-vpcs":
        data = {
            "Vpcs": [{
                "VpcId": cfg["vpc_id"],
                "CidrBlock": "10.10.0.0/16"
            }]
        }

    else:
        return {
            "ok": False,
            "returncode": 1,
            "stdout": "",
            "stderr": "AccessDenied simulado"
        }

    return {
        "ok": True,
        "returncode": 0,
        "stdout": json.dumps(data),
        "stderr": ""
    }


collect_aws(report, mock_command, register_result)

results = {
    r["id"]: r for r in report["resultados"]
}

assert len(results) == 15
print("[OK] Catalogo completo")

assert results["CC-03"]["observado"] == "10.10.0.0/16"
assert results["CC-03"]["evidencia"]
print("[OK] Resultado coincidente")

assert results["CC-01"]["observado"] is False
print("[OK] Incumplimiento detectado")

assert results["CC-02"]["observado"] is None
print("[OK] Permisos insuficientes: pendiente")

assert sum(
    r["observado"] is not None
    for r in results.values()
) == 2

print("[OK] Sin resultados ficticios adicionales")

print("\n5/5 PRUEBAS SUPERADAS")
print("SIMULACION LOCAL - NO ES EVIDENCIA AWS")
