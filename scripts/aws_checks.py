import json
from pathlib import Path


CONFIG_FILE = Path(__file__).resolve().parent / "aws-config-grupo10.json"


def load_config():
    with CONFIG_FILE.open(encoding="utf-8") as file:
        config = json.load(file)

    if config["grupo"] != 10:
        raise ValueError("Configuracion de grupo incorrecta.")

    return config


def collect_aws(report, run_command, register_result):
    cfg = load_config()
    region = cfg["region"]

    def query(*args):
        command = [
            "aws", *args,
            "--region", region,
            "--output", "json",
            "--no-cli-pager",
            "--cli-connect-timeout", "10",
            "--cli-read-timeout", "15"
        ]

        result = run_command(command, timeout=45)

        if not result["ok"]:
            raise RuntimeError("Consulta AWS no disponible")

        return json.loads(result["stdout"])

    def check(rule_id, function):
        try:
            observed, evidence = function()

            register_result(
                report, rule_id, observed, evidence
            )

            status = (
                "PENDIENTE" if observed is None
                else "OBSERVADO"
            )

            print(f"[{status}] {rule_id}: {observed}")

        except Exception as error:
            print(
                f"[PENDIENTE] {rule_id}: "
                f"{type(error).__name__}"
            )

    try:
        identity = query("sts", "get-caller-identity")
        account_id = identity["Account"]

        print("[OK] Sesion AWS autenticada")

    except Exception:
        print("[PENDIENTE] Credenciales AWS no disponibles")
        return

    def root_mfa():
        data = query("iam", "get-account-summary")
        value = data["SummaryMap"]["AccountMFAEnabled"]

        return bool(value), (
            f"AWS IAM get-account-summary: "
            f"AccountMFAEnabled={value}"
        )

    def iam_mfa():
        users = query("iam", "list-users")["Users"]

        if not users:
            return None, "Sin usuarios IAM enumerados"

        enabled = []

        for user in users:
            devices = query(
                "iam", "list-mfa-devices",
                "--user-name", user["UserName"]
            )["MFADevices"]

            enabled.append(bool(devices))

        return all(enabled), (
            f"Usuarios IAM: {len(users)}; "
            f"con MFA: {sum(enabled)}"
        )

    def vpc():
        items = query(
            "ec2", "describe-vpcs",
            "--vpc-ids", cfg["vpc_id"]
        )["Vpcs"]

        item = items[0]

        return item["CidrBlock"], (
            f"AWS EC2 describe-vpcs: "
            f"{item['VpcId']}; "
            f"CIDR={item['CidrBlock']}"
        )

    def subnet(key):
        items = query(
            "ec2", "describe-subnets",
            "--subnet-ids", cfg[key]
        )["Subnets"]

        item = items[0]

        if item["VpcId"] != cfg["vpc_id"]:
            raise ValueError("VPC inesperada")

        return item["CidrBlock"], (
            f"AWS EC2 describe-subnets: "
            f"{item['SubnetId']}; "
            f"CIDR={item['CidrBlock']}; "
            f"MapPublicIpOnLaunch="
            f"{item['MapPublicIpOnLaunch']}"
        )

    def instances():
        data = query(
            "ec2", "describe-instances",
            "--instance-ids",
            cfg["web_instance_id"],
            cfg["db_instance_id"]
        )

        items = {
            i["InstanceId"]: i
            for r in data["Reservations"]
            for i in r["Instances"]
        }

        for key in ["web_instance_id", "db_instance_id"]:
            if items[cfg[key]]["VpcId"] != cfg["vpc_id"]:
                raise ValueError("VPC inesperada")

        return items

    def db_public_ip():
        db = instances()[cfg["db_instance_id"]]

        public = bool(db.get("PublicIpAddress"))

        for interface in db["NetworkInterfaces"]:
            public |= bool(
                interface.get("Association", {})
                .get("PublicIp")
            )

            for address in interface.get(
                "PrivateIpAddresses", []
            ):
                public |= bool(
                    address.get("Association", {})
                    .get("PublicIp")
                )

        state = db["State"]["Name"]

        if state != "running" and not public:
            return None, (
                "Instancia detenida; ausencia de IP "
                "publica pendiente de confirmar en ejecucion"
            )

        return public, (
            f"AWS EC2 describe-instances: "
            f"IP publica presente={public}; estado={state}"
        )

    def attached_groups(instance):
        return {
            group["GroupId"]
            for interface in instance["NetworkInterfaces"]
            for group in interface["Groups"]
        }

    def security_groups(ids):
        if not ids:
            raise ValueError("Sin grupos identificados")

        items = query(
            "ec2", "describe-security-groups",
            "--group-ids", *sorted(ids)
        )["SecurityGroups"]

        if {g["GroupId"] for g in items} != ids:
            raise ValueError("Grupos incompletos")

        return items

    def includes_port(rule, port):
        protocol = rule["IpProtocol"]

        return (
            protocol == "-1" or
            (
                protocol in ("tcp", "6") and
                rule["FromPort"] <= port <= rule["ToPort"]
            )
        )

    def ssh_exposed():
        items = instances()

        ids = set()

        for item in items.values():
            ids.update(attached_groups(item))

        groups = security_groups(ids)

        exposed = False

        for group in groups:
            for rule in group["IpPermissions"]:
                if includes_port(rule, 22):
                    exposed |= any(
                        r["CidrIp"] == "0.0.0.0/0"
                        for r in rule.get("IpRanges", [])
                    )

                    exposed |= any(
                        r["CidrIpv6"] == "::/0"
                        for r in rule.get("Ipv6Ranges", [])
                    )

                    if rule.get("PrefixListIds"):
                        return None, (
                            "Lista de prefijos SSH "
                            "requiere revision adicional"
                        )

        return exposed, (
            f"Reglas SSH IPv4/IPv6 en {len(groups)} SG; "
            f"apertura universal={exposed}"
        )

    def db_restricted():
        items = instances()

        db = items[cfg["db_instance_id"]]
        web = items[cfg["web_instance_id"]]

        if cfg["web_security_group"] not in attached_groups(web):
            return False, "SG WEB no asociado a instancia WEB"

        groups = security_groups(attached_groups(db))

        sources = set()
        unexpected = False

        for group in groups:
            for rule in group["IpPermissions"]:
                if includes_port(rule, 3306):
                    unexpected |= bool(
                        rule.get("IpRanges") or
                        rule.get("Ipv6Ranges") or
                        rule.get("PrefixListIds")
                    )

                    sources.update(
                        pair["GroupId"]
                        for pair in rule.get(
                            "UserIdGroupPairs", []
                        )
                    )

        valid = (
            not unexpected and
            sources == {cfg["web_security_group"]}
        )

        return valid, (
            f"Reglas TCP 3306 en {len(groups)} SG; "
            f"origenes SG={sorted(sources)}; "
            f"otros origenes={unexpected}"
        )

    def encrypted_ebs():
        items = instances()

        volume_ids = {
            mapping["Ebs"]["VolumeId"]
            for item in items.values()
            for mapping in item["BlockDeviceMappings"]
            if "Ebs" in mapping
        }

        if not volume_ids:
            raise ValueError("Sin volumenes identificados")

        if any(
            not any("Ebs" in m for m in i["BlockDeviceMappings"])
            for i in items.values()
        ):
            raise ValueError("Instancia sin EBS identificado")

        volumes = query(
            "ec2", "describe-volumes",
            "--volume-ids", *sorted(volume_ids)
        )["Volumes"]

        if {v["VolumeId"] for v in volumes} != volume_ids:
            raise ValueError("Inventario EBS incompleto")

        encrypted = all(v["Encrypted"] for v in volumes)

        return encrypted, (
            f"Volumenes EBS: {len(volumes)}; "
            f"cifrados: "
            f"{sum(v['Encrypted'] for v in volumes)}"
        )

    def cloudtrail():
        trails = query(
            "cloudtrail", "describe-trails",
            "--include-shadow-trails"
        )["trailList"]

        if not trails:
            return False, (
                f"Sin trails visibles en {region}"
            )

        active = []

        for trail in trails:
            data = query(
                "cloudtrail", "get-trail-status",
                "--name", trail["TrailARN"]
            )

            active.append(data["IsLogging"])

        return any(active), (
            f"Trails visibles: {len(trails)}; "
            f"registrando: {sum(active)}"
        )

    def budgets():
        data = query(
            "budgets", "describe-budgets",
            "--account-id", account_id
        )

        budgets_list = data.get("Budgets")

        if not isinstance(budgets_list, list):
            return None, "Respuesta Budgets no concluyente"

        notifications = 0
        configured = 0

        for budget in budgets_list:
            args = [
                "--account-id", account_id,
                "--budget-name", budget["BudgetName"]
            ]

            items = query(
                "budgets", "describe-notifications-for-budget",
                *args
            )["Notifications"]

            notifications += len(items)

            for item in items:
                subscribers = query(
                    "budgets",
                    "describe-subscribers-for-notification",
                    *args,
                    "--notification",
                    json.dumps(item)
                )["Subscribers"]

                if subscribers:
                    configured += 1

        return configured > 0, (
            f"Presupuestos: {len(budgets_list)}; "
            f"notificaciones: {notifications}; "
            f"con destinatarios: {configured}"
        )

    checks = [
        ("CC-01", root_mfa),
        ("CC-02", iam_mfa),
        ("CC-03", vpc),
        ("CC-04", lambda: subnet("web_subnet_id")),
        ("CC-05", lambda: subnet("db_subnet_id")),
        ("CC-06", db_public_ip),
        ("CC-07", ssh_exposed),
        ("CC-08", db_restricted),
        ("CC-11", encrypted_ebs),
        ("CC-12", cloudtrail),
        ("CC-13", budgets)
    ]

    for rule_id, function in checks:
        check(rule_id, function)
