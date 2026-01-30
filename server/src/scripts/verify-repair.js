import { repairMermaid } from '../utils/validation.js';

// Mock Data
const badHTML = `graph TD\nA-->B <br> C`;
const badQuotes = `graph TD\nA["User likes "Pizza""] --> B`;
const missingGraph = `A-->B`;

console.log("--- Starting Repair Verification ---");

console.log("1. Repair HTML Break:");
console.log("Before:", badHTML);
console.log("After:", repairMermaid(badHTML));

console.log("\n2. Repair HTML Tags (stripped):");
console.log("Before: graph TD\\nA-->B <div>Content</div>");
console.log("After:", repairMermaid("graph TD\\nA-->B <div>Content</div>"));

console.log("\n3. Add Missing Graph Type:");
console.log("Before:", missingGraph);
console.log("After:", repairMermaid(missingGraph));

console.log("--- Verification Complete ---");
