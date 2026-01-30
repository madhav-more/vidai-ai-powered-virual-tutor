import mongoose from 'mongoose';

const slideSchema = new mongoose.Schema({
    title: String,
    content: String,
    aiExplanation: String,
    visualQuery: String,
    visuals: [String],
    interactiveQuestion: {
        question: String,
        options: [String],
        answer: String,
        explanation: String
    },
    vocabulary: [{ term: String, definition: String }],
    funFact: String,
    realWorldAnalogy: String,
    mermaidDiagram: String
});

const moduleSchema = new mongoose.Schema({
    title: String,
    slides: [slideSchema]
});

const courseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    topic: { type: String, required: true },
    subject: { type: String, required: true },
    classLevel: { type: Number, required: true },
    tone: { type: String, default: 'Standard' },
    difficulty: { type: String, default: 'Comprehensive' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    learningObjectives: [String],
    modules: [moduleSchema],
    status: { type: String, enum: ['generating', 'completed', 'failed'], default: 'generating' }
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
