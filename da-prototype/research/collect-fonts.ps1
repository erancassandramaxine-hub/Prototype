$ErrorActionPreference='Stop'
$fontAssetRoot='D:\Prototype Eran\da-prototype\dist\assets\fonts'
New-Item -ItemType Directory -Force -Path $fontAssetRoot | Out-Null
$fontCssUrl='https://fonts.googleapis.com/css2?family=DM+Sans:wght@100..1000&family=Manrope:wght@200..800&display=swap'
$fontCssResponse=Invoke-WebRequest -Uri $fontCssUrl -UseBasicParsing -TimeoutSec 25 -UserAgent 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$fontBlocks=[regex]::Matches($fontCssResponse.Content,'/\* latin \*/\s*(@font-face\s*\{[^}]+\})','Singleline')
$fontRecords=@()
$localFontRules=@()
foreach($fontBlock in $fontBlocks){
$fontRule=$fontBlock.Groups[1].Value
$family=[regex]::Match($fontRule,"font-family:\s*'([^']+)'").Groups[1].Value
$fontUrl=[regex]::Match($fontRule,'url\(([^)]+)\)').Groups[1].Value
$fontFile=($family.ToLower() -replace ' ','-')+'-latin.woff2'
& curl.exe --silent --show-error --location --fail --max-time 25 --output (Join-Path $fontAssetRoot $fontFile) $fontUrl
if($LASTEXITCODE -eq 0){$fontRecords += [pscustomobject]@{family=$family;file=('fonts/'+$fontFile);url=$fontUrl;sourceUrl=$fontCssUrl;license='SIL Open Font License; source Google Fonts'};$localFontRules += $fontRule.Replace($fontUrl,('./'+$fontFile));Write-Output ('Font downloaded '+$fontFile)}
}
$localFontRules -join "`n`n" | Set-Content -LiteralPath (Join-Path $fontAssetRoot 'fonts.css') -Encoding utf8
$fontRecords | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath 'D:\Prototype Eran\da-prototype\research\font-manifest.json' -Encoding utf8
