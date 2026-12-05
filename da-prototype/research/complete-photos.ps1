$ErrorActionPreference='Stop'
$photoResearchRoot='D:\Prototype Eran\da-prototype\research'
$photoAssetsRoot='D:\Prototype Eran\da-prototype\dist\assets'
$photoContent=Get-Content -LiteralPath 'D:\Prototype Eran\da-prototype\data\content.json' -Raw -Encoding UTF8 | ConvertFrom-Json
$newsFileMap=@{'slower-food-prices-temper-inflation-ease-burden-on-poor'='news-food-prices.png';'nmis-seizes-124-kilos-of-meat-in-cebu-market-inspections'='news-meat-inspection.jpg';'pantabangan-dam-fish-project-to-create-1-000-jobs-boost-supply'='event-fish.jpg';'da-warns-against-price-increases-aims-to-keep-food-prices-stable-during-christmas-new-year'='news-holiday-prices.jpg';'da-secures-p336-9m-for-hog-poultry-raisers-hit-by-animal-diseases'='news-livestock.png'}
$newsImageData=@()
function Choose-SourceImage([string]$imageMarkup){
$srcsetMatch=[regex]::Match($imageMarkup,'srcset="([^"]+)"')
$srcCandidates=@([regex]::Matches($srcsetMatch.Groups[1].Value,'(https?[^, ]+) ([0-9]+)w') | ForEach-Object {[pscustomobject]@{url=$_.Groups[1].Value;width=[int]$_.Groups[2].Value}})
$best=$srcCandidates | Where-Object {$_.width -ge 768 -and $_.width -le 1200} | Sort-Object width -Descending | Select-Object -First 1
if($best){return $best.url}
return [regex]::Match($imageMarkup,'src="([^"]+)"').Groups[1].Value
}
foreach($newsEntry in $photoContent.news){
$html=Get-Content -LiteralPath (Join-Path $photoResearchRoot ('news-'+$newsEntry.id+'.html')) -Raw -Encoding UTF8
$imageMarkup=[regex]::Matches($html,'<img\b[^>]+>') | Where-Object {$_.Value -match 'wp-post-image'} | Select-Object -First 1
if(!$imageMarkup){continue}
$photoSource=Choose-SourceImage $imageMarkup.Value
$photoFile=$newsFileMap[$newsEntry.id]
if(!$photoFile -or !$photoSource){continue}
& curl.exe --silent --show-error --location --fail --max-time 25 --output (Join-Path $photoAssetsRoot $photoFile) $photoSource
if($LASTEXITCODE -eq 0){$newsImageData += [pscustomobject]@{id=$newsEntry.id;image=$photoFile;url=$photoSource;sourceUrl=$newsEntry.url};Write-Output ('News photo '+$photoFile)}
}
$newsImageData | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $photoResearchRoot 'news-image-map.json') -Encoding utf8
$galleryImageData=@()
foreach($galleryPhoto in @($photoContent.gallery | Where-Object {$_.image -in @('event-harvest.jpg','event-coastal.jpg','event-rice.jpg')})){
try {
$html=(Invoke-WebRequest -Uri $galleryPhoto.url -UseBasicParsing -TimeoutSec 25).Content
[System.IO.File]::WriteAllText((Join-Path $photoResearchRoot ('gallery-'+$galleryPhoto.id+'.html')),$html,[System.Text.UTF8Encoding]::new($false))
$photoToken=switch($galleryPhoto.image){'event-harvest.jpg'{'candaba_harvest_27'}'event-coastal.jpg'{'Livelihood-Assistance-to-Coastal-Communities-in-Sorsogon-5'}'event-rice.jpg'{'Inauguration-of-Rice-Processing-Facility-in-Cabanatuan-City-September-17-2026-2'}}
$imageMarkup=[regex]::Matches($html,'<img\b[^>]+>') | Where-Object {$_.Value -match $photoToken} | Select-Object -First 1
if(!$imageMarkup){continue}
$photoSource=Choose-SourceImage $imageMarkup.Value
& curl.exe --silent --show-error --location --fail --max-time 25 --output (Join-Path $photoAssetsRoot $galleryPhoto.image) $photoSource
if($LASTEXITCODE -eq 0){$galleryImageData += [pscustomobject]@{file=$galleryPhoto.image;url=$photoSource;sourceUrl=$galleryPhoto.url};Write-Output ('Gallery photo '+$galleryPhoto.image)}
} catch {Write-Output ('Gallery source unavailable '+$galleryPhoto.image)}
}
$galleryImageData | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $photoResearchRoot 'gallery-image-map.json') -Encoding utf8
