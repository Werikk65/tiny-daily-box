# Run once. Creates the APK signing key, keeps a backup in Documents
# and stores it in the GitHub repository secrets.
$ErrorActionPreference = 'Stop'
$gh = 'C:\Program Files\GitHub CLI\gh.exe'
$repo = 'Werikk65/tiny-daily-box'
$backup = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'charmiegifts-key.p12'

if (Test-Path $backup) {
  Write-Host "A key already exists: $backup" -ForegroundColor Yellow
  Write-Host 'It was NOT replaced: a new key would make updates impossible to install over the old app.'
  return
}

function ConvertTo-Plain($secure) {
  (New-Object System.Net.NetworkCredential('', $secure)).Password
}

$first = Read-Host 'Choose a key password (latin letters and digits, at least 8)' -AsSecureString
$second = Read-Host 'Repeat the password' -AsSecureString
$password = ConvertTo-Plain $first
if ($password -cne (ConvertTo-Plain $second)) { Write-Host 'Passwords differ. Run the script again.' -ForegroundColor Red; return }
if ($password -notmatch '^[\x21-\x7E]{8,}$') { Write-Host 'Too short or not latin. Run the script again.' -ForegroundColor Red; return }

$cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject 'CN=CharmieGifts' `
  -KeyAlgorithm RSA -KeyLength 2048 -HashAlgorithm SHA256 -KeyExportPolicy Exportable `
  -NotAfter (Get-Date).AddYears(30) -CertStoreLocation Cert:\CurrentUser\My
try {
  Export-PfxCertificate -Cert $cert -FilePath $backup -Password $first -ChainOption EndEntityCertOnly | Out-Null
} finally {
  Remove-Item "Cert:\CurrentUser\My\$($cert.Thumbprint)" -DeleteKey
}

[Convert]::ToBase64String([IO.File]::ReadAllBytes($backup)) | & $gh secret set KEYSTORE_BASE64 --repo $repo
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not save the key to GitHub' -ForegroundColor Red; Remove-Item $backup; return }
$password | & $gh secret set KEYSTORE_PASSWORD --repo $repo
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not save the password to GitHub' -ForegroundColor Red; Remove-Item $backup; return }

Write-Host ''
Write-Host "KEY READY. Backup: $backup" -ForegroundColor Green
Write-Host 'Keep this file and the password somewhere safe.'
