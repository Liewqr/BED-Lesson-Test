const express = require('express');
const app = express();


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
})


app.post('/echo/:id', (req, res) => {
    console.log('id ', req.params);
    console.log('query ', req.query);
    console.log('body ', req.body);
    res.status(200).json({ ok: true });
    
});


app.listen(3000, () => {
    console.log('Listening on port 3000');
});