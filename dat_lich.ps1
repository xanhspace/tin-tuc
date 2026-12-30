# Cap nhat tin 30 phut mot lan khi may dang bat.
# Bo lich: Unregister-ScheduledTask -TaskName "TinTucGon"
$node = (Get-Command node).Source
$tep = Join-Path $PSScriptRoot 'cap_nhat.mjs'
$viec = New-ScheduledTaskAction -Execute 'conhost.exe' -Argument "--headless `"$node`" `"$tep`" --dua-len" -WorkingDirectory $PSScriptRoot
$lich = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30)
$caiDat = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
Register-ScheduledTask -TaskName 'TinTucGon' -Action $viec -Trigger $lich -Settings $caiDat -Force
