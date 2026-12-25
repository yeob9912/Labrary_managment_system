
import {
    createBook,
    getBookByTitleAndAuthor,
    getBookByTitle,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook
} from "../repository/bookRepostory.js";

// 1. Add a new book
export const addBook = async (data) => {
    const { title, author } = data;

    const existingBook = await getBookByTitleAndAuthor(title, author);

    if (existingBook) {
        throw new Error("This book already exists");
    }

    const newBook = await createBook(data);

    return newBook;
};

// 2. Get all books
export const getAllBooksService = async () => {
    const allBooks = await getAllBooks();

    return allBooks;
};

// 3. Get a book by ID
export const getBookByIdService = async (id) => {
    const existingBook = await getBookById(id);

    if (!existingBook) {
        throw new Error("The book was not found.");
    }

    return existingBook;
};

// 4. Update a book
export const updateBookService = async (id, data) => {
    const existingBook = await getBookById(id);

    if (!existingBook) {
        throw new Error("Book not found.");
    }

    const updatedBook = await updateBook(id, data);

    return updatedBook;
};

// 5. Delete a book
export const deleteBookService = async (id) => {
    const existingBook = await getBookById(id);

    if (!existingBook) {
        throw new Error("Book does not exist.");
    }

    const deletedBook = await deleteBook(id);

    return deletedBook;
};

// 6. Get a book by title
export const getBookByTitleService = async (title) => {
    const searchBook = await getBookByTitle(title);

    if (!searchBook) {
        throw new Error("The book does not exist.");
    }

    return searchBook;
};
