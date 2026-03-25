$path = "src\components\modals\CreateClusterModal.tsx"
$lines = Get-Content $path

# Index 195+ offset review
Write-Host "Line 204:" $lines[203]
Write-Host "Line 205:" $lines[204]
Write-Host "Line 206:" $lines[205]
Write-Host "Line 207:" $lines[206]
Write-Host "Line 208:" $lines[207]

if ($lines[205].Contains("</div>") -and $lines[206].Contains(")}")) {
    $lines[205] = "                  )}"
    $lines[206] = "                </div>"
    $lines[207] = "                </div>"
    
    $lines | Set-Content $path -Encoding utf8
    Write-Host "Fixed brackets in powershell successfully!"
} else {
    Write-Host "Content mismatch, holding off."
}
