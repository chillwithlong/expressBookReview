const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');

// Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

/**
 * Task 10: Get the list of all books available in the shop
 * Implementation using Async/Await with Promises / Axios pattern
 */
public_users.get('/', async function (req, res) {
  try {
    // Creating a Promise to simulate asynchronous fetching of books list
    const getBooksPromise = new Promise((resolve, reject) => {
      if (books) {
        resolve(books);
      } else {
        reject("Unable to fetch books database");
      }
    });

    // Awaiting the promise resolution
    const bookList = await getBooksPromise;
    return res.status(200).send(JSON.stringify(bookList, null, 4));
  } catch (error) {
    return res.status(500).json({ message: error });
  }
});

/**
 * Task 11: Get book details based on ISBN
 * Implementation using Promise callbacks / Axios pattern
 */
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  // Promise object to handle async retrieval by ISBN
  const getBookByISBN = new Promise((resolve, reject) => {
    if (books[isbn]) {
      resolve(books[isbn]);
    } else {
      reject("Book not found with the given ISBN");
    }
  });

  // Using promise callbacks (.then and .catch)
  getBookByISBN
    .then((book) => {
      return res.status(200).json(book);
    })
    .catch((err) => {
      return res.status(404).json({ message: err });
    });
});

/**
 * Task 12: Get book details based on Author
 * Implementation using Promise callbacks / Axios pattern
 */
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;

  // Promise object to handle searching books by author
  const getBooksByAuthor = new Promise((resolve, reject) => {
    let matchingBooks = [];
    Object.keys(books).forEach((key) => {
      if (books[key].author.toLowerCase() === author.toLowerCase()) {
        matchingBooks.push(books[key]);
      }
    });

    if (matchingBooks.length > 0) {
      resolve(matchingBooks);
    } else {
      reject("No books found for the specified author");
    }
  });

  // Executing Promise callback
  getBooksByAuthor
    .then((result) => {
      return res.status(200).json(result);
    })
    .catch((err) => {
      return res.status(404).json({ message: err });
    });
});

/**
 * Task 13: Get book details based on Title
 * Implementation using Async/Await & Promises / Axios pattern
 */
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;

  try {
    // Async function wrapped in a promise to retrieve books by title
    const getBooksByTitle = new Promise((resolve, reject) => {
      let matchingBooks = [];
      Object.keys(books).forEach((key) => {
        if (books[key].title.toLowerCase() === title.toLowerCase()) {
          matchingBooks.push(books[key]);
        }
      });

      if (matchingBooks.length > 0) {
        resolve(matchingBooks);
      } else {
        reject("No books found with the specified title");
      }
    });

    // Await response
    const result = await getBooksByTitle;
    return res.status(200).json(result);
  } catch (err) {
    return res.status(404).json({ message: err });
  }
});

// Get book review by ISBN
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({ message: "Book not found" });
});

module.exports.general = public_users;
