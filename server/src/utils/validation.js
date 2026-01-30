/**
 * Validation utilities for AI Course Architect
 */

/**
 * Validates Mermaid syntax to prevent common rendering errors.
 * 
 * @param {string} mermaidCode - The mermaid code to validate
 * @returns {boolean} - True if likely valid, false otherwise
 */
export function validateMermaid(mermaidCode) {
    if (!mermaidCode || typeof mermaidCode !== 'string') return false;

    // Check 1: Must start with a known diagram type
    const validTypes = ['graph', 'flowchart', 'mindmap', 'sequenceDiagram', 'classDiagram', 'stateDiagram', 'erDiagram', 'gantt', 'pie', 'gitGraph'];
    const hasValidType = validTypes.some(type => mermaidCode.trim().startsWith(type));
    if (!hasValidType) return false;

    // Check 2: No HTML tags allowed (common cause of breakage)
    if (/<[^>]*>/g.test(mermaidCode)) return false;

    // Check 3: Check for balanced brackets (basic check)
    const openBrackets = (mermaidCode.match(/\[/g) || []).length;
    const closeBrackets = (mermaidCode.match(/\]/g) || []).length;
    if (openBrackets !== closeBrackets) return false;

    const openParens = (mermaidCode.match(/\(/g) || []).length;
    const closeParens = (mermaidCode.match(/\)/g) || []).length;

    // Allow slight mismatch in parens if they are part of text, but usually they should match outside quotes
    // For simplicity, we'll just warn or fail if highly unbalanced, but for now strict checking might be too aggressive.
    // Let's stick to the HTML check and basic start type as the most critical "self-healing" steps.

    return true;
}

/**
 * Sanitizes Mermaid code by removing markdown blocks and common syntax errors.
 */
export function sanitizeMermaid(code) {
    if (!code) return '';
    let clean = code
        .replace(/```mermaid/g, '')
        .replace(/```/g, '')
        .trim();

    // Fix: Remove HTML breaks which are common in LLM output
    clean = clean.replace(/<br\s*\/?>/gi, '\\n');

    // Fix: Remove other HTML tags
    clean = clean.replace(/<[^>]*>/g, '');

    return clean;
}

/**
 * Attempts to repair common Mermaid validity issues
 */
export function repairMermaid(code) {
    let repaired = sanitizeMermaid(code);

    // Ensure graph direction is standard if missing
    if (!repaired.startsWith('graph') && !repaired.startsWith('mindmap')) {
        // sometimes LLM just outputs the nodes
        repaired = `graph TD\n${repaired}`;
    }

    return repaired;
}
