<?php
// Copy to config.php (gitignored) and fill in real values. Never commit config.php.
return [
    'allowed_origins' => [
        'https://marcopalummieri.de',
        'https://www.marcopalummieri.de',
        // 'http://localhost:4200', // only for local testing against the live PHP
    ],

    // Random string, e.g. `openssl rand -hex 32`. Used to hash client IPs for rate limiting.
    'ip_hash_salt' => 'CHANGE_ME',

    'mail_recipient' => 'info@marcopalummieri.de',
    'mail_from' => 'noreply@marcopalummieri.de',
];
