#requires -Version 7.4
param([Parameter(Mandatory)][string]$Binary)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $IsWindows -or [Runtime.InteropServices.RuntimeInformation]::OSArchitecture -ne 'X64') {
    throw 'x64 Windows is required.'
}
if (-not [IO.Path]::IsPathFullyQualified($Binary)) {
    throw 'Pass an absolute path to the debug executable.'
}
$exe = Get-Item -LiteralPath $Binary
if ($exe -isnot [IO.FileInfo] -or $exe.Name -ine 'phaircom-m0-desktop.exe' -or
    $exe.Directory.Name -ine 'debug' -or $exe.Length -eq 0 -or
    ($exe.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    throw 'Expected a regular, nonempty debug/phaircom-m0-desktop.exe.'
}

$scratch = [IO.Directory]::CreateTempSubdirectory('phaircom-m0-')
$stdout = Join-Path $scratch.FullName 'stdout.log'
$stderr = Join-Path $scratch.FullName 'stderr.log'
$child = $null
$started = $false
try {
    $child = Start-Process -FilePath $exe.FullName -WorkingDirectory $exe.Directory.FullName `
        -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru `
        -Environment @{
            PHAIRCOM_M0_START_PROBE = '1'
            WEBVIEW2_USER_DATA_FOLDER = (Join-Path $scratch.FullName 'webview-profile')
        }

    $clock = [Diagnostics.Stopwatch]::StartNew()
    while ($clock.Elapsed.TotalSeconds -lt 50) {
        $child.Refresh()
        if ($child.HasExited) { break }
        $marker = Get-Content -LiteralPath $stdout -ErrorAction SilentlyContinue
        if ($child.MainWindowHandle -ne [IntPtr]::Zero -and
            $child.MainWindowTitle -ceq 'PhairCom Desktop M0 Test' -and
            $marker -ccontains 'PHAIRCOM_M0_EMBEDDED_PAGE_FINISHED' -and
            -not $child.HasExited) {
            $started = $true
            break
        }
        Start-Sleep -Milliseconds 200
    }
    if (-not $started) {
        Get-Content -LiteralPath $stdout, $stderr -Tail 30 -ErrorAction SilentlyContinue
        throw 'No live native window with a completed embedded WebView2 load.'
    }
} finally {
    if ($null -ne $child) {
        try {
            if (-not $child.HasExited) {
                if (-not ($child.CloseMainWindow() -and $child.WaitForExit(3000)) -and
                    -not $child.HasExited) {
                    $child.Kill($true)
                    if (-not $child.WaitForExit(5000)) { throw 'Could not stop the test process.' }
                }
            }
        } finally {
            $child.Dispose()
        }
    }
    for ($i = 0; $i -lt 5; $i++) {
        try {
            Remove-Item -LiteralPath $scratch.FullName -Recurse -Force
            break
        } catch {
            if ($i -eq 4) { throw }
            Start-Sleep -Milliseconds 300
        }
    }
}

Write-Output 'PASS: live x64 Windows process, native window, embedded WebView2 page load finished.'
