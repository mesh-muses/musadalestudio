const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'CreateClusterModal.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

const searchStr = "Cancel\n              </Button>\n\n        const { data: clusterData";
if (content.includes(searchStr)) {
    console.log("Found position!");
    const parts = content.split(searchStr);
    const fixed = parts[0] + `Cancel
              </Button>
              <Button type="submit" disabled={!name.trim() || isSaving}>
                {isSaving ? "Creating..." : "Create Cluster"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  );
}
`;
    fs.writeFileSync(filePath, fixed, 'utf-8');
    console.log("Fixed!");
} else {
    console.log("String not found, attempting fallback node split");
    const splitTerm = "const { data: clusterData, error } = await supabase";
    const parts = content.split(splitTerm);
    
    if (parts.length > 2) {
        console.log("Multiple duplication chains found. Truncating at last duplication segment.");
        
        // Find index of last dialogFooter or cancel node inside parts[0]
        const idxCancel = parts[0].lastIndexOf("Cancel");
        const idxEnd = parts[0].indexOf("</Button>", idxCancel) + "</Button>".length;
        
        const fixed = parts[0].substring(0, idxEnd) + `
              <Button type="submit" disabled={!name.trim() || isSaving}>
                {isSaving ? "Creating..." : "Create Cluster"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
    </Dialog>
  );
}
`;
        fs.writeFileSync(filePath, fixed, 'utf-8');
        console.log("Fallback fixed applied!");
    } else {
        console.log("Fallback not triggered!");
    }
}
