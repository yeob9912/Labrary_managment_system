
import Book from "../model/bookModel.js";

export const createBook = async (data) => {
    return await Book.create(data);
};

export const getAllBooks = async () => {
    return await Book.find();
};

export const getBookById = async (id) => {
    return await Book.findById(id);
};

export const getBookByTitle = async (title) => {
    return await Book.findOne({ title });
};

export const getBookByTitleAndAuthor = async (title, author) => {
    return await Book.findOne({ title, author });
};

export const updateBook = async (id, data) => {
    return await Book.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
    );
};

export const deleteBook = async (id) => {
    return await Book.findByIdAndDelete(id);
};
