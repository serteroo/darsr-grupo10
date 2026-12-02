<?php
declare(strict_types=1);

function positiveInt($value, int $max = 2147483647)
{
    return filter_var($value, FILTER_VALIDATE_INT, [
        'options' => [
            'min_range' => 1,
            'max_range' => $max
        ]
    ]);
}

function postText(string $key, int $max): string
{
    $value = $_POST[$key] ?? '';

    if (!is_string($value)) {
        return '';
    }

    $value = trim($value);

    if (!preg_match('/\A.{1,' . $max . '}\z/us', $value) ||
        preg_match('/[\x00-\x1F\x7F]/', $value)) {
        return '';
    }

    return $value;
}

function validRut(string $rut): bool
{
    $rut = strtoupper(str_replace('.', '', $rut));

    if (!preg_match('/^([0-9]{1,8})-([0-9K])$/D', $rut, $m)) {
        return false;
    }

    if ((int)$m[1] === 0) {
        return false;
    }

    $sum = 0;
    $factor = 2;

    for ($i = strlen($m[1]) - 1; $i >= 0; $i--) {
        $sum += (int)$m[1][$i] * $factor;
        $factor = $factor === 7 ? 2 : $factor + 1;
    }

    $dv = 11 - ($sum % 11);
    $expected = $dv === 11 ? '0' : ($dv === 10 ? 'K' : (string)$dv);

    return $expected === $m[2];
}
