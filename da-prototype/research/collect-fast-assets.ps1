$ErrorActionPreference='Stop'
$researchAssetRoot='D:\Prototype Eran\da-prototype\research'
$assetDestinationRoot='D:\Prototype Eran\da-prototype\dist\assets'
$assetRecords=@()
$fixedAssets=[ordered]@{
'da-logo.svg'='https://www.da.gov.ph/wp-content/uploads/2020/01/DA-logo.svg'
'da-header.svg'='https://www.da.gov.ph/wp-content/uploads/2020/02/Header-Logo.svg'
'bagong-pilipinas.png'='https://www.da.gov.ph/wp-content/uploads/2023/07/Bagong-Pilipinas-Logo.png'
'hero-agriculture.jpg'='https://www.da.gov.ph/wp-content/uploads/2025/08/harvest-fest_16.jpg'
}
foreach($assetPair in $fixedAssets.GetEnumerator()){
if ((Test-Path -LiteralPath (Join-Path $assetDestinationRoot $assetPair.Key)) -and (Get-Item -LiteralPath (Join-Path $assetDestinationRoot $assetPair.Key)).Length -gt 0){
$assetRecords += [pscustomobject]@{file=$assetPair.Key;url=$assetPair.Value;sourceUrl='https://www.da.gov.ph/';attribution='Department of Agriculture, Philippines';retrievedAt='2026-12-05'}
}}
$photoMap=[ordered]@{
'event-harvest.jpg'='https://www.da.gov.ph/wp-content/uploads/2024/02/candaba_harvest_27-300x190.jpg'
'event-kadiwa.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/10/KNP-EXPO-8-300x200.jpg'
'event-pagsibol.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/10/Pagsibol-2026-11-300x200.jpg'
'event-coastal.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/10/Livelihood-Assistance-to-Coastal-Communities-in-Sorsogon-5-300x200.jpg'
'event-rice.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/09/Inauguration-of-Rice-Processing-Facility-in-Cabanatuan-City-September-17-2026-2-300x200.jpg'
'event-seed.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/07/DA-BPI-opens-National-Seed-Reserve-for-food-security-11-300x200.jpg'
'event-tree-planting.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/07/DA-NDRM-2026-TREE-PLANTING-PROGRAM-38-300x200.jpg'
'event-fish.jpg'='https://www.da.gov.ph/wp-content/uploads/2026/12/Pantabangan-dam-fish-project-to-create-1000-jobs-boost-supply-45x45.jpg'
}
foreach($photoPair in $photoMap.GetEnumerator()){
  $photoTarget=Join-Path $assetDestinationRoot $photoPair.Key
  $photoUrl=$photoPair.Value
  $largeUrl=$photoUrl -replace '-300x200(?=\.)','-1024x683' -replace '-300x190(?=\.)','-1024x649' -replace '-45x45(?=\.)','-1024x683'
  & curl.exe --silent --show-error --location --fail --max-time 20 --output $photoTarget $largeUrl
  if ($LASTEXITCODE -ne 0) { & curl.exe --silent --show-error --location --fail --max-time 20 --output $photoTarget $photoUrl; $photoUrlUsed=$photoUrl } else { $photoUrlUsed=$largeUrl }
  if($LASTEXITCODE -eq 0){$assetRecords += [pscustomobject]@{file=$photoPair.Key;url=$photoUrlUsed;sourceUrl='https://www.da.gov.ph/';attribution='Department of Agriculture, Philippines';retrievedAt='2026-12-05'};Write-Output ('Downloaded '+$photoPair.Key+' '+(Get-Item -LiteralPath $photoTarget).Length+' bytes')}
}
$assetRecords | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $researchAssetRoot 'asset-manifest.json') -Encoding utf8
