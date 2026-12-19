; Always show the install/uninstall details list (overrides nevershow).
!macro customHeader
  ShowInstDetails show
  ShowUninstDetails show
!macroend

; Runs after app files are extracted — keep the log visible and add stage lines.
; (7z extraction often has little/no per-file output.)
!macro customInstall
  SetDetailsPrint both
  DetailPrint "Application files extracted."
  DetailPrint "Writing shortcuts and registry entries..."
  DetailPrint "Install directory: $INSTDIR"
!macroend
