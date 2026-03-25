$path = "src/components/modals/CreateClusterModal.tsx"
$lines = Get-Content $path

Write-Host "Diagnostics:"
for ($i=315; $i -le 322; $i++) {
    Write-Host "$i : " $lines[$i]
}

# We expect index 319 to be "              }" which closes "isOpen && ("
if ($lines[319].Trim() -eq "}") {
    $lines[319] = "              )}"
    $lines | Set-Content $path -Encoding utf8
    Write-Host "Fixed index 319 successfully!"
} else {
    Write-Host "Condition mismatch on index 319."
}
