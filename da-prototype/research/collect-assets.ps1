$ErrorActionPreference='Stop'
$assetResearchRoot='D:\Prototype Eran\da-prototype\research'
$assetRoot='D:\Prototype Eran\da-prototype\dist\assets'
$assetMap=[ordered]@{
'da-logo.svg'='https://www.da.gov.ph/wp-content/uploads/2020/01/DA-logo.svg'
'da-header.svg'='https://www.da.gov.ph/wp-content/uploads/2020/02/Header-Logo.svg'
'logo.png'='https://www.da.gov.ph/wp-content/uploads/2019/08/DA-LOGO.png'
'bagong-pilipinas.png'='https://www.da.gov.ph/wp-content/uploads/2023/07/Bagong-Pilipinas-Logo.png'
'hero-agriculture.jpg'='https://www.da.gov.ph/wp-content/uploads/2025/08/harvest-fest_16.jpg'
'event-harvest.jpg'='https://www.da.gov.ph/wp-content/uploads/2024/02/candaba_harvest_27.jpg'
'event-kadiwa.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/10/KNP-EXPO-8.jpg'
'event-pagsibol.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/10/Pagsibol-2026-11.jpg'
'event-coastal.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/10/Livelihood-Assistance-to-Coastal-Communities-in-Sorsogon-5.jpg'
'event-rice.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/09/Inauguration-of-Rice-Processing-Facility-in-Cabanatuan-City-September-17-2026-2.jpg'
'event-seed.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/07/DA-BPI-opens-National-Seed-Reserve-for-food-security-11.jpg'
'event-tree-planting.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/07/DA-NDRM-2026-TREE-PLANTING-PROGRAM-38.jpg'
'event-fish.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/12/Pantabangan-dam-fish-project-to-create-1000-jobs-boost-supply.jpg'
}
$assets=@()
foreach($entry in $assetMap.GetEnumerator()) {
try {
Invoke-WebRequest -Uri $entry.Value -OutFile (Join-Path $assetRoot $entry.Key) -UseBasicParsing -TimeoutSec 30
$assets += [pscustomobject]@{file=$entry.Key;url=$entry.Value;sourceUrl='https://www.da.gov.ph/';attribution='Department of Agriculture, Philippines';retrievedAt='2026-12-05';type= $(if($entry.Key -match '(logo|header|pilipinas)'){'Official identity'}else{'Official DA photography'})}
Write-Output ('Downloaded '+$entry.Key)
} catch { Write-Output ('Asset unavailable '+$entry.Key+': '+$_.Exception.Message) }
}
$assets | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $assetResearchRoot 'asset-manifest.json') -Encoding utf8
