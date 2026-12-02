<?php
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

function getDBConnection(): mysqli
{
    $path = getenv('INKA_CONFIG_PATH') ?: '/etc/inka/database.json';

    if (!is_readable($path)) {
        throw new RuntimeException('Configuracion no disponible.');
    }

    $config = json_decode(
        file_get_contents($path),
        true,
        512,
        JSON_THROW_ON_ERROR
    );

    foreach (['host', 'user', 'password', 'database'] as $key) {
        if (!isset($config[$key]) ||
            !is_string($config[$key]) ||
            $config[$key] === '') {
            throw new RuntimeException('Configuracion incompleta.');
        }
    }

    $conn = new mysqli(
        $config['host'],
        $config['user'],
        $config['password'],
        $config['database'],
        3306
    );

    $conn->set_charset('utf8mb4');

    return $conn;
}

ini_set('zend.exception_ignore_args', '1');

set_exception_handler(function (Throwable $e): void {
    error_log(
        'INKA error: ' . get_class($e) .
        ' codigo=' . $e->getCode()
    );

    http_response_code(500);
    echo 'Servicio temporalmente no disponible.';
});
