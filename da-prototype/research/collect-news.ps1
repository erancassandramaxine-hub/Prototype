$ErrorActionPreference='Stop'
$newsResearchRoot='D:\Prototype Eran\da-prototype\research'
$contentForNews=Get-Content -LiteralPath 'D:\Prototype Eran\da-prototype\data\content.json' -Raw -Encoding UTF8 | ConvertFrom-Json
foreach($newsItem in $contentForNews.news){
try {
$newsResponse=Invoke-WebRequest -Uri $newsItem.url -UseBasicParsing -TimeoutSec 30
[System.IO.File]::WriteAllText((Join-Path $newsResearchRoot ('news-'+$newsItem.id+'.html')),$newsResponse.Content,[System.Text.UTF8Encoding]::new($false))
Write-Output ('Downloaded news '+$newsItem.id)
} catch {Write-Output ('News unavailable '+$newsItem.id)}
}
