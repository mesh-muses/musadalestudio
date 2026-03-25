import os

path = r"c:\Users\Admin\Documents\meshmuses\mesh.muses\src\components\modals\CreateClusterModal.tsx"

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Target broken structure trailing duplication offset index safely
pos = content.find("Cancel\n              </Button>\n\n        const { data: clusterData")

if pos != -1:
    print("Duplication found at position", pos)
    # Extract everything up to the Cancel Button closing tag
    head_end = pos + len("Cancel\n              </Button>\n")
    fixed_content = content[:head_end] + """              <Button type="submit" disabled={!name.trim() || isSaving}>
                {isSaving ? "Creating..." : "Create Cluster"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  );
}
"""
    with open(path, 'w', encoding='utf-8') as f:
        f.write(fixed_content)
    print("File truncated and closed correctly!")
else:
    print("Target string not found, trying fallback matching.")
    # Fallback match on: const { data: clusterData
    # Let's find ALL occurrences of: const { data: clusterData
    # The first one is in handleSubmit. The SECOND is the broken duplication.
    split_term = "const { data: clusterData, error } = await supabase"
    parts = content.split(split_term)
    
    if len(parts) > 2:
        print("Multiple duplication chains found. Truncating at last duplication segment.")
        # parts[0] has first part of file
        # parts[1] has top part of duplicate
        # parts[2] has bottom part
        
        # We find the node right before the static triggers Cancel node inside the first part block
        idx = parts[0].rfind("<DialogFooter>")
        # Actually it is safer to keep parts[0] and then append correct footer
        # Wait, inside parts[0],DialogFooter is already opened.
        # We find where cancel button layout was:
        idx_cancel = parts[0].rfind("Cancel")
        # Keep everything up toCancel </Button>
        idx_end = parts[0].find("</Button>", idx_cancel) + len("</Button>")
        
        fixed_content = parts[0][:idx_end] + """
              <Button type="submit" disabled={!name.trim() || isSaving}>
                {isSaving ? "Creating..." : "Create Cluster"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  );
}
"""
        with open(path, 'w', encoding='utf-8') as f:
            f.write(fixed_content)
        print("Fallback fix applied successfully!")
    else:
        print("Fallback not triggered. Format unknown.")
