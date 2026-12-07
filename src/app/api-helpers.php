<?php
declare(strict_types=1);

/**
 * Shared helpers for the PHP endpoints (currently sendMail.php).
 * Deployed next to them in the webroot; produces no output when requested directly.
 */

const RATE_LIMIT_DIR = __DIR__ . '/rate-limit-data';

function loadConfig(): array
{
    $configFile = __DIR__ . '/config.php';
    if (!is_file($configFile)) {
        error_log('config.php is missing');
        respondJson(500, ['error' => 'Server misconfigured']);
    }
    return require $configFile;
}

function respondJson(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload);
    exit;
}

/**
 * Allows only POST requests from whitelisted origins and answers CORS preflights.
 * Browsers always send an Origin header on POST, so a missing one means a non-browser client.
 */
function guardRequest(array $allowedOrigins): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (!in_array($origin, $allowedOrigins, true)) {
        respondJson(403, ['error' => 'Forbidden']);
    }

    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');

    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if ($method === 'OPTIONS') {
        header('Access-Control-Allow-Methods: POST');
        header('Access-Control-Allow-Headers: Content-Type');
        http_response_code(204);
        exit;
    }
    if ($method !== 'POST') {
        header('Allow: POST, OPTIONS');
        respondJson(405, ['error' => 'Method not allowed']);
    }
}

function readJsonBody(int $maxBytes): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || strlen($raw) > $maxBytes) {
        respondJson(413, ['error' => 'Payload too large']);
    }

    $data = json_decode($raw, true);
    if (!is_array($data)) {
        respondJson(400, ['error' => 'Invalid JSON']);
    }
    return $data;
}

/**
 * Records one request for the client and returns false once the limit is reached.
 * IPs are stored only as salted hashes, so the state file holds no personal data in clear text.
 */
function consumeRateLimit(string $bucket, int $maxRequests, int $windowSeconds, string $salt): bool
{
    ensureRateLimitDir();

    $handle = fopen(RATE_LIMIT_DIR . "/$bucket.json", 'c+');
    if ($handle === false) {
        error_log("Rate limit file for '$bucket' not writable");
        respondJson(500, ['error' => 'Server error']);
    }

    // Exclusive lock: parallel requests would otherwise overwrite each other's entries
    flock($handle, LOCK_EX);

    $now = time();
    $clientKey = hash('sha256', $salt . ($_SERVER['REMOTE_ADDR'] ?? ''));
    $entries = json_decode(stream_get_contents($handle) ?: '[]', true);
    $entries = is_array($entries) ? $entries : [];

    $entries = array_values(array_filter(
        $entries,
        fn($entry) => is_array($entry) && ($entry['time'] ?? 0) > $now - $windowSeconds
    ));
    $clientRequests = count(array_filter(
        $entries,
        fn($entry) => ($entry['client'] ?? '') === $clientKey
    ));

    $allowed = $clientRequests < $maxRequests;
    if ($allowed) {
        $entries[] = ['client' => $clientKey, 'time' => $now];
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, json_encode($entries));
    }

    flock($handle, LOCK_UN);
    fclose($handle);
    return $allowed;
}

function ensureRateLimitDir(): void
{
    $htaccess = RATE_LIMIT_DIR . '/.htaccess';
    if (is_file($htaccess)) {
        return;
    }
    if (!is_dir(RATE_LIMIT_DIR)) {
        mkdir(RATE_LIMIT_DIR, 0700, true);
    }
    file_put_contents(
        $htaccess,
        "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n"
        . "<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n"
    );
}
