require('dotenv').config();

//starting session 6 code checkpoint 1 //
const express = require('express');
const app = express();
app.use(express.json()); // needed for req.body when enabled
const bookCopyModel = require('./models/bookCopyModel');
const bookCopyController = require('./controllers/bookCopyController');
const bookController = require('./controllers/bookController');
//const authorModel = require('./models/authorModel');
const authorController = require('./controllers/authorController');

app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);

//checkpoint 2//

app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);
//app.put('/books/:isbn', bookCopyController.getAllBooksBytitle);

//checkpoint 3//
app.get("/authors", authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post("/authors", authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);
//end of session 6 code //

//lab 11 //
app.post('/books/:isbn/copies', bookCopyController.createCopy);
// end of Lab 11

app.get('/', (req, res) => {
    res.send('Welcome to the Book Category API');
});

app.get('/categories', (req, res) => {
    res.json([
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-Fiction' },
        { id: 3, name: 'Biography' }
    ]);
});

app.get('/about', (req, res) => {
    res.send('Hi, My name is Qi Rui and i am currently in Ngee Ann Polytechnic studying Information technology. This is my first API.');
});

// start of publisher
app.get("/publisher", async(req, res) => {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const sqlQuery = "SELECT PublisherID, Name FROM Publisher";
        const request = connection.request();
        const result = await request.query(sqlQuery);
        res.json(result.recordset);
    } catch(err){
        console.error("DETAILED ERROR:", err);
        res.status(500).json({ error: "Database error" });
    } finally {
        if (connection) await connection.close();
    }
});

app.get('/publisher/:id', async(req, res) => {
    const PublisherID = parseInt(req.params.id);
    if (isNaN(PublisherID)) {
        return res.status(400).json({ error: 'Invalid id'});
    }

    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', PublisherID);
        const sqlQuery = "SELECT PublisherID, Name FROM Publisher WHERE PublisherID = @id";
        const result = await request.query(sqlQuery);

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(result.recordset[0]);
    } catch (err) {
        console.error("DETAILED ERROR:", err);
        res.status(500).json({ error: 'Database error'});
    } finally {
        if (connection) await connection.close();
    }
});


app.post("/publisher", async (req, res) => {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input("id", req.body.publisherId);
        request.input("name", req.body.name);
        const sqlQuery = `INSERT INTO Publisher (PublisherID, Name)
                        OUTPUT INSERTED.* 
                        VALUES (@id, @name)`;
        const result = await request.query(sqlQuery);
        res.status(201).json(result.recordset[0]);
    } catch (err) {
        console.error("DETAILED ERROR:", err);
        res.status(500).json({ error: "Database error" });
    } finally {
        if (connection) await connection.close();
    }
});


app.put('/publisher/:id', async (req, res) => {
    const PublisherID = parseInt(req.params.id);
    if (isNaN(PublisherID)) {
        return res.status(400).json({ error: 'Invalid id' });
    }
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', PublisherID);
        request.input('name', req.body.name);
        const sqlQuery = `UPDATE Publisher 
                        SET Name = @name 
                        OUTPUT INSERTED.* 
                        WHERE PublisherID = @id`;
        const result = await request.query(sqlQuery);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(result.recordset[0]);
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});


app.delete('/publisher/:id', async (req, res) => {
    const PublisherID = parseInt(req.params.id);
    if (isNaN(PublisherID)) {
        return res.status(400).json({ error: 'Invalid id' });
    }
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', PublisherID);
        const sqlQuery = `DELETE FROM Publisher 
                WHERE PublisherID = @id`;
        const result = await request.query(sqlQuery);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    } finally {
        if (connection) await connection.close();
    }
});
//end of publisher

app.listen(3000, () => {
    console.log('Listening on port 3000');
});