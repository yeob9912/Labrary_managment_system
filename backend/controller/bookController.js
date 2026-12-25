import { addBook, 
    getBookByIdService,
    deleteBookService,
    getBookByTitleService ,
    getAllBooksService , 
    updateBookService  } from "../service/bookService.js";

  export const addBookController = async (req, res) => {
    try {
        const data = req.body;

        const newBook = await addBook(data);

        return res.status(201).json({
            success: true,
            message: "Book registered successfully.",
            data: newBook
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteBookController = async (req, res) => {
    try {
        const id = req.params.id;

        const deletedBook = await deleteBookService(id);

        return res.status(200).json({
            success: true,
            message: "Book deleted successfully.",
            data: deletedBook
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllBooksController = async(req ,res)=>{
    try{
       const getallBooks= await getAllBooksService();
       return res.status(200).json({
            success: true,
            data: getallBooks
        });

    }
    catch(error){
        return res.status(404).json({
            success: false,
            message: error.message

    });
}
};

export const getBookByIdController = async (req, res) => {
    try {
        const id = req.params.id;

        const getBook = await getBookByIdService(id);

        return res.status(200).json({
            success: true,
            data: getBook
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const updateBookController= async(req,res)=>{
   try{
     const id = req.params.id;
    const data=req.body;
    const updatedBook= await updateBookService(id,data);
    return res.status(200).json({
            success: true,
            message: "Book updated successfully.",
            data: updatedBook
        });
   }
   catch(error){
    return res.status(404).json({
            success: false,
            message: error.message
        });

   }

};

export const getBookByTitleController=async(req,res)=>{

    try{
       const title=req.query.title;
       const retrivedbook= await getBookByTitleService(title);
       return res.status(200).json({
            success: true,
            message: "Book retrived successfully.",
            data: retrivedbook
        });

    }
    catch(error){
    return res.status(404).json({
            success: false,
            message: error.message
        });

   }
};