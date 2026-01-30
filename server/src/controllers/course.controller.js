import Course from '../models/Course.js';
import { completeWithGroq } from '../utils/groq.js';
import { searchEducationalImages } from '../utils/images.js';
import { validateMermaid, sanitizeMermaid } from '../utils/validation.js';
import { z } from 'zod';

// Zod schema for course creation
const createCourseSchema = z.object({
    topic: z.string().min(3).max(100),
    subject: z.string().min(2).max(50),
    classLevel: z.number().int().min(1).max(12),
    tone: z.string().optional(),
    depth: z.string().optional()
});

export async function generateCourse(req, res) {
    try {
        // 1. Input Validation
        const validatedData = createCourseSchema.parse(req.body);
        const { topic, subject, classLevel, tone, depth } = validatedData;
        const userId = req.user.id;

        // 2. Create initial course record
        const course = await Course.create({
            title: `${topic} - Class ${classLevel}`,
            topic,
            subject,
            classLevel,
            author: userId,
            status: 'generating'
        });

        // 3. Respond immediately
        res.json({ message: 'Course generation started', courseId: course._id });

        // 4. Start background generation
        generateInBg(course._id, topic, subject, classLevel, tone, depth);

    } catch (e) {
        if (e instanceof z.ZodError) {
            return res.status(400).json({ error: e.errors });
        }
        res.status(400).json({ error: e.message });
    }
}

async function generateInBg(courseId, topic, subject, classLevel, tone = 'Standard', depth = 'Comprehensive') {
    const MAX_RETRIES = 3;
    let attempts = 0;

    while (attempts < MAX_RETRIES) {
        try {
            attempts++;
            console.log(`Course Gen: Attempt ${attempts} for "${topic}"`);

            const systemPrompt = `You are a "GOAT" (Greatest Of All Time) Educational Architect. 
      Design a masterpiece course for Class ${classLevel} on: "${topic}" (${subject}).
      
      Tutor Personality: ${tone === 'Storyteller' ? 'Narrative & engaging.' : tone === 'Socratic' ? 'Question-driven.' : 'Balanced & professional.'}
      Course Depth: ${depth}.
      
      Pedagogical Philosophy:
      - Use the 5E Instructional Model.
      - Every slide must feel immersive and personal.
      
      Output JSON ONLY. No markdown. No preamble.
      Structure:
      {
        "title": "Exciting Title",
        "description": "Compelling overview.",
        "learningObjectives": ["Obj 1", "Obj 2"],
        "modules": [
          {
            "title": "Module Title",
            "slides": [
              {
                "title": "Engaging Slide Title",
                "content": "Rich Markdown content. Use bolding.",
                "aiExplanation": "Engaging TTS script. MUST BE UNIQUE for this specific slide. Talk TO the student.",
                "visualQuery": "Descriptive query for image search",
                "funFact": "Did you know?",
                "realWorldAnalogy": "Analogy.",
                "vocabulary": [{ "term": "Term", "definition": "Def" }],
                "mermaidDiagram": "Optional: Valid Mermaid code (graph TD or mindmap ONLY). NO HTML tags. NO brackets in labels.",
                "interactiveQuestion": {
                  "question": "Question?",
                  "options": ["A", "B", "C", "D"],
                  "answer": "Correct Option",
                  "explanation": "Why?"
                }
              }
            ]
          }
        ]
      }
      Constraint: 3 Modules. 2-3 Slides each. Strict NEP/NCERT alignment.`;

            const prompt = `Topic: ${topic}`;
            const response = await completeWithGroq(prompt, systemPrompt);

            // Clean JSON
            const jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
            const data = JSON.parse(jsonStr);

            // Validate/Sanitize Mermaid
            data.modules.forEach(m => {
                m.slides.forEach(s => {
                    if (s.mermaidDiagram) {
                        const cleanMermaid = sanitizeMermaid(s.mermaidDiagram);
                        if (validateMermaid(cleanMermaid)) {
                            s.mermaidDiagram = cleanMermaid;
                        } else {
                            // Self-healing: Remove invalid diagram to prevent crash
                            console.warn('Invalid Mermaid generated, removing:', cleanMermaid);
                            s.mermaidDiagram = null;
                        }
                    }
                });
            });

            // Parallel Image Processing
            const slidesWithVisuals = [];
            data.modules.forEach(m => {
                m.slides.forEach(s => {
                    if (s.visualQuery) {
                        slidesWithVisuals.push(s);
                    }
                });
            });

            // Fetch all images in parallel (batched if necessary, but browser limit implies we act as proxy)
            // Since server-side fetch, we can parallelize.
            const imagePromises = slidesWithVisuals.map(async (s) => {
                try {
                    s.visuals = await searchEducationalImages(`${subject} ${s.visualQuery}`);
                } catch (err) {
                    console.error(`Image search failed for ${s.visualQuery}`, err);
                    s.visuals = [];
                }
            });

            await Promise.all(imagePromises);

            // Update course
            await Course.findByIdAndUpdate(courseId, {
                title: data.title,
                description: data.description,
                learningObjectives: data.learningObjectives,
                modules: data.modules,
                status: 'completed'
            });

            console.log(`Course Gen: Success for "${topic}"`);
            return; // Success, exit loop

        } catch (e) {
            console.error(`Course Gen: Attempt ${attempts} failed:`, e);
            if (attempts === MAX_RETRIES) {
                await Course.findByIdAndUpdate(courseId, { status: 'failed' });
            }
            // Wait a bit before retry?
        }
    }
}

export async function getCourses(req, res) {
    try {
        const courses = await Course.find({ author: req.user.id }).sort('-createdAt');
        res.json(courses);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
}

export async function getCourseById(req, res) {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ error: 'Course not found' });
        res.json(course);
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
}
