"""Isolated PHP behavioural regression: native mail, cURL and clock replaced by stubs.
No production config, real enquiry, email, webhook or remote CAPTCHA request is used.
"""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
PHP = shutil.which('php')
if not PHP:
    raise SystemExit('PHP CLI required')
NOW = int(time.time())
HARNESS = r'''<?php
$case = json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR);
$GLOBALS['auditCase']=$case; $GLOBALS['mailCalls']=[]; $GLOBALS['curlCalls']=0;
function time(): int { return $GLOBALS['auditCase']['now']; }
function mail($to,$subject,$body,$headers='',$params=''): bool {
    $n=count($GLOBALS['mailCalls'])+1;
    preg_match('/Content-Type: text\/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n(.*?)\r\n--/s',$body,$parts);
    $html=isset($parts[1])?base64_decode($parts[1]):'';
    if ($html==='') throw new Exception('Missing HTML MIME fixture');
    $GLOBALS['mailCalls'][]=['syntheticRecipient'=>str_ends_with($to,'.invalid'),'escaped'=>!str_contains($html,'<script>')];
    if ($n===1 && !empty($GLOBALS['auditCase']['slowMail'])) { file_put_contents(__DIR__.'/../tmp/staff-started','1'); usleep(700000); }
    if ($n===1 && !empty($GLOBALS['auditCase']['mailThrow'])) throw new RuntimeException('Synthetic private transport exception');
    return ($GLOBALS['auditCase']['mailFailure']??0)!==$n;
}
function curl_exec($handle): string|bool {
    $GLOBALS['curlCalls']++;
    $mode=$GLOBALS['auditCase']['curlMode']??'valid';
    if ($mode==='network' || (!empty($GLOBALS['auditCase']['webhookFailure']) && $GLOBALS['curlCalls']>1)) return false;
    if ($mode==='malformed') return '<not-json>';
    return json_encode(['success'=>$mode!=='invalid','hostname'=>$mode==='wrong-host'?'other.example.invalid':'paradisetravels.lk']);
}
function curl_getinfo($handle,$option=null): mixed { return ($GLOBALS['auditCase']['curlMode']??'')==='http-error'?503:200; }
foreach (['mail','curl_exec','curl_getinfo','time'] as $name) if (!(new ReflectionFunction($name))->isUserDefined()) throw new Exception('Unsafe test harness');
$_SERVER=['REQUEST_METHOD'=>$case['method']??'POST','HTTP_ACCEPT'=>'application/json','HTTP_HOST'=>$case['host']??'paradisetravels.lk','REMOTE_ADDR'=>$case['ip'],'CONTENT_TYPE'=>$case['contentType']??'application/x-www-form-urlencoded'];
foreach (['origin'=>'HTTP_ORIGIN','referer'=>'HTTP_REFERER','fetchSite'=>'HTTP_SEC_FETCH_SITE','cfIp'=>'HTTP_CF_CONNECTING_IP','length'=>'CONTENT_LENGTH'] as $key=>$name) if (isset($case[$key])) $_SERVER[$name]=$case[$key];
$_POST=$case['post'];
ob_start();
register_shutdown_function(function () {
    $raw=ob_get_clean(); $data=json_decode($raw,true);
    echo json_encode(['status'=>http_response_code()?:200,'ok'=>$data['ok']??null,'fieldErrors'=>array_keys($data['fieldErrors']??[]),'redirect'=>$data['redirect']??null,'mailCalls'=>$GLOBALS['mailCalls'],'curlCalls'=>$GLOBALS['curlCalls'],'raw'=>$raw]);
});
require __DIR__.'/api/'.($case['endpoint']??'enquiry').'.php';
'''
RESULTS = []
BASE = {'name':'Local QA','email':'qa@example.invalid','message':'Synthetic enquiry only.','cf-turnstile-response':'synthetic-token'}
with tempfile.TemporaryDirectory(prefix='paradise-phase4-enquiry-') as directory:
    fixture=Path(directory); (fixture/'public_html/api').mkdir(parents=True); (fixture/'tmp').mkdir(); (fixture/'broken-storage').write_text('not a directory')
    for name in ['_lead.php','enquiry.php','trip-builder.php']:
        shutil.copyfile(ROOT/'public/api'/name,fixture/'public_html/api'/name)
    (fixture/'public_html/harness.php').write_text(HARNESS)
    def configure(secret=True, webhook=False, trusted=None):
        proxy='' if trusted is None else ",'trusted_proxy_cidrs'=>"+('[]' if not trusted else "['198.51.100.0/24']")
        config="<?php return ['mail_to'=>'staff@example.invalid','mail_from'=>'sender@example.invalid','turnstile_secret'=>'%s','lead_webhook_url'=>'%s'%s];"%('synthetic-key' if secret else '', 'https://hook.example.invalid/' if webhook else '', proxy)
        (fixture/'paradise-config.php').write_text(config)
    def invoke(case):
        temp=fixture/('broken-storage' if case.pop('brokenStorage',False) else 'tmp')
        proc=subprocess.run([PHP,'-d','disable_functions=mail,curl_exec,curl_getinfo,time','-d',f'sys_temp_dir={temp}',str(fixture/'public_html/harness.php')],input=json.dumps(case),capture_output=True,text=True,env={**os.environ,'PT_NO_RATE_LIMIT':'0'})
        if proc.returncode or proc.stderr: raise AssertionError(proc.stderr or proc.stdout)
        result=json.loads(proc.stdout)
        assert all(call['syntheticRecipient'] and call['escaped'] for call in result['mailCalls']),result
        assert 'Exception' not in result['raw'] and str(fixture) not in result['raw'],result
        return result
    def case(label,post=None,**kwargs):
        payload={**BASE,'message':'Synthetic QA: '+label} if post is None else post
        return {'post':payload,'ip':f'203.0.113.{len(RESULTS)%200+1}','now':NOW,**kwargs}
    def check(label,status=200,mails=2,post=None,config=None,**kwargs):
        configure(**(config or {})); result=invoke(case(label,post,**kwargs))
        assert result['status']==status,(label,result)
        assert len(result['mailCalls'])==mails,(label,result)
        RESULTS.append({'case':label,'status':result['status'],'mailStubCalls':len(result['mailCalls']),'curlStubCalls':result['curlCalls'],'fieldErrors':result['fieldErrors']})
        return result
    check('POST success')
    check('GET rejected',405,0,method='GET')
    check('cross-origin rejected',403,0,origin='https://other.example.invalid')
    check('null origin rejected',403,0,origin='null')
    check('hostname suffix spoof rejected',403,0,origin='https://paradisetravels.lk.other.example.invalid')
    check('origin credentials rejected',403,0,origin='https://user@paradisetravels.lk')
    check('cross-site fetch rejected',403,0,fetchSite='cross-site')
    check('cross-origin referer rejected',403,0,referer='https://other.example.invalid/form')
    check('same origin accepted',origin='https://paradisetravels.lk')
    check('www origin accepted',origin='https://www.paradisetravels.lk')
    check('missing origin supported for no-JS')
    check('local development origin supported',config={'secret':False},ip='127.0.0.1',host='127.0.0.1:4321',origin='http://127.0.0.1:4321')
    check('JSON content type rejected',415,0,contentType='application/json')
    check('oversized request rejected',413,0,length=65537)
    check('honeypot ignored',200,0,post={**BASE,'company_website':'bot.example.invalid'})
    check('missing fields rejected',422,0,post={'cf-turnstile-response':'synthetic-token'})
    check('array name rejected',422,0,post={**BASE,'name':['invalid']})
    check('overlong name rejected without truncation',422,0,post={**BASE,'name':'A'*121})
    check('control character rejected',422,0,post={**BASE,'name':'QA\x00name'})
    check('invalid email rejected',422,0,post={**BASE,'email':'invalid'})
    check('header injection rejected',422,0,post={**BASE,'email':'qa@example.invalid\r\nBcc:other@example.invalid'})
    check('short message rejected',422,0,post={**BASE,'message':'Hi'})
    check('overlong message rejected',422,0,post={**BASE,'message':'x'*5001})
    check('invalid preferred contact rejected',422,0,post={**BASE,'preferredContact':'sms'})
    check('HTML escaped',post={**BASE,'name':'<script>alert(1)</script>','message':'Escaping test'})
    check('missing CAPTCHA token rejected',400,0,post={**BASE,'cf-turnstile-response':''})
    check('array CAPTCHA token rejected',422,0,post={**BASE,'cf-turnstile-response':['bad']})
    for mode in ['invalid','network','malformed','wrong-host','http-error']:
        check('CAPTCHA '+mode+' rejected',400,0,curlMode=mode)
    check('public missing secret fails closed',503,0,config={'secret':False})
    check('broken storage fails safely',503,0,brokenStorage=True)
    check('staff mail failure',502,1,mailFailure=1)
    check('confirmation failure does not fail accepted enquiry',mailFailure=2)
    check('webhook failure remains best effort',config={'webhook':True},webhookFailure=True)
    ko=check('Korean redirect',post={**BASE,'message':'Korean-language fixture','language':'ko'})
    assert ko['redirect'].startswith('/ko/thank-you')
    # Every trip limit/choice comes from the existing frontend, not invented business policy.
    trip={**BASE,'adults':'2','children':'0','where':'Phase4 trip fixture'}
    check('trip minimum supported',endpoint='trip-builder',post=trip)
    check('trip upper UI limits supported',endpoint='trip-builder',post={**trip,'where':'Upper limits','days':'90','adults':'100','children':'50'})
    for field,value in [('days','0'),('days','91'),('days','1.5'),('adults','0'),('adults','101'),('children','-1'),('children','51'),('startDate','2026-02-30'),('month','Invalid'),('occasion','Invalid'),('style','Invalid'),('hotelClass','Invalid'),('transport','Invalid'),('needFlights','no'),('flexible','maybe')]:
        r=check('trip '+field+' '+value,422,0,endpoint='trip-builder',post={**trip,field:value})
        assert field in r['fieldErrors']
    check('nested interests rejected',422,0,endpoint='trip-builder',post={**trip,'interests':[['Beaches']]})
    check('scalar interests rejected',422,0,endpoint='trip-builder',post={**trip,'interests':'Beaches'})
    check('unknown interest rejected',422,0,endpoint='trip-builder',post={**trip,'interests':['Unknown']})
    check('too many interests rejected',422,0,endpoint='trip-builder',post={**trip,'interests':['Beaches']*21})
    check('valid calendar and choices',endpoint='trip-builder',post={**trip,'startDate':'2028-02-29','month':'February','interests':['Beaches','Wildlife safaris'],'occasion':'Family','hotelClass':'Boutique','transport':'Car + scenic train','needFlights':'yes','flexible':'yes'})
    # Receipt replays omit tracking fields and never repeat staff/confirmation/webhook handoff.
    replay={**BASE,'message':'Stable receipt fixture'}
    check('receipt first send',post=replay)
    check('receipt retry sends no email',200,0,post={**replay,'page':'another page','utm_source':'another campaign'})
    check('receipt at 599 seconds still duplicate',200,0,post=replay,now=NOW+599)
    check('receipt at 600 seconds expires',post=replay,now=NOW+600)
    failed={**BASE,'message':'Retry known mail failure'}
    check('failed mail receipt',502,1,post=failed,mailFailure=1)
    check('known failure can retry safely',post=failed)
    uncertain={**BASE,'message':'Uncertain handoff fixture'}
    check('transport exception stays private',503,1,post=uncertain,mailThrow=True)
    check('uncertain receipt blocks unsafe retry',409,0,post=uncertain)
    # The receipt lock serialises identical concurrent submissions.
    configure();marker=fixture/'tmp/staff-started';marker.unlink(missing_ok=True)
    parallel={**BASE,'message':'Concurrent duplicate fixture'}
    with concurrent.futures.ThreadPoolExecutor() as pool:
        first=pool.submit(invoke,case('concurrent A',parallel,slowMail=True))
        deadline=time.monotonic()+4
        while not marker.exists() and time.monotonic()<deadline: time.sleep(.01)
        assert marker.exists(),'staff stub did not start'
        second=invoke(case('concurrent B',parallel))
        done=first.result()
    assert done['status']==200 and len(done['mailCalls'])==2 and second['status']==409 and not second['mailCalls'],(done,second)
    RESULTS.append({'case':'concurrent duplicate sends exactly once','status':200,'mailStubCalls':2})
    # Six parallel unique submissions: atomic limit permits exactly five.
    configure()
    batch=[case('parallel rate '+str(i),{**BASE,'message':'Parallel rate '+str(i)},ip='203.0.113.240') for i in range(6)]
    with concurrent.futures.ThreadPoolExecutor() as pool: responses=list(pool.map(invoke,batch))
    assert sorted(r['status'] for r in responses)==[200]*5+[429],responses
    RESULTS.append({'case':'parallel rate limit allows exactly five','statuses':sorted(r['status'] for r in responses)})
    # An untrusted peer cannot evade its existing bucket with a forged CF header.
    check('untrusted CF header cannot bypass rate limit',429,0,ip='203.0.113.240',cfIp='198.51.100.99')
    check('verified Cloudflare proxy uses visitor IP',ip='173.245.48.5',cfIp='198.51.100.91')
    check('explicit proxy override supported',config={'trusted':True},ip='198.51.100.5',cfIp='203.0.113.191')
    # No raw contact or message content in any receipt record; expired data removed on activity.
    for p in (fixture/'tmp').glob('pt-paradise-receipt-*'):
        content=p.read_text();assert content[0] in 'PSF' and content[1:2]==',' and content[2:].isdigit(),content
        assert len(p.name.removeprefix('pt-paradise-receipt-'))==64
    check('expired receipts cleaned on next request',now=NOW+1201)
    records=list((fixture/'tmp').glob('pt-paradise-receipt-*'))
    assert len(records)==1,[(p.name,p.read_text()) for p in records]
    RESULTS.append({'case':'receipts contain hashes/state/time only; expired records reaped','remainingRecords':len(records)})
report={'php':subprocess.check_output([PHP,'-r','echo PHP_VERSION;'],text=True),'passed':len(RESULTS),'nativeMailAndCurlDisabled':True,'realSubmissions':0,'receiptWindowSeconds':600,'cases':RESULTS,'sourceSha256':hashlib.sha256((ROOT/'public/api/_lead.php').read_bytes()).hexdigest()}
(ROOT/'docs/qa/phase-4-enquiry-tests.json').write_text(json.dumps(report,indent=2)+'\n')
print(f'{len(RESULTS)} isolated PHP checks passed; zero real submissions, emails or remote calls.')
