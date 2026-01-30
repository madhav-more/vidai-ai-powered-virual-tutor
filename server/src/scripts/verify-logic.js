import { validateMermaid, sanitizeMermaid } from '../utils/validation.js';

// Mock Data
const mockValidMermaid = `graph TD\nA-->B`;
const mockInvalidMermaid = `graph TD\nA-->B <br> C`; // HTML tag
const mockDeeplyNestedMermaid = `mindmap\n  root((Root))\n    Child 1\n    Child 2`;

console.log("--- Starting Verification ---");

// Test 1: Validation Logic
console.log("\n1. Testing Validation Logic:");
console.log("- Valid Mermaid:", validateMermaid(sanitizeMermaid(mockValidMermaid)));
console.log("- Invalid Mermaid (HTML):", validateMermaid(sanitizeMermaid(mockInvalidMermaid)));
console.log("- Mindmap:", validateMermaid(sanitizeMermaid(mockDeeplyNestedMermaid)));

// Test 2: Simulating Parallel Image Logic
console.log("\n2. Testing Parallel Logic Simulation:");
const mockSlides = [
    { visualQuery: "black hole" },
    { visualQuery: "galaxy" },
    { visualQuery: "nebula" }
];

async function mockSearch(q) {
    return new Promise(resolve => setTimeout(() => resolve([`http://img.com/${q}`]), 50)); // Fast mock
}

console.time("Parallel Fetch");
const promises = mockSlides.map(s => mockSearch(s.visualQuery));
await Promise.all(promises);
console.timeEnd("Parallel Fetch");
console.log("All images fetched.");

console.log("\n--- Verification Complete ---");
