const Joi = require('joi');
const bookCopyModel = require('../models/bookCopyModel');
const bookmodel = require('../models/bookModel')
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required(),
});

const addcopySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required(),

});


//Fix it
//Predict: 500
//Explain: The getCopy returns a null value and does not return 409, and if the AddCopy tries to insert into the BookCopy for the missing book of 0000000099, The Server will reject it with a foreign key error, the catch block will then return a 500 instead of a 404.
//Fix: To fix it, u add a Add const book = await bookmodel.getBookByIsbn(value.isbn); and a if (book === null) return res.status(404).json({ error: 'Not found'}); 
// This is to check before at the start of the try block before checking.

async function createCopy(req, res) {
    const body = req.body || {};
    const { error, value } = addcopySchema.validate({
        isbn: req.params.isbn,
        copyNo: body.copyNo,
        rentalRate: body.rentalRate,
    });
    if (error) return res.status(400).json({ error: error.details[0].message });
    try {
        const book = await bookmodel.getBookByIsbn(value.isbn);
        if (book === null) return res.status(404).json({ error: 'Not found'});

        const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);
        if (existing !== null) return res.status(409).json({ error: 'Copy already exisits '});

        const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
        res.status(201).json(copy);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
    
}

async function getCopy(req, res) {
    try {
        const copy = await bookCopyModel.getCopy(req.params.isbn, req.params.copyNo)
        if (!copy) {
            return res.status(404).json({ error: 'Not found'});
        }
        res.status(200).json(copy);
    } catch(err){
        console.error("DETAILED ERROR:", err);
        res.status(500).json({ error: 'Database error' });
    }
};

async function updateRate(req, res) {
    try {
        const updatedCopy = await bookCopyModel.updateRate(req.params.isbn, req.params.copyNo, req.body.rentalRate);
        if (!updatedCopy) {
            return res.status(404).json({ error: 'Not found'});
        }
        res.status(200).json(updatedCopy);
    } catch(err){
        console.error("DETAILED ERROR:", err);
        res.status(500).json({ error: 'Database error' });
    }
};


async function deleteCopy (req, res) {
    try {
        const rowsAffected = await bookCopyModel.deleteCopy(req.params.isbn, req.params.copyNo);
        if (rowsAffected === 0) {
            return res.status(404).json({ error: 'Not found '});
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error'});
    }
};

//changed await checkAvailable to await bookCopyModel.checkAvailable(value.isbn, value.copyNo) and await bookCopyModel.markRented(value.isbn, value.copyNo) same for returnCopy.

async function rentCopy (req, res) {
    const { error, value } = copySchema.validate(req.params);
    if (error) return res.status(400).json({ error: error.details[0].message});
    const isbn = value.isbn;
    const copyNo = value.copyNo;
    try {
        const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
        if (available === null) return res.status(404).json({ error: 'Not found'});
        if (available === false) return res.status(409).json({ error: 'Copy is already rented'});
        await bookCopyModel.markRented(value.isbn, value.copyNo);
        res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: 'M' });
    } catch (err) {
        console.error("DETAILED ERROR:", err);
        res.status(500).json({ error: 'Database error'})
    }
};

async function returnCopy (req, res) {
    const { error, value } = copySchema.validate(req.params);
    if (error) return res.status(400).json({ error: error.details[0].message});
    try {
        const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
        if (available === null) return res.status(404).json({ error: 'Not found' });
        if (available === true) return res.status(409).json({ error: 'Copy is not rented' });
        await bookCopyModel.markReturned(value.isbn, value.copyNo);
        res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'D' });
        } catch (err) {
            console.error("DETAILED ERROR:", err);
            res.status(500).json({ error: 'Server error' });
        }
};

module.exports = {rentCopy, returnCopy, getCopy, updateRate, deleteCopy, createCopy};