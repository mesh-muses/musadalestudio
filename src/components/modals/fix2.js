const fs = require('fs');

const path = "c:\\Users\\Admin\\Documents\\meshmuses\\mesh.muses\\src\\components\\modals\\CreateClusterModal.tsx";
const content = fs.readFileSync(path, 'utf-8');

const searchStr = "Cancel\n              </Button>\n\n        const { data: clusterData";

if (content.includes(searchStr)) {
    console.log("Found position!");
    const parts = content.split(searchStr);
    
    const appendStr = '              <Button type="submit" disabled={!name.trim() || isSaving}>\n' +
                      '                {isSaving ? "Creating..." : "Create Cluster"}\n' +
                      '              </Button>\n' +
                      '            </DialogFooter>\n' +
                      '          </form>\n' +
                      '        </DialogContent>\n' +
                      '    </Dialog>\n' +
                      '  );\n' +
                      '}\n';
                      
    const fixed = parts[0] + "Cancel\n              </Button>\n" + appendStr;
    fs.writeFileSync(path, fixed, 'utf-8');
    console.log("Fixed successfully!");
} else {
    console.log("Search string not found!");
}
