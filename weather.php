<?php
ini_set('display_errors', 0);
ob_start();
header('Content-Type: application/json');

require_once __DIR__ . '/api-config.php';

$apiKey = API_KEY;
$city   = trim($_GET['city'] ?? '');

function finish($code, $data)
{
    ob_end_clean();
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function apiGet($url)
{
    $context = stream_context_create([
        'http' => ['ignore_errors' => true, 'timeout' => 10]
    ]);
    $body = @file_get_contents($url, false, $context);

    $status = 0;
    if (
        isset($http_response_header[0]) &&
        preg_match('#\s(\d{3})#', $http_response_header[0], $m)
    ) {
        $status = (int) $m[1];
    }

    return [$status, $body === false ? null : json_decode($body, true)];
}

if ($city === '') {
    finish(400, ['error' => 'City is required']);
}

$base  = 'https://api.openweathermap.org/data/2.5/';
$units = '&appid=' . $apiKey . '&units=metric';

[$status, $current] = apiGet($base . 'weather?q=' . urlencode($city) . $units);

if ($status === 404) {
    finish(404, ['error' => 'City not found']);
}
if ($status !== 200 || !$current) {
    finish(502, ['error' => 'Weather service error']);
}

if (isset($_GET['lite'])) {
    finish(200, ['current' => $current]);
}

$coords = '?lat=' . $current['coord']['lat'] . '&lon=' . $current['coord']['lon'];

[$fStatus, $forecast] = apiGet($base . 'forecast' . $coords . $units);
[$aStatus, $air]      = apiGet($base . 'air_pollution' . $coords . '&appid=' . $apiKey);

finish(200, [
    'current'  => $current,
    'forecast' => $fStatus === 200 ? $forecast : null,
    'air'      => $aStatus === 200 ? $air : null
]);
