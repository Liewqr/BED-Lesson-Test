const authorModel = require('../models/authorModel');

async function getAllAuthors(req, res) {
    try {
        const authors = await authorModel.getAllAuthors();
        res.status(200).json(authors);
    } catch(err) {
        console.error("DETAILED ERROR: ", err);
        res.status(500).json({ error: "Database error" });
    }
}


async function getAuthorById (req, res) {
        const authorID = parseInt(req.params.id);
    if (isNaN(authorID)) {
        return res.status(400).json({ error: 'Invalid id'});
    }
    try {
        const author = await authorModel.getAuthorById(authorID);
        if (!author) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(author);
    }catch (err) {
        console.error("DETAILED ERROR: ", err);
        res.status(500).json({ error: "Database error" });
    }
}

async function createAuthor (req, res) {
    try {
        const { id, name } = req.body;
        const createAuthor = await authorModel.createAuthor(id, name);
        res.status(201).json(createAuthor);
    } catch (err) {
        console.error("DETAILED ERROR: ", err);
        res.status(500).json({ error: "Database error" });
    }
}

async function updateAuthor (req, res) {
    const authorId = parseInt(req.params.id);
    if (isNaN(authorId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }
    try {
        const { name } = req.body;
        const updatedAuthor = await authorModel.updateAuthor(authorId, name);
        if (!updatedAuthor) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(updatedAuthor);
    } catch (err) {
        console.error("DETAILED ERROR: ", err);
        res.status(500).json({ error: "Database error" });
    }
}

async function deleteAuthor (req, res) {
    const authorId = parseInt(req.params.id);
    if (isNaN(authorId)) {
        return res.status(400).json({ error: 'Invalid id' });
    }
    try {
        const rowsAffected = await authorModel.deleteAuthor(authorId);
        if (rowsAffected === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(204).send();
    } catch (err) {
        console.error("DETAILED ERROR: ", err);
        res.status(500).json({ error: "Database error" });
    }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor}