"""Local release audit of copied PHP handlers. Native mail and curl_exec are disabled.

Only synthetic .invalid contacts and local temporary fixtures are used. No real
configuration is read; no HTTP form is posted; no email or webhook is sent.
"""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PHP = shutil.which('php')
if not PHP:
    raise SystemExit('PHP CLI is required; install it separately before this audit.')

HARNESS = r'''<?php
$case = json_decode(stream_get_contents(STDIN), true, 512, JSON_THROW_ON_ERROR);
$GLOBALS['auditCase'] = $case;
$GLOBALS['mailCalls'] = [];
$GLOBALS['curlCalls'] = 0;
$GLOBALS['deprecations'] = [];
set_error_handler(function ($severity, $message) {
    if ($severity !== E_DEPRECATED) return false;
    $GLOBALS['deprecations'][] = str_contains($message, 'curl_close') ? 'curl_close deprecated on PHP 8.5' : 'Other PHP deprecation';
    return true;
});
function mail($to, $subject, $body, $headers = '', $params = ''): bool {
    $n = count($GLOBALS['mailCalls']) + 1;
    preg_match('/Content-Type: text\/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n(.*?)\r\n--/s', $body, $parts);
    $html = isset($parts[1]) ? base64_decode($parts[1]) : '';
    if ($html === '') throw new Exception('Expected an inspectable synthetic HTML MIME part.');
    $GLOBALS['mailCalls'][] = ['syntheticRecipient' => str_ends_with($to, '.invalid'), 'rawScriptInBody' => str_contains($html, '<script>')];
    return !(($GLOBALS['auditCase']['mailFailure'] ?? 0) === $n);
}
function curl_exec($handle): string|bool {
    $GLOBALS['curlCalls']++;
    $mode = $GLOBALS['auditCase']['curlMode'] ?? 'valid';
    if ($mode === 'network-failure') return false;
    return json_encode(['success' => $mode !== 'invalid', 'hostname' => $mode === 'wrong-host' ? 'other.example.invalid' : 'paradisetravels.lk']);
}
if (!(new ReflectionFunction('mail'))->isUserDefined() || !(new ReflectionFunction('curl_exec'))->isUserDefined()) {
    throw new Exception('Unsafe harness: native side-effect functions must be disabled.');
}
$_SERVER = ['REQUEST_METHOD' => $case['method'] ?? 'POST', 'HTTP_ACCEPT' => 'application/json', 'REMOTE_ADDR' => $case['ip']];
if (isset($case['origin'])) $_SERVER['HTTP_ORIGIN'] = $case['origin'];
if (isset($case['cfIp'])) $_SERVER['HTTP_CF_CONNECTING_IP'] = $case['cfIp'];
$_POST = $case['post'];
ob_start();
register_shutdown_function(function () {
    $output = ob_get_clean();
    $data = json_decode($output, true);
    echo json_encode(['status' => http_response_code() ?: 200, 'ok' => $data['ok'] ?? null, 'fieldErrors' => array_keys($data['fieldErrors'] ?? []), 'redirect' => $data['redirect'] ?? null, 'mailCalls' => $GLOBALS['mailCalls'], 'curlCalls' => $GLOBALS['curlCalls'], 'deprecations' => array_values(array_unique($GLOBALS['deprecations'])), 'fatal' => error_get_last()['type'] ?? null]);
});
require __DIR__ . '/api/' . ($case['endpoint'] ?? 'enquiry') . '.php';
'''
base = {'name': 'Release QA', 'email': 'qa@example.invalid', 'message': 'Synthetic local release audit only.'}
results = []
with tempfile.TemporaryDirectory(prefix='paradise-enquiry-audit-') as directory:
    fixture = Path(directory)
    (fixture / 'public_html' / 'api').mkdir(parents=True)
    (fixture / 'tmp').mkdir()
    for name in ['_lead.php', 'enquiry.php', 'trip-builder.php']:
        shutil.copyfile(ROOT / 'public/api' / name, fixture / 'public_html' / 'api' / name)
    (fixture / 'public_html' / 'harness.php').write_text(HARNESS)
    def run(label, expected_status=200, expected_mail=2, *, post=None, secret=False, webhook=False, **options):
        config = "<?php return ['mail_to'=>'staff@example.invalid','mail_from'=>'sender@example.invalid','turnstile_secret'=>'%s','lead_webhook_url'=>'%s'];" % ('synthetic-secret' if secret else '', 'https://hook.example.invalid/' if webhook else '')
        (fixture / 'paradise-config.php').write_text(config)
        case = {'post': base if post is None else post, 'ip': f'203.0.113.{len(results)+1}', **options}
        proc = subprocess.run([PHP, '-d', 'disable_functions=mail,curl_exec', '-d', f'sys_temp_dir={fixture / "tmp"}', str(fixture / 'public_html' / 'harness.php')], input=json.dumps(case), text=True, capture_output=True, env={**os.environ, 'PT_NO_RATE_LIMIT': '0'})
        if proc.returncode or proc.stderr:
            raise AssertionError(f'{label}: PHP error: {proc.stderr}')
        outcome = json.loads(proc.stdout)
        assert outcome['status'] == expected_status, (label, outcome)
        assert len(outcome['mailCalls']) == expected_mail, (label, outcome)
        assert not outcome['fatal'], (label, outcome)
        assert all(call['syntheticRecipient'] and not call['rawScriptInBody'] for call in outcome['mailCalls']), label
        results.append({'case': label, 'status': outcome['status'], 'ok': outcome['ok'], 'mailStubCalls': len(outcome['mailCalls']), 'curlStubCalls': outcome['curlCalls'], 'fieldErrors': outcome['fieldErrors'], 'deprecations': outcome['deprecations']})
        return outcome
    run('GET rejected', 405, 0, method='GET')
    run('honeypot ignored without sending', 200, 0, post={**base, 'company_website': 'bot.example.invalid'})
    run('required fields rejected', 422, 0, post={})
    run('invalid email rejected', 422, 0, post={**base, 'email':'not-an-email'})
    run('short message rejected', 422, 0, post={**base, 'message':'Hi'})
    run('header-injection email rejected', 422, 0, post={**base, 'email':'qa@example.invalid\r\nBcc:other@example.invalid'})
    run('array name rejected', 422, 0, post={**base, 'name':['unexpected']})
    run('HTML text escaped in notifications', post={**base, 'name':'<script>alert(1)</script>'})
    run('missing Turnstile token rejected when configured', 400, 0, secret=True)
    run('invalid Turnstile response rejected', 400, 0, secret=True, post={**base, 'cf-turnstile-response':'synthetic-token'}, curlMode='invalid')
    run('Turnstile network failure rejected', 400, 0, secret=True, post={**base, 'cf-turnstile-response':'synthetic-token'}, curlMode='network-failure')
    run('synthetic Turnstile success accepted', secret=True, post={**base, 'cf-turnstile-response':'synthetic-token'})
    run('empty Turnstile secret bypasses verification')
    run('wrong Turnstile hostname is not checked', secret=True, post={**base, 'cf-turnstile-response':'synthetic-token'}, curlMode='wrong-host')
    run('staff mail failure returns error', 502, 1, mailFailure=1)
    run('traveller confirmation failure still returns success', mailFailure=2)
    run('webhook failure still returns success', webhook=True, curlMode='network-failure')
    run('cross-origin submission is not rejected', origin='https://other.example.invalid')
    run('trip details lack semantic range validation', endpoint='trip-builder', post={**base, 'adults':'-99','days':'abc','startDate':'invalid-date'})
    for number in range(1,7):
        run(f'rate-limit attempt {number}', 429 if number==6 else 200, 0 if number==6 else 2, ip='203.0.113.250')
    run('untrusted Cloudflare-IP header changes rate bucket', ip='203.0.113.250', cfIp='198.51.100.17')
    source = (ROOT / 'public/api/_lead.php').read_text()
    report={'php':subprocess.check_output([PHP,'-r','echo PHP_VERSION;'],text=True),'nativeMailAndCurlDisabled':True,'realSubmissions':0,'sourceSha256':hashlib.sha256(source.encode()).hexdigest(),'cases':results,'passed':len(results)}
    (ROOT/'docs/qa/phase-3-enquiry-audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(f'{len(results)} isolated PHP cases passed. Native mail/curl_exec disabled; 0 real submissions.')
