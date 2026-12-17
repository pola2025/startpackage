Unicode true
RequestExecutionLevel user
ManifestDPIAware true
Name "AI 작업실"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\AIWorkroom"
SetCompressor /SOLID lzma
SetCompressorDictSize 32
ShowInstDetails nevershow
ShowUninstDetails nevershow
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "AI 작업실"
VIAddVersionKey "CompanyName" "POLARAD"
VIAddVersionKey "FileDescription" "AI 작업실 설치"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "POLARAD"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "WinVer.nsh"
!include "x64.nsh"
!define ARP "Software\Microsoft\Windows\CurrentVersion\Uninstall\AIWorkroom"
!define MUI_ICON "${FILES}\app.ico"
!define MUI_UNICON "${FILES}\app.ico"
!define MUI_FINISHPAGE_TITLE "설치가 끝났습니다"
!define MUI_FINISHPAGE_TEXT "마침을 누르면 AI 작업실이 열립니다. 목록에 있는 bas_mkt 폴더를 더블클릭하세요."
!define MUI_FINISHPAGE_RUN "$INSTDIR\AIWorkroom.exe"
!define MUI_FINISHPAGE_RUN_TEXT "AI 작업실 열기"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"

Var kit
Var backup

!macro Fail text
    MessageBox MB_ICONSTOP|MB_OK "${text}" /SD IDOK
    SetErrorLevel 2
    Abort
!macroend

; 실행 중인 파일은 바꿀 수 없으므로 설치와 제거 전에 닫혔는지 확인한다.
!macro CheckClosed file
    ${If} ${FileExists} "$INSTDIR\${file}"
        ClearErrors
        FileOpen $0 "$INSTDIR\${file}" a
        ${If} ${Errors}
            !insertmacro Fail "AI 작업실과 터미널 창을 모두 닫은 뒤 다시 실행하세요."
        ${EndIf}
        FileClose $0
    ${EndIf}
!macroend

Function .onInit
    ${IfNot} ${RunningX64}
        !insertmacro Fail "64비트 Windows가 필요합니다."
    ${EndIf}
    ${IfNot} ${AtLeastBuild} 17763
        !insertmacro Fail "Windows 10(버전 1809 이상) 또는 Windows 11이 필요합니다. Windows 업데이트를 마친 뒤 다시 실행하세요."
    ${EndIf}
    SetRegView 64
    StrCpy $kit "C:\bas_mkt"
    ${GetParameters} $0
    ClearErrors
    ${GetOptions} $0 "/KIT=" $1
    ${IfNot} ${Errors}
        StrCpy $kit $1
    ${EndIf}
    !insertmacro CheckClosed "AIWorkroom.exe"
    !insertmacro CheckClosed "terminal-host\WindowsTerminal.exe"
FunctionEnd

Section
    SetOutPath "$INSTDIR"
    File /r "${FILES}\*"

    ; 이미 키트를 쓰던 폴더면 사람이 고쳤을 수 있는 문서를 남겨 두고 새 키트를 덮는다.
    ${If} ${FileExists} "$kit\AGENTS.md"
        ${GetTime} "" "L" $0 $1 $2 $3 $4 $5 $6
        StrCpy $backup "$kit\.private\kit-backup\$2$1$0-$4$5$6"
        CreateDirectory "$backup"
        CopyFiles /SILENT "$kit\AGENTS.md" "$backup"
        CopyFiles /SILENT "$kit\rules" "$backup"
    ${EndIf}
    ClearErrors
    SetOutPath "$kit"
    File /r "${KITFILES}\*"
    ${If} ${Errors}
        !insertmacro Fail "$kit 폴더에 파일을 쓸 수 없습니다. 그 폴더를 쓰는 프로그램을 닫고 다시 실행하세요."
    ${EndIf}
    SetOutPath "$INSTDIR"
    ExecWait '"$INSTDIR\AIWorkroom.exe" --add "$kit"'

    WriteUninstaller "$INSTDIR\Uninstall.exe"
    CreateShortcut "$SMPROGRAMS\AI 작업실.lnk" "$INSTDIR\AIWorkroom.exe"
    CreateShortcut "$DESKTOP\AI 작업실.lnk" "$INSTDIR\AIWorkroom.exe"
    WriteRegStr HKCU "${ARP}" "DisplayName" "AI 작업실"
    WriteRegStr HKCU "${ARP}" "DisplayVersion" "${VERSION}"
    WriteRegStr HKCU "${ARP}" "Publisher" "POLARAD"
    WriteRegStr HKCU "${ARP}" "DisplayIcon" "$INSTDIR\AIWorkroom.exe"
    WriteRegStr HKCU "${ARP}" "InstallLocation" "$INSTDIR"
    WriteRegStr HKCU "${ARP}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
    WriteRegDWORD HKCU "${ARP}" "NoModify" 1
    WriteRegDWORD HKCU "${ARP}" "NoRepair" 1
SectionEnd

Function un.onInit
    SetRegView 64
    !insertmacro CheckClosed "AIWorkroom.exe"
    !insertmacro CheckClosed "terminal-host\WindowsTerminal.exe"
FunctionEnd

; 업무 폴더(bas_mkt)와 Codex는 지우지 않는다.
Section "Uninstall"
    Delete "$SMPROGRAMS\AI 작업실.lnk"
    Delete "$DESKTOP\AI 작업실.lnk"
    DeleteRegKey HKCU "${ARP}"
    RMDir /r "$INSTDIR\terminal-host"
    Delete "$INSTDIR\AIWorkroom.exe"
    Delete "$INSTDIR\shell.ps1"
    Delete "$INSTDIR\app.ico"
    Delete "$INSTDIR\Uninstall.exe"
    RMDir "$INSTDIR"
SectionEnd
