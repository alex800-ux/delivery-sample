!ifndef SOURCE_DIR
!define SOURCE_DIR ".."
!endif
!ifndef OUT_DIR
!define OUT_DIR "."
!endif

Unicode True
Name "Вечерний вестник"
OutFile "${OUT_DIR}/EveningHerald-Setup.exe"
InstallDir "$APPDATA\EveningHerald"
RequestExecutionLevel user
CRCCheck on
SetCompressor lzma

Page directory
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles

Section "Установка газеты" SectionMain
  SetOutPath $INSTDIR
  File "/oname=index.html" "${SOURCE_DIR}/index.html"
  File "/oname=styles.css" "${SOURCE_DIR}/styles.css"
  File "/oname=app.js" "${SOURCE_DIR}/app.js"
  File "/oname=news.js" "${SOURCE_DIR}/news.js"
  File "/oname=README.md" "${SOURCE_DIR}/README.md"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateDirectory "$SMPROGRAMS\Вечерний вестник"
  CreateShortcut "$SMPROGRAMS\Вечерний вестник\Открыть газету.lnk" "$INSTDIR\index.html"
  CreateShortcut "$SMPROGRAMS\Вечерний вестник\Удалить газету.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Вечерний вестник.lnk" "$INSTDIR\index.html"
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Вечерний вестник.lnk"
  Delete "$SMPROGRAMS\Вечерний вестник\Открыть газету.lnk"
  Delete "$SMPROGRAMS\Вечерний вестник\Удалить газету.lnk"
  RmDir "$SMPROGRAMS\Вечерний вестник"
  Delete "$INSTDIR\index.html"
  Delete "$INSTDIR\styles.css"
  Delete "$INSTDIR\app.js"
  Delete "$INSTDIR\news.js"
  Delete "$INSTDIR\README.md"
  Delete "$INSTDIR\Uninstall.exe"
  RmDir "$INSTDIR"
SectionEnd
