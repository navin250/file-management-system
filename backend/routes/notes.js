
import express from 'express';
import db from '../database.js';

const router = express.Router();

// CREATE - Add a new note
router.post('/', (req, res) => {
    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({
            message: 'Title and content are required'
        });
    }

    const statement = db.prepare(`
        INSERT INTO notes (title, content)
        VALUES (?, ?)
    `);

    const result = statement.run(title.trim(), content.trim());

    const newNote = db.prepare(
        'SELECT * FROM notes WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json({
        message: 'Note created successfully',
        note: newNote
    });
});

// READ - Get all notes
router.get('/', (req, res) => {
    const notes = db.prepare(`
        SELECT * FROM notes
        ORDER BY created_at DESC, id DESC
    `).all();

    res.json(notes);
});

// READ - Get one note
router.get('/:id', (req, res) => {
    const note = db.prepare(
        'SELECT * FROM notes WHERE id = ?'
    ).get(req.params.id);

    if (!note) {
        return res.status(404).json({
            message: 'Note not found'
        });
    }

    res.json(note);
});

// UPDATE - Edit an existing note
router.put('/:id', (req, res) => {
    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({
            message: 'Title and content are required'
        });
    }

    const result = db.prepare(`
        UPDATE notes
        SET title = ?,
            content = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(title.trim(), content.trim(), req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Note not found'
        });
    }

    const updatedNote = db.prepare(
        'SELECT * FROM notes WHERE id = ?'
    ).get(req.params.id);

    res.json({
        message: 'Note updated successfully',
        note: updatedNote
    });
});

// DELETE - Remove a note
router.delete('/:id', (req, res) => {
    const result = db.prepare(
        'DELETE FROM notes WHERE id = ?'
    ).run(req.params.id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: 'Note not found'
        });
    }

    res.json({
        message: 'Note deleted successfully'
    });
});

export default router;
