<?php
// Lead pipeline for the static site on Hostinger shared hosting (no Node): replaces the old Astro API routes.
// validate → spam checks (honeypot, rate limit, Turnstile) → staff email → traveller confirmation → optional webhook.
// Secrets live OUTSIDE the web root in paradise-config.php (copy of paradise-config.sample.php), next to public_html.
// Responses mirror what src/scripts/forms.ts expects: JSON {ok, redirect} / {ok:false, message, fieldErrors}.

declare(strict_types=1);

// API failures must never expose PHP warnings, filesystem paths or configuration values.
ini_set('display_errors', '0');

const SITE_NAME = 'Paradise Travels';
const LEGAL_NAME = 'Paradise Travels (Pvt) Ltd';
const SITE_PHONE = '+94 77 393 9989';
const SITE_EMAIL = 'hello@paradisetravels.lk';
const SITE_ADDRESS = 'No. 08, Old Kottawa Road, Mirihana, Nugegoda 10250, Sri Lanka';
const WHATSAPP = 'https://wa.me/94773939989';

function pt_config(): array
{
    static $cfg = null;
    if ($cfg !== null) return $cfg;
    $defaults = [
        'mail_to' => SITE_EMAIL,
        'mail_from' => SITE_EMAIL,
        'mail_from_name' => SITE_NAME,
        'turnstile_secret' => '',
        'lead_webhook_url' => '',
        'trusted_proxy_cidrs' => null,
    ];
    // Preferred: one level above public_html. Fallback for hosts whose open_basedir stops PHP reading there:
    // public_html/api/paradise-config.php (blocked from the web by .htaccess, and it prints nothing if run).
    $cfg = $defaults;
    foreach ([dirname(__DIR__, 2) . '/paradise-config.php', __DIR__ . '/paradise-config.php'] as $file) {
        if (@is_file($file)) {
            $cfg = array_merge($defaults, (array) require $file);
            break;
        }
    }
    return $cfg;
}

function pt_wants_json(): bool
{
    return str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
}

function pt_esc($s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function pt_layout(string $title, string $body): string
{
    return '<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#F6F8FC;padding:24px;font:15px/1.6 Arial,sans-serif;color:#0b1730">'
        . '<div style="max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden">'
        . '<div style="background:#0a1f44;color:#fff;padding:20px 24px;font:700 20px Georgia,serif;border-bottom:3px solid #d9a94a">' . pt_esc(SITE_NAME) . '</div>'
        . '<div style="padding:24px"><h1 style="font:600 22px Georgia,serif;margin:0 0 16px">' . pt_esc($title) . '</h1>' . $body . '</div>'
        . '<div style="padding:16px 24px;background:#EAF0F9;font-size:12px;color:#4d5b75">' . pt_esc(LEGAL_NAME . ' · ' . SITE_ADDRESS . ' · ' . SITE_PHONE) . '</div>'
        . '</div></body></html>';
}

function pt_respond(int $status, array $json, ?string $redirect = null, string $html = ''): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (pt_wants_json()) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($json, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    } elseif ($redirect) {
        http_response_code(303);
        header('Location: ' . $redirect);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo $html;
    }
    exit;
}

function pt_error(int $status, string $message, array $fieldErrors = []): never
{
    $list = '';
    foreach ($fieldErrors as $e) $list .= '<li>' . pt_esc($e) . '</li>';
    $html = pt_layout(
        'We could not send your request',
        '<p>' . pt_esc($message) . '</p>' . ($list ? "<ul>$list</ul>" : '')
            . '<p><a href="javascript:history.back()">Go back and try again</a> or WhatsApp us on ' . pt_esc(SITE_PHONE) . '.</p>'
    );
    pt_respond($status, ['ok' => false, 'message' => $message, 'fieldErrors' => (object) $fieldErrors], null, $html);
}

function pt_success(string $kind, string $lang): never
{
    $location = ($lang === 'ko' ? '/ko' : '') . '/thank-you?type=' . rawurlencode($kind);
    pt_respond(200, ['ok' => true, 'redirect' => $location], $location);
}

/** Only trust a visitor-IP header when the connecting peer is a verified proxy. */
function pt_in_cidr(string $ip, string $cidr): bool
{
    $parts = explode('/', $cidr, 2);
    $address = @inet_pton($ip); $network = @inet_pton($parts[0]);
    if ($address === false || $network === false || strlen($address) !== strlen($network)) return false;
    if (isset($parts[1]) && !ctype_digit($parts[1])) return false;
    $bits = isset($parts[1]) && ctype_digit($parts[1]) ? (int) $parts[1] : strlen($network) * 8;
    if ($bits < 0 || $bits > strlen($network) * 8) return false;
    $whole = intdiv($bits, 8); $remaining = $bits % 8;
    return substr($address, 0, $whole) === substr($network, 0, $whole)
        && (!$remaining || ((ord($address[$whole]) ^ ord($network[$whole])) & (255 << (8 - $remaining))) === 0);
}

function pt_client_ip(): string
{
    $peer = $_SERVER['REMOTE_ADDR'] ?? '';
    if (!filter_var($peer, FILTER_VALIDATE_IP)) throw new RuntimeException('Invalid client address');
    // https://www.cloudflare.com/ips-v4 and /ips-v6, checked 9 November 2026.
    // No runtime IP-list service is called.
    $cloudflare = ['173.245.48.0/20','103.21.244.0/22','103.22.200.0/22','103.31.4.0/22','141.101.64.0/18','108.162.192.0/18','190.93.240.0/20','188.114.96.0/20','197.234.240.0/22','198.41.128.0/17','162.158.0.0/15','104.16.0.0/13','104.24.0.0/14','172.64.0.0/13','131.0.72.0/22','2400:cb00::/32','2606:4700::/32','2803:f800::/32','2405:b500::/32','2405:8100::/32','2a06:98c0::/29','2c0f:f248::/32'];
    $trusted = pt_config()['trusted_proxy_cidrs'] ?? $cloudflare;
    if (!is_array($trusted)) throw new RuntimeException('Invalid proxy configuration');
    $visitor = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '';
    if (filter_var($visitor, FILTER_VALIDATE_IP)) foreach ($trusted as $range) {
        if (is_string($range) && pt_in_cidr($peer, $range)) return $visitor;
    }
    return $peer;
}

function pt_local_request(): bool
{
    $host = strtolower(trim((string) (parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST) ?? ''), '[]'));
    return in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1','::1'], true) && in_array($host, ['localhost','127.0.0.1','::1'], true);
}

function pt_allowed_origin(string $url): bool
{
    $parts = parse_url($url);
    if (!$parts || isset($parts['user']) || isset($parts['pass'])) return false;
    $host = strtolower($parts['host'] ?? ''); $scheme = strtolower($parts['scheme'] ?? '');
    if ($scheme === 'https' && in_array($host, ['paradisetravels.lk','www.paradisetravels.lk'], true) && (!isset($parts['port']) || $parts['port'] === 443)) return true;
    return pt_local_request() && $scheme === 'http' && in_array(trim($host,'[]'), ['localhost','127.0.0.1','::1'], true);
}

function pt_request_guard(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); pt_error(405, 'Please use the form on our website.'); }
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 65536) pt_error(413, 'The request is too large. Please shorten your message.');
    $type = strtolower(explode(';', $_SERVER['CONTENT_TYPE'] ?? 'application/x-www-form-urlencoded')[0]);
    if (!in_array($type, ['application/x-www-form-urlencoded','multipart/form-data'], true)) pt_error(415, 'Please use the form on our website.');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? null;
    $referer = $_SERVER['HTTP_REFERER'] ?? null;
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site' || ($origin !== null && !pt_allowed_origin($origin)) || ($origin === null && $referer !== null && !pt_allowed_origin($referer))) pt_error(403, 'Please use the form on our website.');
    // Missing Origin/Referer remains valid for privacy tools and non-JavaScript forms; Turnstile still applies.
}

/** Same five submissions / ten-minute window, with one exclusive read/check/write lock. */
function pt_rate_limited(string $ip, int $limit = 5, int $window = 600): bool
{
    $file = sys_get_temp_dir() . '/pt-rate-' . hash('sha256', $ip);
    $handle = @fopen($file, 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) throw new RuntimeException('Rate storage unavailable');
    try {
        @chmod($file, 0600);
        $now = time();
        $hits = array_values(array_filter(array_map('intval', explode(',', (string) stream_get_contents($handle))), fn($t) => $t <= $now && $now - $t < $window));
        $hits[] = $now; $limited = count($hits) > $limit;
        $text = implode(',', array_slice($hits, -($limit + 1)));
        rewind($handle);
        if (!ftruncate($handle, 0) || fwrite($handle, $text) !== strlen($text) || !fflush($handle)) throw new RuntimeException('Rate storage unavailable');
        return $limited;
    } finally { flock($handle, LOCK_UN); fclose($handle); }
}

/** Remove only expired, unlocked receipt records. Idle files are reaped on subsequent request cleanup. */
function pt_receipt_cleanup(): void
{
    foreach (glob(sys_get_temp_dir() . '/pt-paradise-receipt-*') ?: [] as $file) {
        $handle = @fopen($file, 'r+');
        if (!$handle) continue;
        if (flock($handle, LOCK_EX | LOCK_NB)) {
            $parts = explode(',', (string) fgets($handle, 64));
            if (count($parts) === 2 && ctype_digit(trim($parts[1])) && time() - (int) $parts[1] >= 600) @unlink($file);
            flock($handle, LOCK_UN);
        }
        fclose($handle);
    }
}

/** Payload-HMAC filename + P/S/F state and timestamp only. No lead content/contact data is stored. */
function pt_receipt_begin(string $kind, array $data): array
{
    foreach (['page','utm_source','utm_medium','utm_campaign'] as $name) unset($data[$name]);
    if (isset($data['interests']) && is_array($data['interests'])) sort($data['interests']);
    ksort($data);
    $key = pt_config()['turnstile_secret'];
    if ($key === '' && !pt_local_request()) throw new RuntimeException('Missing verification configuration');
    $digest = hash_hmac('sha256', $kind . json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), $key ?: 'local-only-no-live-delivery');
    $file = sys_get_temp_dir() . '/pt-paradise-receipt-' . $digest;
    $handle = @fopen($file, 'c+');
    if (!$handle) throw new RuntimeException('Receipt storage unavailable');
    if (!flock($handle, LOCK_EX | LOCK_NB)) { fclose($handle); header('Retry-After: 2'); pt_error(409, 'Your request is being processed. Please wait before trying again.'); }
    // Cleanup may have unlinked a file opened just before its lock was acquired. Never send on a stale inode.
    clearstatcache(true, $file);
    if (@fileinode($file) !== fstat($handle)['ino']) { flock($handle, LOCK_UN); fclose($handle); throw new RuntimeException('Receipt changed during cleanup'); }
    @chmod($file, 0600);
    $parts = explode(',', (string) stream_get_contents($handle));
    if (count($parts) === 2 && ctype_digit($parts[1]) && time() - (int) $parts[1] < 600) {
        if ($parts[0] === 'S') return [$handle, true];
        if ($parts[0] === 'P') { flock($handle, LOCK_UN); fclose($handle); pt_error(409, 'We cannot confirm the status of your earlier request. Please contact us before resubmitting.'); }
    }
    $record = 'P,' . time(); rewind($handle);
    if (!ftruncate($handle, 0) || fwrite($handle, $record) !== strlen($record) || !fflush($handle)) { flock($handle, LOCK_UN); fclose($handle); throw new RuntimeException('Receipt storage unavailable'); }
    return [$handle, false];
}

function pt_receipt_finish($handle, bool $sent): void
{
    rewind($handle);
    // A failed/uncertain status write leaves P intact, preventing an unsafe duplicate retry.
    $ok = fwrite($handle, $sent ? 'S' : 'F') === 1;
    if (!$ok || !fflush($handle)) throw new RuntimeException('Receipt update unavailable');
}

function pt_post(string $url, array|string $body, array $headers = []): ?string
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => is_array($body) ? http_build_query($body) : $body,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => $headers,
    ]);
    $res = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    return is_string($res) && $status >= 200 && $status < 300 ? $res : null;
}

function pt_turnstile_ok(?string $token, string $ip): bool
{
    $secret = pt_config()['turnstile_secret'];
    if ($secret === '') {
        if (pt_local_request()) return true;
        throw new RuntimeException('Missing verification configuration');
    }
    if (!$token) return false;
    $res = pt_post('https://challenges.cloudflare.com/turnstile/v0/siteverify', ['secret' => $secret, 'response' => $token, 'remoteip' => $ip]);
    $data = $res ? json_decode($res, true) : null;
    return is_array($data) && !empty($data['success']) && is_string($data['hostname'] ?? null) && in_array(strtolower($data['hostname']), ['paradisetravels.lk','www.paradisetravels.lk'], true);
}

function pt_mail(string $to, string $subject, string $html, string $text, ?string $replyTo = null): bool
{
    $cfg = pt_config();
    $boundary = 'pt-' . bin2hex(random_bytes(8));
    $from = mb_encode_mimeheader($cfg['mail_from_name'], 'UTF-8') . ' <' . $cfg['mail_from'] . '>';
    $headers = [
        'MIME-Version: 1.0',
        'From: ' . $from,
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
    ];
    if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . $replyTo;
    $body = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text))
        . "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html))
        . "--$boundary--";
    return @mail($to, mb_encode_mimeheader($subject, 'UTF-8'), $body, implode("\r\n", $headers), '-f' . $cfg['mail_from']);
}

/** Field reader: trims, caps length, returns '' when missing. Arrays come from `name[]` inputs. */
function pt_invalid_field(string $name): never
{
    $ko = ($_POST['language'] ?? '') === 'ko';
    pt_error(422, $ko ? '표시된 항목을 확인해 주세요.' : 'Please check the highlighted fields.', [$name => $ko ? '표시된 항목을 확인해 주세요.' : 'Please enter a valid value within the form limits.']);
}

function pt_field(string $name, int $max = 200): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) pt_invalid_field($name);
    $value = trim($value);
    if (mb_strlen($value) > $max || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', $value)) pt_invalid_field($name);
    return $value;
}

function pt_list(string $name, int $maxItems = 20): array
{
    $value = $_POST[$name] ?? [];
    if (!is_array($value) || count($value) > $maxItems) pt_invalid_field($name);
    $result = [];
    foreach ($value as $item) {
        if (!is_string($item) || !mb_check_encoding($item, 'UTF-8') || mb_strlen($item) > 60 || preg_match('/[\x00-\x1F\x7F]/u', $item)) pt_invalid_field($name);
        if (trim($item) !== '') $result[] = trim($item);
    }
    return array_values(array_unique($result));
}

/**
 * @param array<string, int> $extra  extra text fields => max length
 */
function pt_handle(string $kind, string $label, array $extra, ?callable $validate = null): never
{
    try { pt_process($kind, $label, $extra, $validate); }
    catch (Throwable $error) {
        // Never return exception/transport/configuration details to a visitor.
        $ko = ($_POST['language'] ?? '') === 'ko';
        pt_error(503, $ko ? '전송 중 문제가 발생했습니다. ' . SITE_EMAIL . ' 또는 왓츠앱 ' . SITE_PHONE . '으로 연락해 주세요.' : 'We could not safely process your request. Please contact us by email or WhatsApp.');
    }
}

function pt_process(string $kind, string $label, array $extra, ?callable $validate = null): never
{
    pt_request_guard();
    $ip = pt_client_ip();
    pt_receipt_cleanup();
    $lang = ($_POST['language'] ?? '') === 'ko' ? 'ko' : 'en';
    $ko = $lang === 'ko';

    if (pt_field('company_website') !== '') pt_success($kind, $lang); // honeypot: pretend success
    if (!(getenv('PT_NO_RATE_LIMIT') === '1' && PHP_SAPI === 'cli-server' && pt_local_request()) && pt_rate_limited($ip)) { // flag is only set by the local test server
        pt_error(429, $ko ? '요청이 너무 많습니다. 잠시 후 다시 시도하시거나 왓츠앱으로 연락해 주세요.' : 'Too many requests — please wait a few minutes, or message us on WhatsApp.');
    }
    if (!pt_turnstile_ok(pt_field('cf-turnstile-response', 2048), $ip)) {
        pt_error(400, $ko ? '스팸 확인에 실패했습니다. 다시 시도해 주세요.' : 'The spam check failed. Please try again.');
    }

    $preferred = pt_field('preferredContact', 20);
    if ($preferred !== '' && !in_array($preferred, ['whatsapp','email','kakao','phone'], true)) pt_invalid_field('preferredContact');
    $data = [
        'name' => pt_field('name', 120),
        'email' => pt_field('email', 200),
        'phoneCode' => pt_field('phoneCode', 8),
        'phone' => pt_field('phone', 30),
        'country' => pt_field('country', 80),
        'preferredContact' => $preferred ?: 'email',
        'page' => pt_field('page', 300),
        'utm_source' => pt_field('utm_source', 100),
        'utm_medium' => pt_field('utm_medium', 100),
        'utm_campaign' => pt_field('utm_campaign', 100),
        'language' => $lang,
    ];
    foreach ($extra as $field => $max) $data[$field] = $max === -1 ? pt_list($field) : pt_field($field, $max);

    $errors = [];
    if (mb_strlen($data['name']) < 2) $errors['name'] = $ko ? '이름을 입력해 주세요.' : 'Please tell us your name.';
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) $errors['email'] = $ko ? '올바른 이메일 주소를 입력해 주세요.' : 'Please enter a valid email address.';
    if ($validate) $errors += $validate($data, $ko);
    if ($errors) pt_error(422, $ko ? '표시된 항목을 확인해 주세요.' : 'Please check the highlighted fields.', $errors);

    $phone = $data['phone'] !== '' ? trim($data['phoneCode'] . ' ' . $data['phone']) : '';
    $lead = ['kind' => $kind, 'receivedAt' => gmdate('c'), 'ip' => $ip] + $data + ['phone' => $phone];
    unset($lead['phoneCode']);

    [$receipt, $duplicate] = pt_receipt_begin($kind, $data);
    if ($duplicate) { flock($receipt, LOCK_UN); fclose($receipt); pt_success($kind, $lang); }

    // Staff email
    $rows = '';
    foreach ($lead as $k => $v) {
        $v = is_array($v) ? implode(', ', $v) : (string) $v;
        if ($v === '') continue;
        $rows .= '<tr><th style="text-align:left;padding:6px 12px 6px 0;vertical-align:top">' . pt_esc($k) . '</th><td style="padding:6px 0">' . nl2br(pt_esc($v)) . '</td></tr>';
    }
    $wa = preg_replace('/\D/', '', $phone);
    $staffHtml = pt_layout(
        "$label from {$data['name']}",
        ($wa ? '<p><a href="https://wa.me/' . $wa . '" style="color:#123a7a;font-weight:700">Reply on WhatsApp</a></p>' : '') . "<table>$rows</table>"
    );
    $ok = pt_mail(pt_config()['mail_to'], "$label — {$data['name']}", $staffHtml, json_encode($lead, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), $data['email']);
    if (!$ok) {
        pt_receipt_finish($receipt, false);
        flock($receipt, LOCK_UN); fclose($receipt);
        pt_error(502, $ko
            ? '전송 중 문제가 발생했습니다. ' . SITE_EMAIL . ' 또는 왓츠앱 ' . SITE_PHONE . '으로 연락해 주세요.'
            : 'Sorry — something went wrong sending your request. Please email ' . SITE_EMAIL . ' or WhatsApp ' . SITE_PHONE . '.');
    }

    pt_receipt_finish($receipt, true);
    flock($receipt, LOCK_UN); fclose($receipt);

    // Traveller confirmation (best effort)
    if ($ko) {
        pt_mail(
            $data['email'],
            '문의가 접수되었습니다 — ' . SITE_NAME,
            pt_layout($data['name'] . '님, 감사합니다', '<p>문의가 접수되었습니다. 콜롬보 팀이 확인 후 최대한 빨리 답변 드리겠습니다.</p><p>급한 경우 카카오톡 또는 <a href="' . WHATSAPP . '" style="color:#123a7a;font-weight:700">왓츠앱</a>(' . pt_esc(SITE_PHONE) . ')으로 연락 주세요.</p>'),
            $data['name'] . "님, 안녕하세요.\n\n문의해 주셔서 감사합니다. 콜롬보 팀이 확인 후 최대한 빨리 답변 드리겠습니다.\n\n급한 경우 카카오톡 또는 왓츠앱(" . SITE_PHONE . ")으로 연락 주세요.\n\n" . LEGAL_NAME
        );
    } else {
        $what = strtolower($label);
        pt_mail(
            $data['email'],
            'We’ve received your request — ' . SITE_NAME,
            pt_layout('Thank you, ' . $data['name'], '<p>We have received your ' . pt_esc($what) . ' and a member of our Colombo team will reply as soon as possible.</p><p>If it is urgent, <a href="' . WHATSAPP . '" style="color:#123a7a;font-weight:700">message us on WhatsApp</a> (' . pt_esc(SITE_PHONE) . ').</p>'),
            "Hello {$data['name']},\n\nThank you — we have received your $what and will reply as soon as possible.\n\nIf it is urgent, message us on WhatsApp: " . SITE_PHONE . "\n\n" . LEGAL_NAME
        );
    }

    $hook = pt_config()['lead_webhook_url'];
    if ($hook !== '') pt_post($hook, json_encode($lead, JSON_UNESCAPED_UNICODE), ['Content-Type: application/json']);

    pt_success($kind, $lang);
}
