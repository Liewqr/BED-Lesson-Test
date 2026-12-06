const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllAuthors () {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const sqlQuery = "SELECT AuthorID, Name FROM Author";
        const request = connection.request();
        const result = await request.query(sqlQuery);
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
};

async function getAuthorById(authorID) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', authorID);
        const sqlQuery = "SELECT AuthorID, Name FROM Author WHERE AuthorID = @id";
        const result = await request.query(sqlQuery);
        return result.recordset[0] || null;
    } finally {
        if (connection) await connection.close();
    }
};

async function createAuthor (id, name) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input("id", id);
        request.input("name", name);
        const sqlQuery = `INSERT INTO Author (AuthorID, Name)
                        OUTPUT INSERTED.* 
                        VALUES (@id, @name)`;
        const result = await request.query(sqlQuery);
        return result.recordset[0];
    } finally {
        if (connection) await connection.close();
    }
};

async function updateAuthor (authorId, name) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', authorId);
        request.input('name', name);
        const sqlQuery = `UPDATE Author 
                        SET Name = @name 
                        OUTPUT INSERTED.* 
                        WHERE AuthorID = @id`;
        const result = await request.query(sqlQuery);
        if (result.rowsAffected[0] === 0) { //it shows how many rows are affected 
            return null;
        }
        return result.recordset[0];
    } finally {
        if (connection) await connection.close();
    }
};


async function deleteAuthor (authorId) {    
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', authorId);
        const sqlQuery = `DELETE FROM Author 
                WHERE AuthorID = @id`;
        const result = await request.query(sqlQuery);
        return result.rowsAffected[0];
    } finally {
        if (connection) await connection.close();
    }
};

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor}