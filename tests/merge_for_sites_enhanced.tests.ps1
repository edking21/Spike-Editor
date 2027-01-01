$ErrorActionPreference = 'Stop'
$sourceRoot = Split-Path -Path $PSScriptRoot -Parent
$testDirectory = Join-Path ([System.IO.Path]::GetTempPath()) ("spike-merge-test-" + [guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $testDirectory | Out-Null

function Read-Host {
    param([string]$Prompt)
    return '4'
}

function Set-Clipboard {
    param([Parameter(ValueFromPipeline = $true)][string]$Value)
    process { [System.IO.File]::WriteAllText((Join-Path $testDirectory 'clipboard.html'), $Value) }
}

function Assert-Contains {
    param([string]$Content, [string]$Expected)
    if (-not $Content.Contains($Expected)) {
        throw "Expected generated output to contain: $Expected"
    }
}

try {
    $projectRoot = Join-Path $testDirectory 'project'
    New-Item -ItemType Directory -Path $projectRoot | Out-Null
    foreach ($path in @('index.html', 'training_camp.html', 'challenges_library.html', 'robotics.html', 'styles', 'scripts', 'images', 'Robotics', 'Python')) {
        Copy-Item -LiteralPath (Join-Path $sourceRoot $path) -Destination $projectRoot -Recurse
    }
    $utilsDirectory = Join-Path $projectRoot 'utils'
    New-Item -ItemType Directory -Path $utilsDirectory | Out-Null
    foreach ($fileName in @('merge_for_sites_enhanced.ps1', 'utils.js', 'we_made_it.html', 'we_made_it.mp3')) {
        Copy-Item -LiteralPath (Join-Path $sourceRoot "utils\$fileName") -Destination $utilsDirectory
    }
    $videoSource = Join-Path $projectRoot 'Robotics\Maze\voice_recording.mp4'
    Set-Content -LiteralPath $videoSource -Value 'first video version'

    $indexOutput = Join-Path $testDirectory 'index.html'
    $trainingOutput = Join-Path $testDirectory 'training.html'
    $robotShuffleOutput = Join-Path $testDirectory 'robot-shuffle.html'
    $garageOutput = Join-Path $testDirectory 'garage.html'
    $hayBaleOutput = Join-Path $testDirectory 'hay-bale.html'
    $sensorsOutput = Join-Path $testDirectory 'sensors.html'
    $mazeOutput = Join-Path $testDirectory 'maze.html'
    $lineFollowerOutput = Join-Path $testDirectory 'line-follower.html'
    $challengesOutput = Join-Path $testDirectory 'challenges.html'
    $roboticsOutput = Join-Path $testDirectory 'robotics.html'
    $trainingCampLineCounterOutput = Join-Path $testDirectory 'training-camp-line-counter.html'
    $pythonDestination = Join-Path $testDirectory 'python'
    $studentVideoDestination = Join-Path $testDirectory 'student-video'
    $studentAudioDestination = Join-Path $testDirectory 'student-audio'
    New-Item -ItemType Directory -Path $pythonDestination | Out-Null
    Set-Content -LiteralPath $roboticsOutput -Value 'stale generated output' -Encoding UTF8
    (Get-Item -LiteralPath $roboticsOutput).LastWriteTime = (Get-Date).AddDays(1)

    & (Join-Path $projectRoot 'utils\merge_for_sites_enhanced.ps1') `
        -IndexOutputFile $indexOutput `
        -TrainingCampOutputFile $trainingOutput `
        -RobotShuffleOutputFile $robotShuffleOutput `
        -GarageOutputFile $garageOutput `
        -HayBaleOutputFile $hayBaleOutput `
        -SensorsOutputFile $sensorsOutput `
        -MazeOutputFile $mazeOutput `
        -LineFollowerOutputFile $lineFollowerOutput `
        -ChallengesLibraryOutputFile $challengesOutput `
        -SensorsPythonOutputFile $roboticsOutput `
        -TrainingCampLineCounterOutputFile $trainingCampLineCounterOutput `
        -RoboticsPythonDestination $pythonDestination `
        -StudentVideoDestination $studentVideoDestination `
        -StudentAudioDestination $studentAudioDestination

    $videoCopy = Join-Path $studentVideoDestination 'voice_recording.mp4'
    if (-not (Test-Path -LiteralPath $videoCopy) -or
        (Get-FileHash -LiteralPath $videoSource).Hash -ne (Get-FileHash -LiteralPath $videoCopy).Hash) {
        throw 'Student video deployment did not copy the video.'
    }
    foreach ($fileName in @('we_made_it.html', 'we_made_it.mp3')) {
        $source = Join-Path $projectRoot "utils\$fileName"
        $copy = Join-Path $studentAudioDestination $fileName
        if (-not (Test-Path -LiteralPath $copy) -or
            (Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $copy).Hash) {
            throw "Student audio deployment did not copy $fileName."
        }
    }
    $output = Get-Content -LiteralPath $roboticsOutput -Raw -Encoding UTF8
    $clipboardContent = Get-Content -LiteralPath (Join-Path $testDirectory 'clipboard.html') -Raw -Encoding UTF8
    foreach ($content in @($output, $clipboardContent)) {
        foreach ($label in @('Sensors', 'Maze', 'Line Follower', 'Line Counter', 'Project 5')) {
            Assert-Contains $content ">$label</button>"
        }
        Assert-Contains $content 'id="sensors-project"'
        Assert-Contains $content 'id="maze-project"'
        Assert-Contains $content "document.querySelectorAll('.project-button')"
        if ($content.Contains('class="top-menu"') -or $content.Contains('stale generated output')) {
            throw 'Generated Robotics output retained navigation or used stale output as input.'
        }
    }

    Assert-Contains $clipboardContent 'data:image/png;base64,'
    $mazeImage = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'images\maze_runner_4.png')))
    Assert-Contains $clipboardContent "data:image/png;base64,$mazeImage"
    $diamondImage = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'Robotics\Line Follower\double_diamond.png')))
    Assert-Contains $clipboardContent "src=`"data:image/png;base64,$diamondImage`""
    Assert-Contains $output 'src="./Robotics/Line%20Follower/double_diamond.png"'
    $mazeCode = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'Python\maze_runner_asyncronous.py')))
    Assert-Contains $clipboardContent "data-copy-file=`"./Python/maze_runner_asyncronous.py`" data-copy-source=`"$mazeCode`""
    $diamondCode = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'Robotics\Line Follower\pid_double_diamond.py')))
    $copyButton = "data-copy-file=`"./Robotics/Line%20Follower/pid_double_diamond.py`" data-copy-source=`"$diamondCode`""
    if ([regex]::Matches($clipboardContent, [regex]::Escape($copyButton)).Count -ne 2) {
        throw 'Both double diamond copy buttons must include the Python source in the Google Sites embed.'
    }
    if ($output.Contains('data-copy-source=')) {
        throw 'Python source should only be inlined in the clipboard embed.'
    }
    Assert-Contains $clipboardContent 'data-copy-file="./Python/maze_runner_asyncronous.py"'
    Assert-Contains $clipboardContent '📋 Copy maze_runner_asyncronous.py'
    $mazeIfElifCode = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'Python\maze_runner_if_elif.py')))
    Assert-Contains $clipboardContent "data-copy-file=`"./Python/maze_runner_if_elif.py`" data-copy-source=`"$mazeIfElifCode`""
    Assert-Contains $clipboardContent '📋 Copy maze_runner_if_elif.py'
    Assert-Contains $clipboardContent 'preformatted.className = ''requirements-source'';'
    Assert-Contains $clipboardContent 'preformatted.textContent = markdown;'
    Assert-Contains $clipboardContent 'appendPythonHighlightedCode'
    Assert-Contains $clipboardContent 'fencedLines.some(line => /^\s*```python\s*$/.test(line))'
    Assert-Contains $clipboardContent 'python-builtin'
    Assert-Contains $clipboardContent 'replace(/^\s*```python\s*$/gm, '''')'
    Assert-Contains $clipboardContent 'filter(line => line.trim().length > 0)'
    $lineFollowerRequirements = [Convert]::ToBase64String(
        [System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'Robotics\Line Follower\requirements.md'))
    )
    $lineCounterRequirements = [Convert]::ToBase64String(
        [System.IO.File]::ReadAllBytes((Join-Path $projectRoot 'Robotics\Line Counter\requirements.md'))
    )
    Assert-Contains $clipboardContent "textFile: './Robotics/Line%20Follower/requirements.md',`n                    textSource: '$lineFollowerRequirements'"
    Assert-Contains $clipboardContent "textFile: './Robotics/Line%20Counter/requirements.md',`n                    textSource: '$lineCounterRequirements'"
    Assert-Contains $clipboardContent '// Shared script (from scripts/spike-shared.js)'
    Assert-Contains $clipboardContent '// Utility functions (from utils.js)'
    $trainingContent = Get-Content -LiteralPath $trainingOutput -Raw -Encoding UTF8
    Assert-Contains $trainingContent 'class="left-column"'
    if ($trainingContent.Contains('class="top-menu"')) {
        throw 'Generated Training Camp output retained the duplicate top navigation.'
    }
    foreach ($lesson in @(
        @{ Path = $robotShuffleOutput; Camp = 'camp1'; Name = 'Training Camp Robot Shuffle' },
        @{ Path = $garageOutput; Camp = 'camp2'; Name = 'Training Camp Garage' },
        @{ Path = $hayBaleOutput; Camp = 'camp3'; Name = 'Training Camp Hay Bale' },
        @{ Path = $sensorsOutput; Camp = 'camp4'; Name = 'Training Camp Sensors' },
        @{ Path = $mazeOutput; Camp = 'camp5'; Name = 'Training Camp Maze' },
        @{ Path = $lineFollowerOutput; Camp = 'camp6'; Name = 'Training Camp LineFollower' },
        @{ Path = $trainingCampLineCounterOutput; Camp = 'camp7'; Name = 'Training Camp Line Counter' }
    )) {
        $lessonContent = Get-Content -LiteralPath $lesson.Path -Raw -Encoding UTF8
        Assert-Contains $lessonContent "<title>$($lesson.Name)</title>"
        Assert-Contains $lessonContent "selectTrainingCamp('$($lesson.Camp)');"
        if ($lessonContent.Contains('class="lesson-launcher"') -or $lessonContent.Contains('id="lesson-launcher-menu"')) {
            throw "$($lesson.Name) retained the lesson switcher."
        }
    }
    Assert-Contains (Get-Content -LiteralPath $challengesOutput -Raw -Encoding UTF8) 'class="left-column"'

    $skippedDriveDestination = Join-Path $testDirectory 'skipped-drive-files'
    & (Join-Path $projectRoot 'utils\merge_for_sites_enhanced.ps1') `
        -IndexOutputFile $indexOutput `
        -TrainingCampOutputFile $trainingOutput `
        -RobotShuffleOutputFile $robotShuffleOutput `
        -GarageOutputFile $garageOutput `
        -HayBaleOutputFile $hayBaleOutput `
        -SensorsOutputFile $sensorsOutput `
        -MazeOutputFile $mazeOutput `
        -LineFollowerOutputFile $lineFollowerOutput `
        -ChallengesLibraryOutputFile $challengesOutput `
        -SensorsPythonOutputFile $roboticsOutput `
        -TrainingCampLineCounterOutputFile $trainingCampLineCounterOutput `
        -RoboticsPythonDestination $skippedDriveDestination `
        -StudentVideoDestination $skippedDriveDestination `
        -StudentAudioDestination $skippedDriveDestination `
        -SkipDriveCopies
    if (Test-Path -LiteralPath $skippedDriveDestination) {
        throw 'SkipDriveCopies unexpectedly wrote files to a Drive destination.'
    }

    Set-Content -LiteralPath $videoSource -Value 'updated video version'
    & (Join-Path $projectRoot 'utils\merge_for_sites_enhanced.ps1') `
        -IndexOutputFile $indexOutput `
        -TrainingCampOutputFile $trainingOutput `
        -RobotShuffleOutputFile $robotShuffleOutput `
        -GarageOutputFile $garageOutput `
        -HayBaleOutputFile $hayBaleOutput `
        -SensorsOutputFile $sensorsOutput `
        -MazeOutputFile $mazeOutput `
        -LineFollowerOutputFile $lineFollowerOutput `
        -ChallengesLibraryOutputFile $challengesOutput `
        -SensorsPythonOutputFile $roboticsOutput `
        -TrainingCampLineCounterOutputFile $trainingCampLineCounterOutput `
        -RoboticsPythonDestination $pythonDestination `
        -StudentVideoDestination $studentVideoDestination `
        -StudentAudioDestination $studentAudioDestination
    if ((Get-FileHash -LiteralPath $videoSource).Hash -ne (Get-FileHash -LiteralPath $videoCopy).Hash) {
        throw 'Student video deployment did not replace the previous video.'
    }
    Write-Host 'Enhanced merge regression test passed.'
} finally {
    Remove-Item -LiteralPath $testDirectory -Recurse -Force
}
