# Potpisuje AAB s GitHuba istim kljucem kojim su potpisane ranije verzije QuranALP (kljuc je iz EAS-a, nikad u repozitoriju).
# Kljuc se jednom skine s EAS-a:  npx.cmd eas-cli@latest credentials -p android  (production, credentials.json, Download)
# Primjer: .\tools\potpisi-aab.ps1 -Ulaz app-release.aab -Izlaz izlaz\QuranALP-1.0.14-14.aab
param(
  [Parameter(Mandatory)] [string]$Ulaz,
  [Parameter(Mandatory)] [string]$Izlaz,
  # folder u kojem su credentials.json i fajl kljuca na koji on pokazuje
  [string]$Kljuc = 'C:\Projekti\Kljucevi - NE DIJELITI\quranalp',
  [string]$Java = "$env:USERPROFILE\jdk-17"
)
$ErrorActionPreference = 'Stop'
$json = Join-Path $Kljuc 'credentials.json'
foreach ($f in $Ulaz, $json, "$Java\bin\jarsigner.exe") { if (-not (Test-Path -LiteralPath $f)) { throw "Ne postoji: $f" } }
$k = (Get-Content -Raw -LiteralPath $json | ConvertFrom-Json).android.keystore
$ks = Join-Path $Kljuc $k.keystorePath
if (-not (Test-Path -LiteralPath $ks)) { throw "Ne postoji: $ks" }

# Gradle na GitHubu potpise bundle debug kljucem; taj potpis se skida, jer Google Play trazi tacno jedan potpis
$Ulaz = (Resolve-Path -LiteralPath $Ulaz).Path
$cist = [IO.Path]::GetTempFileName()
Copy-Item -LiteralPath $Ulaz -Destination $cist -Force
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::Open($cist, 'Update')
try { @($zip.Entries | Where-Object { $_.FullName -match '^META-INF/([^/]+\.(SF|RSA|DSA|EC)|MANIFEST\.MF)$' }) | ForEach-Object { $_.Delete() } } finally { $zip.Dispose() }

$ErrorActionPreference = 'Continue'
# lozinke idu preko varijabli okruzenja, da se ne vide u komandi
$env:QA_KS = $k.keystorePassword; $env:QA_KEY = $k.keyPassword
& "$Java\bin\jarsigner.exe" -keystore $ks '-storepass:env' QA_KS '-keypass:env' QA_KEY -sigalg SHA256withRSA -digestalg SHA-256 -signedjar $Izlaz $cist $k.keyAlias | Out-Null
$kod = $LASTEXITCODE
$env:QA_KS = $null; $env:QA_KEY = $null
Remove-Item -LiteralPath $cist -Confirm:$false
if ($kod -ne 0) { throw 'Potpisivanje nije uspjelo.' }
if ("$(& "$Java\bin\jarsigner.exe" -verify $Izlaz)" -notmatch 'jar verified') { throw 'Potpis nije ispravan.' }
$otisci = @(& "$Java\bin\keytool.exe" -printcert -jarfile $Izlaz | Select-String 'SHA256:' | ForEach-Object { $_.Line.Trim() })
if ($otisci.Count -ne 1) { throw "Ocekivan je tacno jedan potpis, a nadjeno ih je $($otisci.Count)." }
"Potpisano i provjereno (jedan potpis): $Izlaz"
"$($otisci[0])  <- mora biti isti kao 'Upload key certificate' u Play Console"
