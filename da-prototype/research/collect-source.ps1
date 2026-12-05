$ErrorActionPreference = 'Stop'
$researchRoot = 'D:\Prototype Eran\da-prototype\research'
$assetRoot = 'D:\Prototype Eran\da-prototype\dist\assets'
$baseUrl = 'https://www.da.gov.ph'
function Get-DaPage([string]$slug,[string]$url) {
  $destination = Join-Path $researchRoot ($slug + '.html')
  $html = (Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 40).Content
  [System.IO.File]::WriteAllText($destination,$html,[System.Text.UTF8Encoding]::new($false))
  return $html
}
function Clean-Text([string]$html) {
  return ([System.Net.WebUtility]::HtmlDecode(($html -replace '<script\b[^>]*>.*?</script>','' -replace '<style\b[^>]*>.*?</style>','' -replace '<[^>]+>',' ')) -replace '\s+',' ').Trim()
}
$pageMap = [ordered]@{
  'service-accreditation'='/services/accreditation-licensing-registration-other-related-services/'
  'service-agribusiness'='/services/agribusiness-and-marketing-assistance/'
  'service-credit'='/services/agricultural-credit-and-financing-programs/'
  'service-information'='/services/agriculture-and-fisheries-information-services/'
  'service-soils'='/services/soils-and-water-services/'
  'service-projects'='/services/special-programs-project-coordination-management/'
  'service-training'='/services/training-and-extension-services/'
  'about-mandate'='/about-us/mandate/'
  'about-history'='/about-us/history/'
  'publications'='/media-resources/publications/'
  'downloads'='/downloadable-forms/'
  'contact'='/contact-us/'
  'transparency'='/transparency/'
  'news'='/media-resources/press-releases/'
}
$pageMetadata = @()
foreach ($entry in $pageMap.GetEnumerator()) {
  try {
    $html = Get-DaPage $entry.Key ($baseUrl + $entry.Value)
    $titleMatch = [regex]::Match($html,'<h1\b[^>]*>(.*?)</h1>','Singleline')
    $start = $titleMatch.Index
    $end = $html.IndexOf('id="sidebar"',$start)
    if ($end -lt 0) { $end = [Math]::Min($html.Length,$start+60000) }
    $body = $html.Substring($start,$end-$start)
    [System.IO.File]::WriteAllText((Join-Path $researchRoot ($entry.Key+'.txt')),(Clean-Text $body),[System.Text.UTF8Encoding]::new($false))
    $pageMetadata += [pscustomobject]@{ id=$entry.Key; title=(Clean-Text $titleMatch.Groups[1].Value); url=($baseUrl+$entry.Value); downloaded=$true }
    Write-Output ($entry.Key + ': ' + $html.Length + ' characters')
  } catch { $pageMetadata += [pscustomobject]@{ id=$entry.Key; title=$entry.Key; url=($baseUrl+$entry.Value); downloaded=$false; error=$_.Exception.Message }; Write-Output ($entry.Key+': unavailable') }
}
$pageMetadata | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $researchRoot 'downloaded-pages.json') -Encoding utf8
$daHomeHtml = Get-Content -LiteralPath (Join-Path $researchRoot 'homepage-source.html') -Raw
$imageMatches = [regex]::Matches($daHomeHtml,'(?:src|data-src|data-lazy-src)=["'']([^"'']+\.(?:jpg|jpeg|png|svg|webp)(?:\?[^"'']*)?)["'']','IgnoreCase')
$imageUrls = @($imageMatches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique)
$imageUrls | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $researchRoot 'homepage-images.json') -Encoding utf8
$logoUrls = [ordered]@{
  'da-logo.svg'='https://www.da.gov.ph/wp-content/uploads/2020/01/DA-logo.svg'
  'da-header.svg'='https://www.da.gov.ph/wp-content/uploads/2020/02/Header-Logo.svg'
  'bagong-pilipinas.png'='https://www.da.gov.ph/wp-content/uploads/2023/07/Bagong-Pilipinas-Logo.png'
}
$assets=@()
foreach($entry in $logoUrls.GetEnumerator()) {
  try { Invoke-WebRequest -Uri $entry.Value -OutFile (Join-Path $assetRoot $entry.Key) -UseBasicParsing -TimeoutSec 30; $assets += [pscustomobject]@{file=$entry.Key;url=$entry.Value;sourceUrl=$baseUrl;attribution='Department of Agriculture, Philippines';type='Official identity'} } catch { Write-Output ('Asset unavailable: '+$entry.Key) }
}
$photoCandidates = @($imageUrls | Where-Object { $_ -match '/2026/' -and $_ -notmatch '(Logo|logo|Icon|icon|Poster|Pop-up|ADVISORY|Notice)' } | Select-Object -First 10)
$index=0
foreach($candidate in $photoCandidates) {
  $index++
  $photoUrl = $candidate -replace '-45x45(?=\.)','' -replace '-300x\d+(?=\.)','' -replace '-150x150(?=\.)',''
  $extension = [System.IO.Path]::GetExtension(([uri]$photoUrl).AbsolutePath)
  $fileName = 'event-'+$index.ToString('00')+$extension
  try { Invoke-WebRequest -Uri $photoUrl -OutFile (Join-Path $assetRoot $fileName) -UseBasicParsing -TimeoutSec 30; $assets += [pscustomobject]@{file=$fileName;url=$photoUrl;sourceUrl=$baseUrl;attribution='Department of Agriculture, Philippines';type='Official news photography'}; Write-Output ('Downloaded '+$fileName) } catch { Write-Output ('Photo unavailable: '+$photoUrl) }
}
$assets | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $researchRoot 'asset-manifest.json') -Encoding utf8
