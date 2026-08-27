; 喝一杯水 (WaterReminder) — Inno Setup 安装包脚本
#define MyAppName "喝一杯水"
#define MyAppExeName "喝一杯水.exe"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "WaterReminder Team"
#define MyAppURL "https://github.com/your-org/WaterReminder"

[Setup]
AppId={{D3F76A58-8C4E-4B79-99E1-8B35921D391A}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\WaterReminder
DefaultGroupName=WaterReminder
DisableProgramGroupPage=yes
OutputDir=installers
OutputBaseFilename=WaterReminder-Setup-{#MyAppVersion}
SetupIconFile=src\build\icon.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=lowest
UninstallDisplayName=Uninstall {#MyAppName}
UninstallDisplayIcon={app}\{#MyAppExeName}

[Languages]
Name: "chinesesimplified"; MessagesFile: "compiler:Languages\ChineseSimplified.isl"

[Tasks]
Name: "desktopicon"; Description: "创建桌面快捷方式"; GroupDescription: "附加图标:"; Flags: checkedonce

[Files]
Source: "installers\win-unpacked\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "立即运行 {#MyAppName}"; Flags: nowait postinstall skipifsilent

[Code]
const
  REG_KEY = 'Software\WaterReminder';

var
  PrevInstallDir: String;

function InitializeSetup(): Boolean;
begin
  Result := True;
  PrevInstallDir := '';
  RegQueryStringValue(HKCU, REG_KEY, 'InstallDir', PrevInstallDir);
end;

procedure InitializeWizard;
begin
  if (PrevInstallDir <> '') and (DirExists(PrevInstallDir)) then
    WizardForm.DirEdit.Text := PrevInstallDir;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
    RegWriteStringValue(HKCU, REG_KEY, 'InstallDir', ExpandConstant('{app}'));
end;
