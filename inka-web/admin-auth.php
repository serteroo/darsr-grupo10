<?php
declare(strict_types=1);
require_once __DIR__ . '/rate-limit.php';

function requireAdmin(): void
{
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');

    session_name('INKAADMIN');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict'
    ]);

    session_start();

    header('Cache-Control: no-store');

    if (empty($_SESSION['admin_csrf'])) {
        $_SESSION['admin_csrf'] = bin2hex(random_bytes(32));
    }

    $error = '';

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $token = $_POST['csrf'] ?? '';

        if (!is_string($token) ||
            !hash_equals($_SESSION['admin_csrf'], $token)) {
            http_response_code(403);
            exit('Solicitud no autorizada.');
        }

        if (($_POST['action'] ?? '') === 'logout') {
            $_SESSION = [];
            session_destroy();
            header('Location: admin.php', true, 303);
            exit;
        }

        $path = getenv('INKA_ADMIN_CONFIG_PATH') ?: '/etc/inka/admin.json';

        if (!is_readable($path)) {
            http_response_code(503);
            exit('Servicio no disponible.');
        }

        $config = json_decode(file_get_contents($path), true);

        if (!is_array($config) ||
            !is_string($config['username'] ?? null) ||
            !is_string($config['password_hash'] ?? null)) {
            http_response_code(503);
            exit('Servicio no disponible.');
        }

        if (!adminRateLimit()) {
            http_response_code(429);
            exit("Demasiados intentos. Intente mas tarde.");
        }

        $user = $_POST['username'] ?? '';
        $pass = $_POST['password'] ?? '';

        $valid = is_string($user) &&
                 is_string($pass) &&
                 strlen($pass) <= 1024 &&
                 password_verify($pass, $config['password_hash']) &&
                 hash_equals($config['username'], $user);

        if (!adminRateLimit($valid)) {
            http_response_code(429);
            exit("Demasiados intentos. Intente mas tarde.");
        }

        if ($valid) {
            session_regenerate_id(true);
            $_SESSION['admin_authenticated'] = true;
            $_SESSION['admin_last_activity'] = time();
            $_SESSION['admin_csrf'] = bin2hex(random_bytes(32));

            header('Location: admin.php', true, 303);
            exit;
        }

        usleep(500000);
        $error = 'Credenciales incorrectas.';
    }

    if (!empty($_SESSION['admin_authenticated']) &&
        time() - ($_SESSION['admin_last_activity'] ?? 0) < 900) {
        $_SESSION['admin_last_activity'] = time();
        return;
    }

    unset($_SESSION['admin_authenticated']);
    unset($_SESSION['admin_last_activity']);

    http_response_code(401);
    ?>
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>INKA | Acceso administrativo</title>
        <link rel="stylesheet" href="styles.css">
    </head>
    <body>
        <header><h1>EMPRESA INKA</h1></header>
        <div class="container">
            <div class="card">
                <h2>Acceso administrativo</h2>
                <p>Ingrese sus credenciales autorizadas.</p>
                <p><?= htmlspecialchars($error) ?></p>

                <form method="POST" action="admin.php">
                    <input type="hidden" name="csrf"
                        value="<?= htmlspecialchars($_SESSION['admin_csrf']) ?>">

                    <label>Usuario</label>
                    <input type="text" name="username"
                        autocomplete="username" required>

                    <label>Contraseña</label>
                    <input type="password" name="password"
                        autocomplete="current-password" required>

                    <button type="submit" class="btn">Ingresar</button>
                </form>
                <a href="index.php">Volver al catálogo</a>
            </div>
        </div>
    </body>
    </html>
    <?php
    exit;
}

function adminLogoutForm(): void
{
    ?>
    <form method="POST" action="admin.php">
        <input type="hidden" name="action" value="logout">
        <input type="hidden" name="csrf"
            value="<?= htmlspecialchars($_SESSION['admin_csrf']) ?>">
        <button type="submit" class="btn">Cerrar sesión</button>
    </form>
    <?php
}
