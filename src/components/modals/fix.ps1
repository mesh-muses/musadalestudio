$path = "src\components\modals\CreateClusterModal.tsx"
$fixedPath = "src\components\modals\fixed.tsx"

# 1. Total Count up to 279 lines (Cancel button closing tag)
Get-Content $path -TotalCount 279 | Out-File -Encoding utf8 $fixedPath

# 2. Append correct syntax
$tail = @"
              <Button type="submit" disabled={!name.trim() || isSaving}>
                {isSaving ? "Creating..." : "Create Cluster"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  );
}
"@

Add-Content $fixedPath $tail

# 3. Overwrite
Move-Item -Force $fixedPath $path
Write-Host "Success"
