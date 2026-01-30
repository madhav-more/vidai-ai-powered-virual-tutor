import Chat from '../models/Chat.js';
import User from '../models/User.js';
import { chatWithGroq, analyzeImage, chatWithGroqStream } from '../utils/groq.js';

// Create a new chat session
export async function createChat(req, res) {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        const { type, environment, topic } = req.body;

        const chat = new Chat({
            userId: req.user.id,
            title: topic || 'New Chat',
            type: type || 'generic',
            environment: environment || 'classroom',
            topic: topic || null,
            messages: []
        });

        await chat.save();
        res.status(201).json(chat);
    } catch (e) {
        console.error('Create Chat Error:', e);
        res.status(500).json({ error: 'Failed to create chat', details: e.message });
    }
}

// Get all chats for the user (summary only)
export async function getChats(req, res) {
    try {
        const chats = await Chat.find({ userId: req.user.id })
            .sort({ updatedAt: -1 })
            .select('title updatedAt messages')
            .lean();

        // Transform to send only necessary preview info
        const previews = chats.map(chat => ({
            _id: chat._id,
            title: chat.title,
            updatedAt: chat.updatedAt,
            preview: chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].content.substring(0, 50) + '...' : 'New conversation'
        }));

        res.json(previews);
    } catch (e) {
        console.error('Get Chats Error:', e);
        res.status(500).json({ error: e.message });
    }
}

// Get a single chat with full history
export async function getChat(req, res) {
    try {
        const chat = await Chat.findOne({ _id: req.params.id, userId: req.user.id });
        if (!chat) return res.status(404).json({ error: 'Chat not found' });
        res.json(chat);
    } catch (e) {
        console.error('Get Chat Error:', e);
        res.status(500).json({ error: e.message });
    }
}

// Stream a message to the chat
export async function streamMessage(req, res) {
    try {
        const { message, imageBase64 } = req.body;
        const chatId = req.params.id;

        if (!message && !imageBase64) {
            return res.status(400).json({ error: 'Message or image required' });
        }

        const chat = await Chat.findOne({ _id: chatId, userId: req.user.id });
        if (!chat) return res.status(404).json({ error: 'Chat not found' });

        // Add user message
        const userMsg = {
            role: 'user',
            content: message || 'Analyze this image',
            image: imageBase64 || null
        };
        chat.messages.push(userMsg);

        // Save user message immediately
        await chat.save();

        // Setup SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        // Prepare history
        const history = chat.messages.slice(0, -1).map(m => ({ role: m.role, content: m.content }));

        let fullAiResponse = '';

        if (imageBase64) {
            // Vision processing (non-streaming for now, simulated stream)
            const aiResponseText = await analyzeImage(imageBase64, userMsg.content);
            fullAiResponse = aiResponseText;
            res.write(`data: ${JSON.stringify({ content: aiResponseText })}\n\n`);
        } else {
            // Text streaming
            try {
                // Fetch full user profile for personalization
                const userProfile = await User.findById(req.user.id).select('name classLevel').lean();

                const stream = chatWithGroqStream(
                    history,
                    userMsg.content,
                    chat.environment,
                    chat.topic,
                    userProfile
                );

                for await (const chunk of stream) {
                    fullAiResponse += chunk;
                    res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
                }
            } catch (streamError) {
                console.error('Streaming Error:', streamError);
                res.write(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`);
            }
        }

        // Add AI message to DB
        const aiMsg = {
            role: 'model',
            content: fullAiResponse
        };
        chat.messages.push(aiMsg);

        // Update title if needed
        if (chat.messages.length <= 3 && chat.title === 'New Chat') {
            chat.title = userMsg.content.substring(0, 30) + (userMsg.content.length > 30 ? '...' : '');
        }

        await chat.save();
        res.write(`data: ${JSON.stringify({ done: true, chatId: chat._id })}\n\n`);
        res.end();

    } catch (e) {
        console.error('Stream Chat Error:', e);
        // If headers not sent, send JSON error. If sent, end stream.
        if (!res.headersSent) {
            res.status(500).json({ error: e.message });
        } else {
            res.end();
        }
    }
}

// Legacy Send Message (Fallback)
export async function sendMessage(req, res) {
    try {
        const { message, imageBase64 } = req.body;
        const chatId = req.params.id;

        if (!message && !imageBase64) {
            return res.status(400).json({ error: 'Message or image required' });
        }

        const chat = await Chat.findOne({ _id: chatId, userId: req.user.id });
        if (!chat) return res.status(404).json({ error: 'Chat not found' });

        const userMsg = {
            role: 'user',
            content: message || 'Analyze this image',
            image: imageBase64 || null
        };
        chat.messages.push(userMsg);

        const history = chat.messages.slice(0, -1).map(m => ({ role: m.role, content: m.content }));

        let aiResponseText;
        if (imageBase64) {
            aiResponseText = await analyzeImage(imageBase64, userMsg.content);
        } else {
            aiResponseText = await chatWithGroq(
                history,
                userMsg.content,
                chat.environment,
                chat.topic
            );
        }

        const aiMsg = {
            role: 'model',
            content: aiResponseText
        };
        chat.messages.push(aiMsg);

        if (chat.messages.length <= 3 && chat.title === 'New Chat') {
            chat.title = userMsg.content.substring(0, 30) + (userMsg.content.length > 30 ? '...' : '');
        }

        await chat.save();
        res.json(chat);
    } catch (e) {
        console.error('Chat Error:', e);
        res.status(500).json({ error: e.message });
    }
}

export async function deleteChat(req, res) {
    try {
        await Chat.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        res.json({ message: 'Chat deleted' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
}
