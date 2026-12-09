# Carga en Vercel (entorno production) las variables que necesita el servidor, leyéndolas de .env.local.
# Lo ejecuta el responsable del proyecto desde la carpeta Proyecto_1:
#   powershell -ExecutionPolicy Bypass -File scripts/configurar-vercel.ps1
# Requiere la CLI de Vercel con la sesión iniciada y el proyecto vinculado (vercel link).
# La CLI de Vercel escribe mensajes informativos en stderr: no se usa 'Stop' para no tomarlos como errores;
# cada comando se comprueba con su código de salida.
$ErrorActionPreference = 'Continue'
$dominio = 'https://recordatorios-de-voz.vercel.app'

$entorno = @{}
foreach ($linea in Get-Content -Encoding UTF8 '.env.local') {
  if ($linea -match '^\s*([A-Z0-9_]+)\s*=\s*(.*)$') {
    $entorno[$Matches[1]] = $Matches[2].Trim().Trim('"').Trim("'")
  }
}

$variables = [ordered]@{}
foreach ($clave in 'FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY', 'TWILIO_ACCOUNT_SID',
                   'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER', 'TWILIO_CUENTA_PRUEBA', 'PROVEEDOR_VOZ') {
  if (-not $entorno[$clave]) { Write-Error "Falta $clave en .env.local"; exit 1 }
  $variables[$clave] = $entorno[$clave]
}
# En la nube, Twilio avisa el estado de la llamada al propio dominio de Vercel (sin ngrok).
$variables['TWILIO_STATUS_CALLBACK_URL'] = "$dominio/estado-llamada"
# Secreto con el que el programador externo llama a /tareas/procesar cada minuto.
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$cron = ([Convert]::ToBase64String($bytes)).TrimEnd('=').Replace('+', '-').Replace('/', '_')
$variables['CRON_SECRET'] = $cron

foreach ($clave in $variables.Keys) {
  # --force sobrescribe si ya existe; el valor entra por la entrada estándar (no queda en la línea de comandos).
  $salida = $variables[$clave] | & vercel env add $clave --environment production --force --sensitive --yes 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-Host ($salida | Out-String)
    Write-Error "No se pudo guardar $clave en Vercel"
    exit 1
  }
  Write-Host "  guardada $clave"
}

Set-Content -Encoding UTF8 -Path 'vercel-cron.local' -Value "URL: $dominio/tareas/procesar`nCabecera: Authorization: Bearer $cron"
Write-Host ''
Write-Host 'Listo. Datos para el programador externo (también quedan en vercel-cron.local, que git ignora):'
Write-Host "  URL:      $dominio/tareas/procesar   (método GET, cada minuto)"
Write-Host "  Cabecera: Authorization: Bearer $cron"
