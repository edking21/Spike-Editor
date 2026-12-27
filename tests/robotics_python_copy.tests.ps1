$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Path $PSScriptRoot -Parent
$mergeScript = Join-Path $projectRoot 'utils\merge_for_sites_enhanced.ps1'
$testDirectory = Join-Path ([System.IO.Path]::GetTempPath()) ("spike-python-copy-test-" + [guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $testDirectory | Out-Null

function Read-Host {
    param([string]$Prompt)
    return $global:spikePythonCopyTestChoice
}

function Set-Clipboard {
    param([Parameter(ValueFromPipeline = $true)][string]$Value)
    process { [System.IO.File]::WriteAllText($global:spikePythonCopyTestClipboard, $Value) }
}

try {
    $destination = Join-Path $testDirectory 'destination'
    New-Item -ItemType Directory -Path $destination | Out-Null
    $outputs = @{
        IndexOutputFile = (Join-Path $testDirectory 'index.html')
        TrainingCampOutputFile = (Join-Path $testDirectory 'training.html')
        ChallengesLibraryOutputFile = (Join-Path $testDirectory 'challenges.html')
        SensorsPythonOutputFile = (Join-Path $testDirectory 'robotics.html')
        RoboticsPythonDestination = $destination
        StudentAudioDestination = (Join-Path $testDirectory 'student-audio')
    }

    $global:spikePythonCopyTestClipboard = Join-Path $testDirectory 'clipboard.html'
    $sourceFile = Join-Path $projectRoot 'Robotics\Line Follower\pid_double_diamond.py'
    $copiedFile = Join-Path $destination 'pid_double_diamond.py'
    Set-Content -LiteralPath $copiedFile -Value 'old version'
    $global:spikePythonCopyTestChoice = '4'
    & $mergeScript @outputs
    if ((Get-FileHash -LiteralPath $sourceFile).Hash -ne (Get-FileHash -LiteralPath $copiedFile).Hash) {
        throw 'Option 4 did not replace the destination file with the Robotics source.'
    }
    $clipboard = Get-Content -LiteralPath $global:spikePythonCopyTestClipboard -Raw -Encoding UTF8
    $sensorFiles = @(
        'sensor_three_touch_near.py',
        'getting_started_sensors.py',
        'sensor_four_square.py'
    )
    foreach ($name in $sensorFiles) {
        $sensorSource = Join-Path $projectRoot "Robotics\Sensors\$name"
        $sensorCopy = Join-Path $destination $name
        if (-not (Test-Path -LiteralPath $sensorCopy) -or
            (Get-FileHash -LiteralPath $sensorSource).Hash -ne (Get-FileHash -LiteralPath $sensorCopy).Hash) {
            throw "Option 4 did not copy $name."
        }
        $copyButton = [regex]::Escape("data-copy-file=`"./Robotics/Sensors/$name`"") +
            '\s+data-copy-source="[^"]+"'
        if (-not [regex]::IsMatch($clipboard, $copyButton)) {
            throw "Clipboard output does not include the embedded source for $name."
        }
    }
    foreach ($pythonFile in @('maze_runner_asyncronous.py', 'maze_runner_if_elif.py')) {
        $copyButton = [regex]::Escape("data-copy-file=`"./Python/$pythonFile`"") +
            '\s+data-copy-source="[^"]+"'
        if (-not [regex]::IsMatch($clipboard, $copyButton)) {
            throw "Clipboard output does not include the embedded source for $pythonFile."
        }
    }
    $requirementFiles = @(
        './Robotics/Line%20Follower/requirements.md',
        './Robotics/Sensors/requirements.md',
        './Robotics/Maze/requirements.md',
        './Robotics/Line%20Counter/requirements.md'
    )
    foreach ($requirementsFile in $requirementFiles) {
        $requirementsButton = [regex]::Escape("data-markdown-file=`"$requirementsFile`"") +
            '\s+data-markdown-source="[^"]+"\s+data-view-label="[^"]+"\s+data-hide-label="[^"]+"'
        if (-not [regex]::IsMatch($clipboard, $requirementsButton) -or
            -not $clipboard.Contains('aria-controls="sensor-requirements"')) {
            throw "Clipboard output does not include the embedded requirements toggle for $requirementsFile."
        }
    }
    if (-not $clipboard.Contains('id="sensor-requirements"') -or
        -not $clipboard.Contains('id="maze-requirements"') -or
        -not $clipboard.Contains('id="line-counter-requirements"') -or
        -not $clipboard.Contains("button.textContent = button.dataset.hideLabel;") -or
        -not $clipboard.Contains('item.value = Number(listItem[1]);')) {
        throw 'Clipboard output does not provide the reusable inline requirements toggle.'
    }
    if (-not $clipboard.Contains("'https://edking21.github.io/Spike-Editor/'") -or
        -not $clipboard.Contains("const copiedWithFallback = window.self !== window.top && fallbackCopyText(source);")) {
        throw 'Clipboard output does not include the embedded-page clipboard fallbacks.'
    }

    Set-Content -LiteralPath $copiedFile -Value 'unchanged'
    $global:spikePythonCopyTestChoice = '1'
    & $mergeScript @outputs
    if ((Get-Content -LiteralPath $copiedFile -Raw).Trim() -ne 'unchanged') {
        throw 'Option 1 unexpectedly copied Robotics Python files.'
    }

    $global:spikePythonCopyTestChoice = '4'
    & $mergeScript @outputs -SkipSensorsPython
    if ((Get-Content -LiteralPath $copiedFile -Raw).Trim() -ne 'unchanged') {
        throw 'SkipSensorsPython option 4 unexpectedly copied Robotics Python files.'
    }

    $tokens = $null
    $parseErrors = $null
    $ast = [System.Management.Automation.Language.Parser]::ParseFile($mergeScript, [ref]$tokens, [ref]$parseErrors)
    if ($parseErrors.Count -gt 0) {
        throw "Failed to parse merge script: $parseErrors"
    }
    $copyFunction = $ast.Find({
        param($node)
        $node -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $node.Name -eq 'Copy-RoboticsPythonFiles'
    }, $true)
    Invoke-Expression $copyFunction.Extent.Text

    $source = Join-Path $testDirectory 'source'
    $nested = Join-Path $source 'nested'
    New-Item -ItemType Directory -Path $nested -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $source 'first.py') -Value 'first'
    Set-Content -LiteralPath (Join-Path $nested 'second.py') -Value 'second'
    Set-Content -LiteralPath (Join-Path $nested 'ignored.txt') -Value 'ignored'
    Copy-RoboticsPythonFiles -SourceDirectory $source -DestinationDirectory $destination
    if (-not (Test-Path -LiteralPath (Join-Path $destination 'first.py')) -or
        -not (Test-Path -LiteralPath (Join-Path $destination 'second.py')) -or
        (Test-Path -LiteralPath (Join-Path $destination 'ignored.txt'))) {
        throw 'Copy did not flatten nested Python files or excluded a non-Python file incorrectly.'
    }

    Set-Content -LiteralPath (Join-Path $nested 'first.py') -Value 'duplicate'
    Set-Content -LiteralPath (Join-Path $destination 'first.py') -Value 'existing'
    $duplicateError = $null
    try {
        Copy-RoboticsPythonFiles -SourceDirectory $source -DestinationDirectory $destination
    } catch {
        $duplicateError = $_
    }
    if (-not $duplicateError -or "$duplicateError" -notmatch 'duplicate names: first\.py' -or
        (Get-Content -LiteralPath (Join-Path $destination 'first.py') -Raw).Trim() -ne 'existing') {
        throw 'Duplicate source names were not rejected before copying.'
    }

    $missingError = $null
    try {
        Copy-RoboticsPythonFiles -SourceDirectory $source -DestinationDirectory (Join-Path $testDirectory 'missing')
    } catch {
        $missingError = $_
    }
    if (-not $missingError -or "$missingError" -notmatch 'destination directory not found') {
        throw 'A missing destination was not reported.'
    }

    Write-Host 'Robotics Python copy tests passed.'
} finally {
    Remove-Variable -Name spikePythonCopyTestChoice -Scope Global -ErrorAction SilentlyContinue
    Remove-Variable -Name spikePythonCopyTestClipboard -Scope Global -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $testDirectory -Recurse -Force
}
