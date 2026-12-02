<?php
declare(strict_types=1);

function adminRateLimit(?bool $valid = null): bool
{
    $config = getenv('INKA_ADMIN_CONFIG_PATH')
        ?: '/etc/inka/admin.json';

    $directory = dirname($config) . '/rate-limit';

    if (!is_dir($directory) &&
        !@mkdir($directory, 0700, true) &&
        !is_dir($directory)) {
        http_response_code(503);
        exit('Servicio no disponible.');
    }

    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $file = $directory . '/' . hash('sha256', $ip) . '.json';

    $fp = @fopen($file, 'c+');

    if (!$fp || !flock($fp, LOCK_EX)) {
        http_response_code(503);
        exit('Servicio no disponible.');
    }

    try {
        $now = time();
        $raw = stream_get_contents($fp);
        $data = json_decode($raw, true);

        if (!is_array($data) ||
            ($data['expires'] ?? 0) <= $now) {
            $data = [
                'attempts' => 0,
                'expires' => $now + 900
            ];
        }

        if ($data['attempts'] >= 5) {
            header('Retry-After: ' .
                max(1, $data['expires'] - $now));
            return false;
        }

        if ($valid === true) {
            $data = [
                'attempts' => 0,
                'expires' => $now + 900
            ];
        } elseif ($valid === false) {
            $data['attempts']++;

            if ($data['attempts'] >= 5) {
                $data['expires'] = $now + 900;
            }
        }

        rewind($fp);
        $encoded = json_encode($data);

        if (!ftruncate($fp, 0) ||
            fwrite($fp, $encoded) !== strlen($encoded) ||
            !fflush($fp)) {
            http_response_code(503);
            exit('Servicio no disponible.');
        }

        return true;

    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}
