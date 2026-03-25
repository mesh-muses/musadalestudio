const fs = require('fs');

const filePath = "c:\\Users\\Admin\\Documents\\meshmuses\\mesh.muses\\src\\components\\modals\\CreateClusterModal.tsx";
let lines = fs.readFileSync(filePath, 'utf-8').split('\n');

// Line 206 is index 205
// line 207 is index 206
// line 208 is index 207

console.log("Before:");
console.log("L205:", lines[204]);
console.log("L206:", lines[205]);
console.log("L207:", lines[206]);
console.log("L208:", lines[207]);

if (lines[205].includes("</div>") && lines[206].includes(")}")) {
    lines[205] = "                  )}";
    lines[206] = "                </div>";
    lines[207] = "                </div>";
    
    fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
    console.log("Fixed brackets successfully!");
} else {
    console.log("Line content mismatch, holding off update.");
}
