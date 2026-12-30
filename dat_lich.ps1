# Lich du phong: khi may dang bat, 30 phut mot lan bao GitHub chay cap nhat (may khong tu dua tin len).
# Bo lich: Unregister-ScheduledTask -TaskName "TinTucGon"
$gh = (Get-Command gh).Source
$viec = New-ScheduledTaskAction -Execute 'conhost.exe' -Argument "--headless `"$gh`" workflow run cap-nhat -R xanhspace/tin-tuc"
$lich = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30)
$caiDat = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 4)
Register-ScheduledTask -TaskName 'TinTucGon' -Action $viec -Trigger $lich -Settings $caiDat -Force
