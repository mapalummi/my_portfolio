<?php
declare(strict_types=1);

require __DIR__ . '/api-helpers.php';

const MAIL_MAX_REQUESTS = 3;
const MAIL_WINDOW_SECONDS = 3600;
const MAIL_MAX_BODY_BYTES = 16384;
const NAME_MAX_LENGTH = 100;
const MESSAGE_MAX_LENGTH = 5000;

$config = loadConfig();
guardRequest($config['allowed_origins']);

$payload = readJsonBody(MAIL_MAX_BODY_BYTES);

// Honeypot: hidden field only bots fill in. Pretend success so they don't adapt.
if (trim((string) ($payload['website'] ?? '')) !== '') {
    respondJson(200, ['success' => true]);
}

$name = trim((string) ($payload['name'] ?? ''));
$email = trim((string) ($payload['email'] ?? ''));
$message = trim((string) ($payload['message'] ?? ''));
$privacyAccepted = ($payload['privacyAccepted'] ?? false) === true;

$isValid = $name !== ''
    && mb_strlen($name) <= NAME_MAX_LENGTH
    // Line breaks in header values would allow injecting extra mail headers
    && !preg_match('/[\r\n]/', $name)
    && filter_var($email, FILTER_VALIDATE_EMAIL) !== false
    && $message !== ''
    && mb_strlen($message) <= MESSAGE_MAX_LENGTH
    && $privacyAccepted;

if (!$isValid) {
    respondJson(400, ['error' => 'Invalid input']);
}

if (!consumeRateLimit('mail', MAIL_MAX_REQUESTS, MAIL_WINDOW_SECONDS, $config['ip_hash_salt'])) {
    respondJson(429, ['error' => 'Rate limit reached']);
}

// Plain text instead of HTML: user input can't inject markup into the inbox
$subject = mb_encode_mimeheader("Kontaktanfrage von $name", 'UTF-8');
$body = "Name: $name\nE-Mail: $email\n\n$message\n";
$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'From: ' . $config['mail_from'],
    "Reply-To: $email",
]);

if (!mail($config['mail_recipient'], $subject, $body, $headers)) {
    error_log('sendMail: mail() failed');
    respondJson(500, ['error' => 'Mail could not be sent']);
}

respondJson(200, ['success' => true]);
