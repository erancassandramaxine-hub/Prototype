$ErrorActionPreference='Stop'
$criticalUrls=@('https://www.da.gov.ph/services/agribusiness-and-marketing-assistance/','https://www.da.gov.ph/media-resources/publications/','https://www.da.gov.ph/contact-us/','https://www.da.gov.ph/wp-content/uploads/2022/07/Climate-Resilient-Agriculture-CRA-for-Lowland-Ecosystem-06.02.22-final.pdf')
$sourceChecks=@()
foreach($sourceCheckUrl in $criticalUrls){
try {
$sourceHead=Invoke-WebRequest -Uri $sourceCheckUrl -Method Head -UseBasicParsing -TimeoutSec 25
$sourceChecks += [pscustomobject]@{url=$sourceCheckUrl;statusCode=[int]$sourceHead.StatusCode;contentType=$sourceHead.Headers['Content-Type'];bytes=$sourceHead.Headers['Content-Length'];verifiedAt='2026-12-05'}
Write-Output ('Verified '+$sourceHead.StatusCode+' '+$sourceCheckUrl)
} catch {$sourceChecks += [pscustomobject]@{url=$sourceCheckUrl;statusCode=$null;error=$_.Exception.Message;verifiedAt='2026-12-05'}}
}
$sourceChecks | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath 'D:\Prototype Eran\da-prototype\research\source-verification.json' -Encoding utf8
