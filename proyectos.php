<?php

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$id = $_GET['id'] ?? null;
if ($id !== null && (!is_string($id) || !preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i', $id))) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid project ID']);
    exit;
}

$include = $id === null
    ? 'field_portada_principal,field_categoria'
    : 'field_portada_principal,field_categoria,field_programas_usados,field_img_referencia,field_img_bocetos,field_img_procesos,field_img_resultado_final';
$url = 'https://nathnatss.com/cms/jsonapi/node/proyectos' . ($id === null ? '' : '/' . $id)
    . '?include=' . rawurlencode($include);

$ch = curl_init();

curl_setopt_array($ch, [
    CURLOPT_URL => $url,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 30,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_HTTPHEADER => [
        'Accept: application/vnd.api+json'
    ]
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);

curl_close($ch);

if ($response === false) {
    http_response_code(502);
    echo json_encode([
        'error' => 'Error consultando el API de Drupal',
        'detalle' => $error
    ]);
    exit;
}

if ($httpCode !== 200) {
    http_response_code($httpCode >= 400 ? $httpCode : 502);
    echo json_encode([
        'error' => 'Drupal devolvió un error',
        'codigo' => $httpCode,
        'respuesta' => json_decode($response, true)
    ]);
    exit;
}

echo $response;
