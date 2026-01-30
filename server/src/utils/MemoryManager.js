/**
 * MemoryManager.js
 * Handles context window management and dynamic system prompts for the "GOAT" chatbot.
 */

export const MemoryManager = {
    /**
     * Compress history to fit within context window while retaining latest messages
     * @param {Array} messages - Full message history
     * @param {number} limit - Number of recent messages to keep intact (default 10)
     * @returns {Array} - Optimized history
     */
    optimizeHistory(messages, limit = 10) {
        if (messages.length <= limit) return messages;
        // Keep the last 'limit' messages
        return messages.slice(-limit);
    },

    /**
     * Generate a dynamic system prompt based on user metadata
     * @param {string} basePrompt - The environment-specific prompt
     * @param {Object} userProfile - User details (grade, name, etc.)
     * @returns {string} - Personalized system prompt
     */
    enrichSystemPrompt(basePrompt, userProfile) {
        let personalized = basePrompt;

        if (userProfile) {
            if (userProfile.name) {
                personalized += `\nAddress the student as ${userProfile.name}.`;
            }
            if (userProfile.classLevel) {
                personalized += `\nAdapt explanations for a Grade ${userProfile.classLevel} student.`;
                if (userProfile.classLevel <= 5) {
                    personalized += ` Use simple analogies and encouraging emojis.`;
                } else if (userProfile.classLevel >= 9) {
                    personalized += ` Be more detailed and technical but still engaging.`;
                }
            }
        }

        return personalized;
    }
};
