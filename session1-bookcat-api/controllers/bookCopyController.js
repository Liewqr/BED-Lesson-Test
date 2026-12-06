const Joi = require('joi');
const bookCopyModel = require('../models/bookCopyModel');
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required(),
});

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


module.exports = {rentCopy, returnCopy, getCopy, updateRate, deleteCopy};