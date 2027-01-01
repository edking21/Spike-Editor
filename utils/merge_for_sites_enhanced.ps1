param(
    [string]$IndexFile = "index.html",
    [string]$TrainingCampFile = "training_camp.html",
    [string]$ChallengesLibraryFile = "challenges_library.html",
    [string]$SensorsPythonFile = "robotics.html",
    [string]$StylesFile = "styles/spike-shared.css",
    [string]$ScriptsFile = "scripts/spike-shared.js",
    [string]$UtilsFile = "utils.js",
    [string]$IndexOutputFile = "index_for_copy_to_sites.html",
    [string]$TrainingCampOutputFile = "training_camp_for_copy_to_sites.html",
    [string]$RobotShuffleOutputFile = "training_camp_robot_shuffle_for_copy_to_sites.html",
    [string]$GarageOutputFile = "training_camp_garage_for_copy_to_sites.html",
    [string]$HayBaleOutputFile = "training_camp_hay_bale_for_copy_to_sites.html",
    [string]$SensorsOutputFile = "training_camp_sensors_for_copy_to_sites.html",
    [string]$MazeOutputFile = "training_camp_maze_for_copy_to_sites.html",
    [string]$LineFollowerOutputFile = "training_camp_line_follower_for_copy_to_sites.html",
    [string]$ChallengesLibraryOutputFile = "challenges_library_for_copy_to_sites.html",
    [string]$SensorsPythonOutputFile = "sensor_python_for_copy_to_sites.html",
    [string]$TrainingCampLineCounterOutputFile = "training_camp_line_counter_for_copy_to_sites.html",
    [string]$RoboticsPythonDestination = "H:\My Drive\Robotics\2026-27\Spike Editor Python",
    [string]$StudentVideoDestination = "H:\My Drive\Robotics\2026-27\Videos",
    [string]$StudentAudioDestination = "H:\My Drive\Robot Assets",
    [switch]$SkipSensorsPython = $false,
    [switch]$SkipDriveCopies = $false
)

<#
.SYNOPSIS
    Enhanced Google Sites deployment script for Spike Editor with Sensors Python support
.DESCRIPTION
    This script merges HTML files, CSS, and JavaScript for deployment to Google Sites.
    Now includes support for Sensors Python lesson alongside existing modules.
.PARAMETER SkipSensorsPython
    If set, skips processing the Sensors Python file (for backward compatibility)
.PARAMETER RoboticsPythonDestination
    Destination for Robotics Python files copied when option 4 is selected.
.PARAMETER StudentVideoDestination
    Destination for the voice recording video copied when option 4 is selected.
.PARAMETER StudentAudioDestination
    Destination for the student-facing We Made It HTML page and MP3 audio file.
.PARAMETER SkipDriveCopies
    Generates the HTML and clipboard content without copying files into Google Drive-backed folders.
.EXAMPLE
    .\merge_for_sites_enhanced.ps1
    .\merge_for_sites_enhanced.ps1 -SkipSensorsPython
#>

$ProjectRoot = Split-Path -Path $PSScriptRoot -Parent

function Resolve-PathWithBase {
    param(
        [string]$PathValue,
        [string]$BasePath
    )

    if ([System.IO.Path]::IsPathRooted($PathValue)) {
        return $PathValue
    }

    return Join-Path $BasePath $PathValue
}

$IndexFile = Resolve-PathWithBase -PathValue $IndexFile -BasePath $ProjectRoot
$TrainingCampFile = Resolve-PathWithBase -PathValue $TrainingCampFile -BasePath $ProjectRoot
$ChallengesLibraryFile = Resolve-PathWithBase -PathValue $ChallengesLibraryFile -BasePath $ProjectRoot
$SensorsPythonFile = Resolve-PathWithBase -PathValue $SensorsPythonFile -BasePath $ProjectRoot
$StylesFile = Resolve-PathWithBase -PathValue $StylesFile -BasePath $ProjectRoot
$ScriptsFile = Resolve-PathWithBase -PathValue $ScriptsFile -BasePath $ProjectRoot
$ImagesDirectory = Join-Path $ProjectRoot 'images'
$UtilsFile = Resolve-PathWithBase -PathValue $UtilsFile -BasePath $PSScriptRoot
$IndexOutputFile = Resolve-PathWithBase -PathValue $IndexOutputFile -BasePath $PSScriptRoot
$TrainingCampOutputFile = Resolve-PathWithBase -PathValue $TrainingCampOutputFile -BasePath $PSScriptRoot
$RobotShuffleOutputFile = Resolve-PathWithBase -PathValue $RobotShuffleOutputFile -BasePath $PSScriptRoot
$GarageOutputFile = Resolve-PathWithBase -PathValue $GarageOutputFile -BasePath $PSScriptRoot
$HayBaleOutputFile = Resolve-PathWithBase -PathValue $HayBaleOutputFile -BasePath $PSScriptRoot
$SensorsOutputFile = Resolve-PathWithBase -PathValue $SensorsOutputFile -BasePath $PSScriptRoot
$MazeOutputFile = Resolve-PathWithBase -PathValue $MazeOutputFile -BasePath $PSScriptRoot
$LineFollowerOutputFile = Resolve-PathWithBase -PathValue $LineFollowerOutputFile -BasePath $PSScriptRoot
$ChallengesLibraryOutputFile = Resolve-PathWithBase -PathValue $ChallengesLibraryOutputFile -BasePath $PSScriptRoot
$SensorsPythonOutputFile = Resolve-PathWithBase -PathValue $SensorsPythonOutputFile -BasePath $PSScriptRoot
$TrainingCampLineCounterOutputFile = Resolve-PathWithBase -PathValue $TrainingCampLineCounterOutputFile -BasePath $PSScriptRoot

Write-Host "╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Spike Editor - Enhanced Google Sites Deployment Tool     ║" -ForegroundColor Cyan
Write-Host "║  Now with Sensors Python Support                          ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "Processing files for Google Sites deployment..." -ForegroundColor Green

function Get-PreferredInputFile {
    param(
        [string]$SourceFile,
        [string]$OutputFile
    )

    if ((Test-Path $OutputFile) -and ((Get-Item $OutputFile).LastWriteTime -gt (Get-Item $SourceFile).LastWriteTime)) {
        $outputPreview = Get-Content $OutputFile -Raw -Encoding UTF8
        if ($outputPreview -match '\$12px\s+2px\s+2px\s+2px;|\$10;') {
            Write-Host "  ⚠️  Detected invalid CSS in generated output. Reverting to source." -ForegroundColor Yellow
            return $SourceFile
        }

        Write-Host "  ℹ️  Using newer output as input: $OutputFile" -ForegroundColor DarkYellow
        return $OutputFile
    }

    return $SourceFile
}

function Update-PageWithUtils {
    param(
        [string]$InputFile,
        [string]$OutputFile,
        [string]$UtilsReplacement
    )

    $content = Get-Content $InputFile -Raw -Encoding UTF8

    # Keep generated output using external utils.js, so utils inlining can remain a temporary copy step.
    $updated = $content
    $patternInlineUtils = '(?s)<script>\s*// Utility functions \(from utils\.js\).*?<\/script>'
    $updated = $updated -replace $patternInlineUtils, '    <script src="./utils/utils.js"></script>'

    # Normalize utils.js includes to exactly one tag.
    $patternUtilsSrcAll = '(?im)^\s*<script\s+src="\.\/utils\/utils\.js"><\/script>\s*\r?\n?'
    $updated = [regex]::Replace($updated, $patternUtilsSrcAll, '')

    $patternSharedSrc = '(?im)^\s*<script\s+src="\.\/scripts\/spike-shared\.js"><\/script>\s*$'
    if ([regex]::IsMatch($updated, $patternSharedSrc)) {
        $updated = [regex]::Replace($updated, $patternSharedSrc, '    <script src="./utils/utils.js"></script>' + "`n" + '$0', 1)
    } else {
        $updated = $updated -replace '(?is)</body>', ('    <script src="./utils/utils.js"></script>' + "`n</body>")
    }

    # Remove mobile/sidebar/top-menu markup for Google Sites output.
    $patternMobileSidebar = '(?is)<div\b(?=[^>]*\bclass\s*=\s*["''][^"'']*\bmobile-sidebar\b[^"'']*["''])[^>]*>.*?<\/div>\s*'
    $patternMobileOverlay = '(?is)<div\b(?=[^>]*\bclass\s*=\s*["''][^"'']*\bmobile-overlay\b[^"'']*["''])[^>]*>.*?<\/div>\s*'
    $patternTopMenu = '(?is)<div\b(?=[^>]*\bclass\s*=\s*["''][^"'']*\btop-menu\b[^"'']*["''])[^>]*>(?:(?>[^<]+)|<(?!/?div\b)|<div\b[^>]*>(?<depth>)|</div\s*>(?<-depth>))*(?(depth)(?!))</div\s*>\s*'
    $updated = $updated -replace $patternMobileSidebar, ''
    $updated = $updated -replace $patternMobileOverlay, ''
    $updated = $updated -replace $patternTopMenu, ''

    # Home-only vertical normalization for Google Sites copy.
    if ([System.IO.Path]::GetFileName($OutputFile) -ieq 'index_for_copy_to_sites.html') {
        $updated = $updated -replace '(?im)(padding:\s*)50px\s+2px\s+2px\s+2px\s*;', '${1}2px 2px 2px 2px;'
        $updated = $updated -replace '(?is)(\.left-column\s*\{[^}]*?\btop:\s*)48px(\s*;)', '${1}0${2}'
        $updated = $updated -replace '(?is)(\.left-column\s*\{[^}]*?\bheight:\s*)calc\(100vh\s*-\s*48px\)(\s*;)', '${1}100vh${2}'
    }

    $updated | Set-Content $OutputFile -Encoding UTF8
}

function New-TrainingCampLessonOutput {
    param(
        [string]$InputFile,
        [string]$OutputFile,
        [string]$CampKey,
        [string]$Title,
        [string]$UtilsReplacement
    )

    Update-PageWithUtils -InputFile $InputFile -OutputFile $OutputFile -UtilsReplacement $UtilsReplacement
    $content = Get-Content $OutputFile -Raw -Encoding UTF8
    $content = $content -replace '(?is)<button\b[^>]*\bclass\s*=\s*["''][^"'']*\blesson-launcher\b[^"'']*["''][^>]*>.*?</button>\s*', ''
    $content = $content -replace '(?is)<div\b(?=[^>]*\bid\s*=\s*["'']lesson-launcher-menu["''])[^>]*>.*?</div>\s*', ''
    $content = $content -replace '(?is)<title>.*?</title>', "<title>$Title</title>"
    $content = $content -replace "const requestedCamp = new URLSearchParams\(window\.location\.search\)\.get\('camp'\);\s*selectTrainingCamp\(trainingCampEmojiButtons\[requestedCamp\] \? requestedCamp : 'camp1'\);", "selectTrainingCamp('$CampKey');"
    $content | Set-Content $OutputFile -Encoding UTF8
}

function New-OutputDirectories {
    param(
        [string[]]$OutputFiles
    )

    foreach ($outputFile in $OutputFiles) {
        $parentDir = Split-Path -Path $outputFile -Parent
        if (-not [string]::IsNullOrWhiteSpace($parentDir) -and -not (Test-Path $parentDir)) {
            New-Item -Path $parentDir -ItemType Directory -Force | Out-Null
            Write-Host "  📁 Created output directory: $parentDir" -ForegroundColor DarkYellow
        }
    }
}

function Copy-RoboticsPythonFiles {
    param(
        [string]$SourceDirectory,
        [string]$DestinationDirectory
    )

    if (-not (Test-Path -LiteralPath $SourceDirectory -PathType Container)) {
        throw "Robotics source directory not found: $SourceDirectory"
    }
    if (-not (Test-Path -LiteralPath $DestinationDirectory -PathType Container)) {
        throw "Robotics Python destination directory not found: $DestinationDirectory"
    }

    $files = @(Get-ChildItem -LiteralPath $SourceDirectory -Recurse -File -Filter '*.py' -ErrorAction Stop)
    $duplicates = @($files | Group-Object -Property Name | Where-Object Count -GT 1)
    if ($duplicates.Count -gt 0) {
        throw "Cannot copy Robotics Python files with duplicate names: $($duplicates.Name -join ', ')"
    }

    foreach ($file in $files) {
        Copy-Item -LiteralPath $file.FullName -Destination (Join-Path $DestinationDirectory $file.Name) -Force -ErrorAction Stop
    }
    Write-Host "  ✓ Copied $($files.Count) Robotics Python file(s) to $DestinationDirectory" -ForegroundColor Green
}

function Copy-StudentAudioFiles {
    param(
        [string]$SourceDirectory,
        [string]$DestinationDirectory
    )

    $files = @('we_made_it.html', 'we_made_it.mp3')
    foreach ($fileName in $files) {
        $sourceFile = Join-Path $SourceDirectory $fileName
        if (-not (Test-Path -LiteralPath $sourceFile -PathType Leaf)) {
            throw "Student audio source file not found: $sourceFile"
        }
    }

    if (-not (Test-Path -LiteralPath $DestinationDirectory -PathType Container)) {
        New-Item -Path $DestinationDirectory -ItemType Directory -Force -ErrorAction Stop | Out-Null
    }

    foreach ($fileName in $files) {
        $sourceFile = Join-Path $SourceDirectory $fileName
        Copy-Item -LiteralPath $sourceFile -Destination (Join-Path $DestinationDirectory $fileName) -Force -ErrorAction Stop
    }
    Write-Host "  ✓ Copied student audio page and MP3 to $DestinationDirectory" -ForegroundColor Green
}

function Inline-SharedCssInOutput {
    param(
        [string]$OutputFile,
        [string]$CssContent
    )

    $content = Get-Content $OutputFile -Raw -Encoding UTF8
    $patternCssLink = '(?im)^\s*<link\s+rel="stylesheet"\s+href="\.\/styles\/spike-shared\.css"\s*>\s*$'
    $inlineCssBlock = "    <style>`n$CssContent`n    </style>"
    $updated = $content -replace $patternCssLink, $inlineCssBlock

    if ($updated -eq $content) {
        Write-Host "  ⚠️  No stylesheet link found in $OutputFile" -ForegroundColor Yellow
    } else {
        $updated | Set-Content $OutputFile -Encoding UTF8
        Write-Host "  ✓ Inlined spike-shared.css" -ForegroundColor Green
    }
}

function Inline-UtilsJsInOutput {
    param(
        [string]$OutputFile,
        [string]$UtilsContent
    )

    $content = Get-Content $OutputFile -Raw -Encoding UTF8
    $patternUtilsSrc = '(?im)^\s*<script\s+src="\.\/(?:utils\/)?utils\.js"><\/script>\s*$'
    $patternInlineUtils = '(?s)<script>\s*// Utility functions \(from utils\.js\).*?<\/script>'
    $inlineUtilsBlock = "    <script>`n        // Utility functions (from utils.js)`n$UtilsContent`n    </script>"

    $updated = $content -replace $patternUtilsSrc, $inlineUtilsBlock

    if ($updated -eq $content) {
        $updated = $content -replace $patternInlineUtils, $inlineUtilsBlock
    }

    if ($updated -eq $content) {
        $updated = $content -replace '(?is)</body>', "$inlineUtilsBlock`n</body>"
    }

    if ($updated -eq $content) {
        Write-Host "  ⚠️  No suitable insertion point found for utils.js in $OutputFile" -ForegroundColor Yellow
    } else {
        $updated | Set-Content $OutputFile -Encoding UTF8
        Write-Host "  ✓ Inlined utils.js" -ForegroundColor Green
    }
}

function Inline-SharedJsInOutput {
    param(
        [string]$OutputFile,
        [string]$JsContent
    )

    $content = Get-Content $OutputFile -Raw -Encoding UTF8
    $patternJsLink = '(?im)^\s*<script\s+src="\.\/scripts\/spike-shared\.js"><\/script>\s*$'
    $inlineJsBlock = "    <script>`n        // Shared script (from scripts/spike-shared.js)`n$JsContent`n    </script>"
    $updated = $content -replace $patternJsLink, $inlineJsBlock

    if ($updated -eq $content) {
        $updated = $content -replace '(?is)</body>', "$inlineJsBlock`n</body>"
    }

    if ($updated -eq $content) {
        Write-Host "  ⚠️  No suitable insertion point found for JS in $OutputFile" -ForegroundColor Yellow
    } else {
        $updated | Set-Content $OutputFile -Encoding UTF8
        Write-Host "  ✓ Inlined spike-shared.js" -ForegroundColor Green
    }
}

function Inline-FigureImagesInOutput {
    param(
        [string]$OutputFile,
        [string]$ImagesDirectory,
        [string]$UrlPrefix = './images/'
    )

    $content = Get-Content $OutputFile -Raw -Encoding UTF8
    $updated = $content
    $imageCount = 0

    foreach ($imageFile in Get-ChildItem -LiteralPath $ImagesDirectory -File -Recurse -ErrorAction Stop | Where-Object Extension -Match '^\.(jpe?g|png)$') {
        $relativePath = $UrlPrefix + $imageFile.FullName.Substring($ImagesDirectory.Length).TrimStart('\', '/').Replace('\', '/')
        $encodedPath = $relativePath.Replace(' ', '%20')
        if (-not $updated.Contains("'$relativePath'") -and -not $updated.Contains('"' + $relativePath + '"') -and
            -not $updated.Contains("'$encodedPath'") -and -not $updated.Contains('"' + $encodedPath + '"')) {
            continue
        }

        $base64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($imageFile.FullName))
        $mediaType = if ($imageFile.Extension -match '^\.png$') { 'image/png' } else { 'image/jpeg' }
        $dataUri = "data:${mediaType};base64,$base64"
        $updated = $updated.Replace("'$relativePath'", "'$dataUri'")
        $updated = $updated.Replace('"' + $relativePath + '"', '"' + $dataUri + '"')
        $updated = $updated.Replace("'$encodedPath'", "'$dataUri'")
        $updated = $updated.Replace('"' + $encodedPath + '"', '"' + $dataUri + '"')
        $imageCount++
    }

    if ($updated -ne $content) {
        $updated | Set-Content $OutputFile -Encoding UTF8
        Write-Host "  ✓ Inlined $imageCount image(s)" -ForegroundColor Green
    }
}

function Restore-OriginalOutputFiles {
    param(
        [hashtable]$OriginalFiles
    )

    foreach ($filePath in $OriginalFiles.Keys) {
        $OriginalFiles[$filePath] | Set-Content $filePath -Encoding UTF8
        Write-Host "  ↺ Restored: $(Split-Path $filePath -Leaf)" -ForegroundColor DarkGreen
    }
}

function Inline-RoboticsCopyFiles {
    param(
        [string]$OutputFile,
        [string]$RoboticsDirectory,
        [string]$PythonDirectory
    )

    $content = Get-Content -LiteralPath $OutputFile -Raw -Encoding UTF8
    foreach ($source in @(
        @{ Directory = $RoboticsDirectory; UrlPrefix = './Robotics/' },
        @{ Directory = $PythonDirectory; UrlPrefix = './Python/' }
    )) {
        foreach ($file in Get-ChildItem -LiteralPath $source.Directory -File -Recurse -Filter '*.py') {
            $relativePath = $source.UrlPrefix + $file.FullName.Substring($source.Directory.Length).TrimStart('\', '/').Replace('\', '/')
            $encodedPath = $relativePath.Replace(' ', '%20')
            $base64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($file.FullName))
            foreach ($path in @($relativePath, $encodedPath) | Select-Object -Unique) {
                $attribute = 'data-copy-file="' + $path + '"'
                $content = $content.Replace($attribute, $attribute + ' data-copy-source="' + $base64 + '"')
            }
        }
    }

    if ($content -match 'data-copy-file="[^"]+"(?!\s+data-copy-source=)') {
        throw 'A Robotics copy button references a Python file that could not be inlined.'
    }
    $content | Set-Content -LiteralPath $OutputFile -Encoding UTF8
}

function Inline-RoboticsMarkdownFiles {
    param(
        [string]$OutputFile,
        [string]$RoboticsDirectory
    )

    $content = Get-Content -LiteralPath $OutputFile -Raw -Encoding UTF8
    foreach ($file in Get-ChildItem -LiteralPath $RoboticsDirectory -File -Recurse -Filter '*.md') {
        $relativePath = './Robotics/' + $file.FullName.Substring($RoboticsDirectory.Length).TrimStart('\', '/').Replace('\', '/')
        $encodedPath = $relativePath.Replace(' ', '%20')
        $base64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($file.FullName))
        foreach ($path in @($relativePath, $encodedPath) | Select-Object -Unique) {
            $attribute = 'data-markdown-file="' + $path + '"'
            $content = $content.Replace($attribute, $attribute + ' data-markdown-source="' + $base64 + '"')
            $snippetAttribute = "textFile: '$path'"
            $content = $content.Replace(
                $snippetAttribute,
                $snippetAttribute + ",`n                    textSource: '$base64'"
            )
        }
    }

    if ($content -match 'data-markdown-file="[^"]+"(?!\s+data-markdown-source=)') {
        throw 'A Robotics requirements button references a Markdown file that could not be inlined.'
    }
    $content | Set-Content -LiteralPath $OutputFile -Encoding UTF8
}

# Check if required files exist
$filesToCheck = @($IndexFile, $TrainingCampFile, $ChallengesLibraryFile, $StylesFile, $ScriptsFile, $UtilsFile)
if (-not $SkipSensorsPython) {
    $filesToCheck += $SensorsPythonFile
}

foreach ($file in $filesToCheck) {
    if (-not (Test-Path $file)) {
        Write-Error "❌ Error: $file not found!"
        exit 1
    }
}

# Ensure output directories exist
$outputFiles = @($IndexOutputFile, $TrainingCampOutputFile, $RobotShuffleOutputFile, $GarageOutputFile, $HayBaleOutputFile, $SensorsOutputFile, $MazeOutputFile, $LineFollowerOutputFile, $TrainingCampLineCounterOutputFile, $ChallengesLibraryOutputFile)
if (-not $SkipSensorsPython) {
    $outputFiles += $SensorsPythonOutputFile
}

New-OutputDirectories -OutputFiles $outputFiles

try {
    # Read the utils.js file once
    $utilsContent = Get-Content $UtilsFile -Raw -Encoding UTF8
    $utilsReplacement = ''
    
    Write-Host "`n📋 Processing files:" -ForegroundColor Yellow
    
    # Process index.html
    Write-Host "  → index.html" -ForegroundColor Cyan
    $indexInputFile = Get-PreferredInputFile -SourceFile $IndexFile -OutputFile $IndexOutputFile
    Update-PageWithUtils -InputFile $indexInputFile -OutputFile $IndexOutputFile -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $IndexOutputFile -Leaf)" -ForegroundColor Green
    
    # Process training_camp.html
    Write-Host "  → training_camp.html" -ForegroundColor Cyan
    $trainingCampInputFile = Get-PreferredInputFile -SourceFile $TrainingCampFile -OutputFile $TrainingCampOutputFile
    Update-PageWithUtils -InputFile $trainingCampInputFile -OutputFile $TrainingCampOutputFile -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $TrainingCampOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp Robot Shuffle" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $RobotShuffleOutputFile -CampKey 'camp1' -Title 'Training Camp Robot Shuffle' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $RobotShuffleOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp Garage" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $GarageOutputFile -CampKey 'camp2' -Title 'Training Camp Garage' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $GarageOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp Hay Bale" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $HayBaleOutputFile -CampKey 'camp3' -Title 'Training Camp Hay Bale' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $HayBaleOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp Sensors" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $SensorsOutputFile -CampKey 'camp4' -Title 'Training Camp Sensors' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $SensorsOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp Maze" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $MazeOutputFile -CampKey 'camp5' -Title 'Training Camp Maze' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $MazeOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp LineFollower" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $LineFollowerOutputFile -CampKey 'camp6' -Title 'Training Camp LineFollower' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $LineFollowerOutputFile -Leaf)" -ForegroundColor Green

    Write-Host "  → Training Camp Line Counter" -ForegroundColor Cyan
    New-TrainingCampLessonOutput -InputFile $TrainingCampFile -OutputFile $TrainingCampLineCounterOutputFile -CampKey 'camp7' -Title 'Training Camp Line Counter' -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $TrainingCampLineCounterOutputFile -Leaf)" -ForegroundColor Green
    
    # Process challenges_library.html
    Write-Host "  → challenges_library.html" -ForegroundColor Cyan
    $challengesLibraryInputFile = Get-PreferredInputFile -SourceFile $ChallengesLibraryFile -OutputFile $ChallengesLibraryOutputFile
    Update-PageWithUtils -InputFile $challengesLibraryInputFile -OutputFile $ChallengesLibraryOutputFile -UtilsReplacement $utilsReplacement
    Write-Host "    ✓ Created $(Split-Path $ChallengesLibraryOutputFile -Leaf)" -ForegroundColor Green
    
    # Process robotics.html (if not skipped)
    if (-not $SkipSensorsPython) {
        Write-Host "  → robotics.html" -ForegroundColor Cyan
        Update-PageWithUtils -InputFile $SensorsPythonFile -OutputFile $SensorsPythonOutputFile -UtilsReplacement $utilsReplacement
        Write-Host "    ✓ Created $(Split-Path $SensorsPythonOutputFile -Leaf)" -ForegroundColor Green

    }
    
    # Display file information
    Write-Host "`n📊 File Information:" -ForegroundColor Yellow
    Write-Host "  • $IndexOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $IndexOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $TrainingCampOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $TrainingCampOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $RobotShuffleOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $RobotShuffleOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $GarageOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $GarageOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $HayBaleOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $HayBaleOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $SensorsOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $SensorsOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $MazeOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $MazeOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $LineFollowerOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $LineFollowerOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $TrainingCampLineCounterOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $TrainingCampLineCounterOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  • $ChallengesLibraryOutputFile" -ForegroundColor Cyan
    Write-Host "    Size: $([math]::Round((Get-Item $ChallengesLibraryOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    if (-not $SkipSensorsPython) {
        Write-Host "  • $SensorsPythonOutputFile" -ForegroundColor Cyan
        Write-Host "    Size: $([math]::Round((Get-Item $SensorsPythonOutputFile).Length / 1KB, 2)) KB" -ForegroundColor Gray
    }
    
    Write-Host "`n✅ All files are ready for copy-paste to Google Sites." -ForegroundColor Green

    # Temporarily inline utils/shared CSS/shared JS before manual copy for Google Sites embedding.
    Write-Host "`n🔄 Preparing for inline embedding (optional)..." -ForegroundColor Yellow
    
    $cssContent = Get-Content $StylesFile -Raw -Encoding UTF8
    $cssContent = $cssContent -replace '(?im)(\bpadding:\s*)50px\s+2px\s+2px\s+2px\s*;', '${1}0px 2px 2px 2px;'
    $cssContent = $cssContent -replace '(?is)(\.left-column\s*\{[^}]*?\btop:\s*)50px(\s*;)', '${1}0px${2}'
    $jsContent = Get-Content $ScriptsFile -Raw -Encoding UTF8
    
    $allOutputFiles = @($IndexOutputFile, $TrainingCampOutputFile, $RobotShuffleOutputFile, $GarageOutputFile, $HayBaleOutputFile, $SensorsOutputFile, $MazeOutputFile, $LineFollowerOutputFile, $TrainingCampLineCounterOutputFile, $ChallengesLibraryOutputFile)
    if (-not $SkipSensorsPython) {
        $allOutputFiles += $SensorsPythonOutputFile
    }
    
    $originalOutputContent = @{}
    foreach ($outputFile in $allOutputFiles) {
        $originalOutputContent[$outputFile] = Get-Content $outputFile -Raw -Encoding UTF8
        Inline-UtilsJsInOutput -OutputFile $outputFile -UtilsContent $utilsContent
        Inline-SharedCssInOutput -OutputFile $outputFile -CssContent $cssContent
        Inline-SharedJsInOutput -OutputFile $outputFile -JsContent $jsContent
    }
    
    foreach ($outputFile in $allOutputFiles) {
        Inline-FigureImagesInOutput -OutputFile $outputFile -ImagesDirectory $ImagesDirectory
        Inline-RoboticsMarkdownFiles -OutputFile $outputFile -RoboticsDirectory (Join-Path $ProjectRoot 'Robotics')
    }

    if (-not $SkipSensorsPython) {
        foreach ($roboticsOutput in @($SensorsPythonOutputFile)) {
            Inline-FigureImagesInOutput -OutputFile $roboticsOutput -ImagesDirectory (Join-Path $ProjectRoot 'Robotics\Line Follower') -UrlPrefix './Robotics/Line Follower/'
            try {
                Inline-RoboticsCopyFiles -OutputFile $roboticsOutput -RoboticsDirectory (Join-Path $ProjectRoot 'Robotics') -PythonDirectory (Join-Path $ProjectRoot 'Python')
            } catch {
                Restore-OriginalOutputFiles -OriginalFiles $originalOutputContent
                throw
            }
            $roboticsContent = Get-Content $roboticsOutput -Raw -Encoding UTF8
            $roboticsContent = $roboticsContent.Replace('href="./Python/', 'href="https://edking21.github.io/Spike-Editor/Python/')
            $roboticsContent = $roboticsContent.Replace('href="./Robotics/', 'href="https://edking21.github.io/Spike-Editor/Robotics/')
            $roboticsContent | Set-Content $roboticsOutput -Encoding UTF8
        }
    }
    
    if (-not $SkipDriveCopies) {
        Copy-StudentAudioFiles -SourceDirectory $PSScriptRoot -DestinationDirectory $StudentAudioDestination
    } else {
        Write-Host "  ℹ️  Skipped Google Drive file copies." -ForegroundColor DarkYellow
    }

    try {
        # Step 4: Copy to clipboard (fully automated)
        Write-Host "`n📋 Select file to copy to clipboard:" -ForegroundColor Yellow
        Write-Host "  1. Main Index" -ForegroundColor Cyan
        Write-Host "  2. Training Camp" -ForegroundColor Cyan
        Write-Host "  3. Challenges Library" -ForegroundColor Cyan
        if (-not $SkipSensorsPython) {
            Write-Host "  4. Robotics projects (also copy Robotics Python files and voice recording video)" -ForegroundColor Cyan
            Write-Host "  5. Training Camp Robot Shuffle" -ForegroundColor Cyan
            Write-Host "  6. Training Camp Garage" -ForegroundColor Cyan
            Write-Host "  7. Training Camp Hay Bale" -ForegroundColor Cyan
            Write-Host "  8. Training Camp Sensors" -ForegroundColor Cyan
            Write-Host "  9. Training Camp Maze" -ForegroundColor Cyan
            Write-Host "  10. Training Camp Line Follower" -ForegroundColor Cyan
            Write-Host "  11. Training Camp Line Counter" -ForegroundColor Cyan
            Write-Host "  12. Skip" -ForegroundColor Cyan
            $maxChoice = '12'
        } else {
            Write-Host "  4. Training Camp Robot Shuffle" -ForegroundColor Cyan
            Write-Host "  5. Training Camp Garage" -ForegroundColor Cyan
            Write-Host "  6. Training Camp Hay Bale" -ForegroundColor Cyan
            Write-Host "  7. Training Camp Sensors" -ForegroundColor Cyan
            Write-Host "  8. Training Camp Maze" -ForegroundColor Cyan
            Write-Host "  9. Training Camp LineFollower" -ForegroundColor Cyan
            Write-Host "  10. Skip" -ForegroundColor Cyan
            $maxChoice = '10'
        }
        
        $clipboardChoice = (Read-Host "  Enter choice (1-$maxChoice)").Trim()

        switch ($clipboardChoice) {
            '1' {
                Get-Content $IndexOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                Write-Host "`n✓ $(Split-Path $IndexOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
            }
            '2' {
                Get-Content $TrainingCampOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                Write-Host "`n✓ $(Split-Path $TrainingCampOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
            }
            '3' {
                Get-Content $ChallengesLibraryOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                Write-Host "`n✓ $(Split-Path $ChallengesLibraryOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
            }
            '4' {
                if (-not $SkipSensorsPython) {
                    Get-Content $SensorsPythonOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $SensorsPythonOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                } else {
                    Get-Content $RobotShuffleOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $RobotShuffleOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                }
            }
            '5' {
                if (-not $SkipSensorsPython) {
                    Get-Content $RobotShuffleOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $RobotShuffleOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                } else {
                    Get-Content $GarageOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $GarageOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                }
                Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
            }
            '6' {
                if (-not $SkipSensorsPython) {
                    Get-Content $GarageOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $GarageOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                } else {
                    Get-Content $HayBaleOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $HayBaleOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                }
            }
            '7' {
                if (-not $SkipSensorsPython) {
                    Get-Content $HayBaleOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $HayBaleOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                } else {
                    Get-Content $SensorsOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $SensorsOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                }
            }
            '8' {
                if (-not $SkipSensorsPython) {
                    Get-Content $SensorsOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $SensorsOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                } else {
                    Get-Content $MazeOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $MazeOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                }
            }
            '9' {
                if (-not $SkipSensorsPython) {
                    Get-Content $MazeOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $MazeOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                } else {
                    Get-Content $LineFollowerOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $LineFollowerOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                }
            }
            '10' {
                if (-not $SkipSensorsPython) {
                    Get-Content $LineFollowerOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                    Write-Host "`n✓ $(Split-Path $LineFollowerOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                    Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
                } else {
                    Write-Host "`n✓ Skipped clipboard copy." -ForegroundColor Gray
                }
            }
            '11' {
                Get-Content $TrainingCampLineCounterOutputFile -Raw -Encoding UTF8 | Set-Clipboard
                Write-Host "`n✓ $(Split-Path $TrainingCampLineCounterOutputFile -Leaf) copied to clipboard!" -ForegroundColor Green
                Write-Host "  Ready to paste into Google Sites" -ForegroundColor Green
            }
            default {
                Write-Host "`n✓ Skipped clipboard copy." -ForegroundColor Gray
            }
        }
    } catch {
        Write-Host "  ℹ️  Skipping user interaction (headless mode detected)" -ForegroundColor Gray
    }
    
    try {
        if (-not $SkipDriveCopies -and -not $SkipSensorsPython -and $clipboardChoice -eq '4') {
            Copy-RoboticsPythonFiles -SourceDirectory (Join-Path $ProjectRoot 'Robotics') -DestinationDirectory $RoboticsPythonDestination
            $videoSource = Join-Path $ProjectRoot 'Robotics\Maze\voice_recording.mp4'
            if (-not (Test-Path -LiteralPath $videoSource -PathType Leaf)) {
                throw "Student video source file not found: $videoSource"
            }
            if (-not (Test-Path -LiteralPath $StudentVideoDestination -PathType Container)) {
                New-Item -Path $StudentVideoDestination -ItemType Directory -Force -ErrorAction Stop | Out-Null
            }
            Copy-Item -LiteralPath $videoSource -Destination (Join-Path $StudentVideoDestination 'voice_recording.mp4') -Force -ErrorAction Stop
            Write-Host "  ✓ Copied voice recording video to $StudentVideoDestination" -ForegroundColor Green
        }
    } finally {
        # Restore original files (remove temp inlined content)
        Write-Host "`n♻️  Restoring original files..." -ForegroundColor Yellow
        Restore-OriginalOutputFiles -OriginalFiles $originalOutputContent
    }
    
    Write-Host "`n🎉 Deployment preparation complete!" -ForegroundColor Green
    Write-Host "`n✅ Your HTML is ready in the clipboard!" -ForegroundColor Green
    Write-Host "`n📝 Next step:" -ForegroundColor Cyan
    Write-Host "  → Paste into your Google Sites page (Ctrl+V)" -ForegroundColor Gray
    Write-Host ""

} catch {
    Write-Error "Error during processing: $_"
    exit 1
}
