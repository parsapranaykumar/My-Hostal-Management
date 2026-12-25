$ErrorActionPreference = 'Stop'

$localCaFile = Join-Path $PSScriptRoot '.local\avast-web-shield-root.pem'
if (Test-Path -LiteralPath $localCaFile) {
  $env:NODE_EXTRA_CA_CERTS = $localCaFile
}

npm run dev --prefix $PSScriptRoot
exit $LASTEXITCODE
