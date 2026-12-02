<?php
require_once __DIR__ . '/security.php';
require_once __DIR__ . '/validation.php';
require_once __DIR__ . '/config.php';

startStoreSession();
validateCsrf();

header('Cache-Control: no-store');

if (empty($_SESSION['carrito'])) {
    header('Location: index.php');
    exit;
}

$conn = getDBConnection();
$cart = $_SESSION['carrito'];
ksort($cart);

function loadItems(mysqli $conn, array $cart, bool $lock): array
{
    $items = [];
    $total = 0;

    $sql = "SELECT id, nombre, precio, stock
            FROM productos WHERE id = ?";

    if ($lock) {
        $sql .= " FOR UPDATE";
    }

    $stmt = $conn->prepare($sql);

    foreach ($cart as $id => $cantidad) {
        if (positiveInt($id) === false ||
            positiveInt($cantidad) === false) {
            throw new DomainException('Carrito invalido.');
        }

        $stmt->bind_param('i', $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();

        if (!$row || $cantidad > (int)$row['stock']) {
            throw new DomainException('Stock insuficiente o producto no disponible.');
        }

        $precio = (int)$row['precio'];
        $subtotal = $precio * $cantidad;
        $total += $subtotal;

        if ($precio < 0 || $total > 2147483647) {
            throw new DomainException('El pedido supera los limites permitidos.');
        }

        $items[] = [
            'id' => (int)$id,
            'nombre' => $row['nombre'],
            'precio' => $precio,
            'cantidad' => (int)$cantidad,
            'subtotal' => $subtotal
        ];
    }

    return [$items, $total];
}

$error = '';
$pedidoId = null;
$total = 0;
$items = [];

try {
    [$items, $total] = loadItems($conn, $cart, false);
} catch (DomainException $e) {
    $error = $e->getMessage();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $error === '') {
    $nombre = postText('nombre', 150);
    $rut = postText('rut', 20);
    $email = postText('email', 150);
    $telefono = postText('telefono', 30);
    $direccion = postText('direccion', 255);

    $digits = preg_replace('/\D/', '', $telefono);

    if ($nombre === '' || $direccion === '' ||
        !validRut($rut) ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) ||
        !preg_match('/^\+?[0-9 ()-]+$/D', $telefono) ||
        strlen($digits) < 8 || strlen($digits) > 15) {
        $error = 'Revise los datos ingresados: nombre, RUT, correo, telefono y direccion.';
    } else {
        $conn->begin_transaction();

        try {
            [$items, $total] = loadItems($conn, $cart, true);

            $stmtCli = $conn->prepare(
                "INSERT INTO clientes
                 (nombre, rut, email, telefono, direccion)
                 VALUES (?, ?, ?, ?, ?)"
            );

            $stmtCli->bind_param(
                'sssss', $nombre, $rut, $email, $telefono, $direccion
            );

            $stmtCli->execute();
            $clienteId = $conn->insert_id;

            $estado = 'Registrado';

            $stmtPed = $conn->prepare(
                "INSERT INTO pedidos (cliente_id, total, estado)
                 VALUES (?, ?, ?)"
            );

            $stmtPed->bind_param('iis', $clienteId, $total, $estado);
            $stmtPed->execute();
            $pedidoId = $conn->insert_id;

            $stmtDet = $conn->prepare(
                "INSERT INTO detalle_pedido
                 (pedido_id, producto_id, cantidad, precio)
                 VALUES (?, ?, ?, ?)"
            );

            $stmtStk = $conn->prepare(
                "UPDATE productos SET stock = stock - ?
                 WHERE id = ? AND stock >= ?"
            );

            foreach ($items as $it) {
                $stmtStk->bind_param(
                    'iii', $it['cantidad'], $it['id'], $it['cantidad']
                );

                $stmtStk->execute();

                if ($stmtStk->affected_rows !== 1) {
                    throw new DomainException('Stock insuficiente.');
                }

                $stmtDet->bind_param(
                    'iiii', $pedidoId, $it['id'],
                    $it['cantidad'], $it['precio']
                );

                $stmtDet->execute();
            }

            $conn->commit();
            $_SESSION['carrito'] = [];

        } catch (Throwable $e) {
            $conn->rollback();
            $pedidoId = null;

            if ($e instanceof DomainException) {
                $error = $e->getMessage();
            } else {
                error_log(
                    'INKA checkout: ' . get_class($e) .
                    ' codigo=' . $e->getCode()
                );

                $error = 'No fue posible registrar el pedido.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Empresa INKA | Finalizar Compra</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
<header>
    <div>
        <h1>EMPRESA INKA</h1>
        <span class="subtitle">Registro de Orden de Compra</span>
    </div>
    <nav>
        <a href="index.php">Catálogo</a>
        <a href="carrito.php">Carrito</a>
        <a href="admin.php">Administración</a>
    </nav>
</header>

<div class="container">
    <?php if ($pedidoId !== null): ?>
        <div class="card">
            <div class="alert alert-success">
                Orden de compra <strong>#<?php echo $pedidoId; ?></strong> registrada exitosamente por un total de <strong>$<?php echo number_format($total, 0, ',', '.'); ?> CLP</strong>.
            </div>
            <a href="index.php" class="btn">Volver al catálogo</a>
        </div>
    <?php else: ?>
        <?php if ($error !== ''): ?>
            <div class="alert alert-error"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>

        <div class="card">
            <h2>Datos Personales y Facturación del Cliente</h2>
            <p style="color:#475569; margin-bottom:1rem;">Total a pagar: <strong>$<?php echo number_format($total, 0, ',', '.'); ?> CLP</strong></p>

            <form method="POST" action="checkout.php">
                <?php csrfField(); ?>
                <div class="form-group">
                    <label for="nombre">Nombre Completo o Razón Social</label>
                    <input type="text" id="nombre" name="nombre" required>
                </div>
                <div class="form-group">
                    <label for="rut">RUT</label>
                    <input type="text" id="rut" name="rut" placeholder="12.345.678-9" required>
                </div>
                <div class="form-group">
                    <label for="email">Correo Electrónico Corporativo</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="form-group">
                    <label for="telefono">Teléfono de Contacto</label>
                    <input type="text" id="telefono" name="telefono" placeholder="+56 9 1234 5678" required>
                </div>
                <div class="form-group">
                    <label for="direccion">Dirección de Despacho / Facturación</label>
                    <input type="text" id="direccion" name="direccion" required>
                </div>
                <button type="submit" class="btn btn-success">Confirmar Pedido</button>
            </form>
        </div>
    <?php endif; ?>
</div>
</body>
</html>
