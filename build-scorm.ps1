
$ErrorActionPreference = "Stop"

$projectRoot = Get-Location
$outputRoot = Join-Path $projectRoot "scorm-packages"

$courses = @(
    @{
        Id = 1
        Title = "HTML Fundamentals"
        Folder = "HTML-Fundamentals"
        Zip = "LearnLab-HTML-Fundamentals-SCORM12.zip"
    },
    @{
        Id = 2
        Title = "CSS & Responsive Design"
        Folder = "CSS-Responsive-Design"
        Zip = "LearnLab-CSS-Responsive-Design-SCORM12.zip"
    },
    @{
        Id = 3
        Title = "Web Accessibility"
        Folder = "Web-Accessibility"
        Zip = "LearnLab-Web-Accessibility-SCORM12.zip"
    }
)

if (Test-Path $outputRoot) {
    Remove-Item $outputRoot -Recurse -Force
}

New-Item -ItemType Directory -Path $outputRoot | Out-Null

$previousCourseId = $env:VITE_SCORM_COURSE_ID

try {
    foreach ($course in $courses) {
        Write-Host ""
        Write-Host "Building: $($course.Title)" -ForegroundColor Cyan

        $env:VITE_SCORM_COURSE_ID = [string]$course.Id

        npm.cmd run build -- --base=./

        if ($LASTEXITCODE -ne 0) {
            throw "Vite build failed for $($course.Title)"
        }

        $packageDir = Join-Path $outputRoot $course.Folder

        New-Item -ItemType Directory -Path $packageDir | Out-Null

        Copy-Item -Path ".\dist\*" -Destination $packageDir -Recurse -Force

        $manifestId = "LEARNLAB_COURSE_$($course.Id)"
        $resourceId = "LEARNLAB_RESOURCE_$($course.Id)"

        $safeTitle = [System.Security.SecurityElement]::Escape($course.Title)

        $fileEntries = Get-ChildItem -Path $packageDir -File -Recurse |
            ForEach-Object {
                $relativePath = $_.FullName.Substring(
                    $packageDir.Length + 1
                ).Replace('\', '/')

                $safePath = [System.Security.SecurityElement]::Escape($relativePath)

                "      <file href=`"$safePath`" />"
            }

        $filesXml = $fileEntries -join "`n"

        $manifest = @"
<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="$manifestId"
    version="1.0"
    xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
    xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">

  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>

  <organizations default="ORG_$($course.Id)">
    <organization identifier="ORG_$($course.Id)">
      <title>LearnLab - $safeTitle</title>
      <item identifier="ITEM_$($course.Id)" identifierref="$resourceId">
        <title>$safeTitle</title>
      </item>
    </organization>
  </organizations>

  <resources>
    <resource identifier="$resourceId"
        type="webcontent"
        adlcp:scormtype="sco"
        href="index.html">
$filesXml
    </resource>
  </resources>
</manifest>
"@

        Set-Content `
            -Path (Join-Path $packageDir "imsmanifest.xml") `
            -Value $manifest `
            -Encoding UTF8

        $zipPath = Join-Path $outputRoot $course.Zip

        Compress-Archive `
            -Path (Join-Path $packageDir "*") `
            -DestinationPath $zipPath `
            -Force

        Write-Host "Created: $zipPath" -ForegroundColor Green
    }
}
finally {
    $env:VITE_SCORM_COURSE_ID = $previousCourseId
}

Write-Host ""
Write-Host "All three SCORM packages have been created." -ForegroundColor Green
Get-ChildItem $outputRoot -Filter "*.zip" |
    Select-Object Name, Length
