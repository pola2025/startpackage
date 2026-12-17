#requires -Version 7.0
# AI 작업실 설치 파일을 만든다. 결과: dist\AI-Workroom-Setup.exe
param(
    [string]$Version = '1.0.0',
    [string]$TerminalArchive,
    [string]$MakeNsis = (Join-Path $env:LOCALAPPDATA 'electron-builder\Cache\nsis\nsis-3.0.4.1\makensis.exe')
)
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$repo = (Resolve-Path (Join-Path $here '..\..')).Path
$dist = Join-Path $here 'dist'
$files = Join-Path $dist 'files'
$kit = Join-Path $dist 'kit'
foreach ($dir in $files, $kit) {
    if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
    [void](New-Item -ItemType Directory -Force $dir)
}

$terminalVersion = '1.25.3131.0'
if (-not $TerminalArchive) {
    $TerminalArchive = Join-Path $dist "WindowsTerminal-$terminalVersion-x64.zip"
    if (-not (Test-Path $TerminalArchive)) {
        Invoke-WebRequest "https://github.com/microsoft/terminal/releases/download/v$terminalVersion/Microsoft.WindowsTerminal_${terminalVersion}_x64.zip" -OutFile $TerminalArchive
    }
}
if ((Get-FileHash $TerminalArchive).Hash -ne '273d6f1502eca1b5bd95c43f5d4d7ec72cc503df340102f8659717e5bead3437') { throw 'Windows Terminal 압축 파일의 해시가 다릅니다.' }
Expand-Archive $TerminalArchive $dist -Force
Move-Item (Join-Path $dist "terminal-$terminalVersion") (Join-Path $files 'terminal-host')
[void](New-Item -ItemType File (Join-Path $files 'terminal-host\.portable'))
[void](New-Item -ItemType Directory (Join-Path $files 'terminal-host\settings'))
Copy-Item (Join-Path $here 'terminal-settings.json') (Join-Path $files 'terminal-host\settings\settings.json')
Copy-Item (Join-Path $here 'app.ico') $files
# Windows PowerShell 5.1은 BOM이 있어야 한글을 읽는다.
[IO.File]::WriteAllText((Join-Path $files 'shell.ps1'), [IO.File]::ReadAllText((Join-Path $here 'shell.ps1')), [Text.UTF8Encoding]::new($true))

$exe = Join-Path $files 'AIWorkroom.exe'
& (Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe') /nologo /target:winexe /platform:anycpu /optimize+ /codepage:65001 "/win32icon:$(Join-Path $here 'app.ico')" /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.Web.Extensions.dll "/out:$exe" (Join-Path $here 'App.cs')
if ($LASTEXITCODE) { throw '프로그램 빌드 실패' }
if ((Start-Process $exe '--self-check' -Wait -PassThru).ExitCode) { throw '자체 점검 실패' }

# 수강생이 받는 키트와 같은 파일을 넣는다.
Expand-Archive (Join-Path $repo 'private\education-course\assets\downloads\bas_mkt-agent-kit.zip') $kit

$setup = Join-Path $dist 'AI-Workroom-Setup.exe'
& $MakeNsis /V2 /INPUTCHARSET UTF8 "/DOUTPUT=$setup" "/DVERSION=$Version" "/DFILES=$files" "/DKITFILES=$kit" (Join-Path $here 'installer.nsi')
if ($LASTEXITCODE) { throw '설치 파일 만들기 실패' }
Get-Item $setup | Select-Object FullName, Length
