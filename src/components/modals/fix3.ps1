$path = "src\components\modals\CreateClusterModal.tsx"
$content = Get-Content $path -Raw

# Replace exact bug strings safely
$bug1 = 'const fileName = ${Date.now()}.;'
$fix1 = 'const fileName = `${Date.now()}.${fileExt}`;'

$bug2 = 'const filePath = cluster_covers//;'
$fix2 = 'const filePath = `cluster_covers/${fileName}`;'

if ($content.Contains($bug1)) {
    $content = $content.Replace($bug1, $fix1)
    $content = $content.Replace($bug2, $fix2)
    $content | Set-Content $path -Encoding utf8
    Write-Output "Fixed string literals successfully"
} else {
    Write-Output "Target bug string not found"
}
