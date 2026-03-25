$path = "src\components\modals\CreateClusterModal.tsx"
$lines = Get-Content $path

# Diagnostics and removing line 208 offset index
if ($lines[207].Trim() -eq "</div>" -and $lines[206].Trim() -eq "</div>") {
    # lines[206] is index 206 -> line 207
    # lines[207] is index 207 -> line 208
    
    # We remove index 207 which is the duplicate </div>
    $newLines = @()
    for ($i=0; $i -lt $lines.Count; $i++) {
        if ($i -ne 207) {
            $newLines += $lines[$i]
        }
    }
    
    $newLines | Set-Content $path -Encoding utf8
    Write-Host "Deleted early-closers div successfully!"
} else {
    Write-Host "Line match mismatch on 207-208 segment, doing nothing."
}
 Mara
