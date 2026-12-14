<?php
declare(strict_types=1);

header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');
header('X-Auth-Mode: local');
$scriptPath = parse_url($_SERVER['SCRIPT_NAME'] ?? '/api/career.php', PHP_URL_PATH) ?: '/api/career.php';
header('X-Auth-SignIn: ' . $scriptPath . '?action=signin');
header('X-Auth-SignOut: ' . $scriptPath . '?action=signout');
header('Vary: Cookie');

const MAX_SAVE_BYTES = 56000;
const COOKIE_NAME = 'afterhours_local_account';
const KEY_PATTERN = '/^afterhours-(?:nysc-v1(?:-(?:amina|tunde))?|after-service-v1|abuja-city-1-(?:amina|tunde)(?:-first-week-[a-z0-9-]+)?)$/';

function json_response(array $payload, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function safe_return_path(string $raw): string {
    if ($raw === '' || $raw[0] !== '/' || str_starts_with($raw, '//')) {
        $dir = rtrim(str_replace('\\', '/', dirname(dirname($GLOBALS['scriptPath'] ?? '/'))), '/');
        return ($dir === '' ? '' : $dir) . '/';
    }
    return $raw;
}

function valid_saves($entries): bool {
    if (!is_array($entries)) return false;
    $count = 0;
    foreach ($entries as $k => $v) {
        if (!is_string($k) || !preg_match(KEY_PATTERN, $k) || !is_string($v)) return false;
        json_decode($v, true);
        if (json_last_error() !== JSON_ERROR_NONE) return false;
        $count++;
    }
    return $count <= 40 && strlen(json_encode($entries)) <= MAX_SAVE_BYTES - 1024;
}

$action = $_GET['action'] ?? '';
if ($action === 'signin') {
    setcookie(COOKIE_NAME, 'local-player', [
        'expires' => time() + 86400 * 180,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    $to = safe_return_path($_GET['return_to'] ?? '');
    header('Location: ' . $to, true, 302);
    exit;
}
if ($action === 'signout') {
    setcookie(COOKIE_NAME, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    $to = safe_return_path($_GET['return_to'] ?? '');
    header('Location: ' . $to, true, 302);
    exit;
}

$user = $_COOKIE[COOKIE_NAME] ?? '';
if ($user === '' || !preg_match('/^[a-z0-9_-]{3,48}$/i', $user)) {
    json_response(['error' => 'Sign in required'], 401);
}

$accountId = hash('sha256', $user);
$dataDir = __DIR__ . DIRECTORY_SEPARATOR . '.data';
if (!is_dir($dataDir) && !@mkdir($dataDir, 0750, true)) {
    json_response(['error' => 'Save storage unavailable'], 503);
}
$saveFile = $dataDir . DIRECTORY_SEPARATOR . $accountId . '.json';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET') {
    $record = ['revision' => 0, 'entries' => new stdClass()];
    if (is_file($saveFile)) {
        $raw = @file_get_contents($saveFile);
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($decoded) && isset($decoded['revision'], $decoded['entries'])) {
            $record = [
                'revision' => (int)$decoded['revision'],
                'entries' => empty($decoded['entries']) ? new stdClass() : $decoded['entries'],
            ];
        }
    }
    json_response(['account' => $accountId, 'revision' => $record['revision'], 'entries' => $record['entries']]);
}

if ($method !== 'PUT') {
    json_response(['error' => 'Method not allowed'], 405);
}

$host = $_SERVER['HTTP_HOST'] ?? '';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST) . (parse_url($origin, PHP_URL_PORT) ? ':' . parse_url($origin, PHP_URL_PORT) : '');
    if ($originHost !== $host) {
        json_response(['error' => 'Same-origin JSON required'], 403);
    }
}
$ct = $_SERVER['CONTENT_TYPE'] ?? '';
if (!preg_match('/^application\/json(?:;|$)/i', $ct)) {
    json_response(['error' => 'Same-origin JSON required'], 403);
}

$rawBody = file_get_contents('php://input', false, null, 0, MAX_SAVE_BYTES + 1);
if (!is_string($rawBody) || strlen($rawBody) > MAX_SAVE_BYTES) {
    json_response(['error' => 'Save exceeds limit'], 413);
}
$data = json_decode($rawBody, true);
if (!is_array($data) || !isset($data['revision']) || !is_int($data['revision']) || $data['revision'] < 0 || !array_key_exists('entries', $data) || !valid_saves($data['entries'])) {
    json_response(['error' => 'Invalid save'], 400);
}

$fp = @fopen($saveFile, 'c+');
if (!$fp || !flock($fp, LOCK_EX)) {
    json_response(['error' => 'Save storage busy'], 503);
}
$currentRaw = stream_get_contents($fp);
$current = is_string($currentRaw) && $currentRaw !== '' ? json_decode($currentRaw, true) : null;
$curRev = is_array($current) && isset($current['revision']) ? (int)$current['revision'] : 0;
$curEntries = is_array($current) && isset($current['entries']) ? $current['entries'] : [];

if ($curRev !== $data['revision']) {
    flock($fp, LOCK_UN);
    fclose($fp);
    json_response(['revision' => $curRev, 'entries' => empty($curEntries) ? new stdClass() : $curEntries], 409);
}

$nextRev = $curRev + 1;
$nextRecord = json_encode(['revision' => $nextRev, 'entries' => $data['entries']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
ftruncate($fp, 0);
rewind($fp);
fwrite($fp, $nextRecord);
fflush($fp);
flock($fp, LOCK_UN);
fclose($fp);

json_response(['revision' => $nextRev]);
