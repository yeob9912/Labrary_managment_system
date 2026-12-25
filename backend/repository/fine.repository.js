import Fine from "../model/fine.model.js";
import FineRule from "../model/finRule.model.js";
export const createFineRuleRepository=async(data)=>{
    return await FineRule.create(data);
};

export const getFineRuleRepository =async()=>{
    return await FineRule.findOne();
};



export const updateFineRuleRepository =async(id,data)=>{
    return await FineRule.findByIdAndUpdate(id , 
        data ,
        {new : true , 
            runValidators : true}
        );
};

export const createFineRepository=async(data)=>{
    return await Fine.create(data);
};

export const getAllFinesRepository =async()=>{
    return await Fine.find();
};

export const getFineByIdRepository =async(id)=>{
    return await Fine.findById(id);
};

export const getStudentFinesRepository =async(studentId)=>{
    return Fine.find({ student: studentId }).sort({ createdAt: -1 });
};

export const updateFineRepository =async(id,data)=>{
    return await Fine.findByIdAndUpdate(id,data,{new : true , 
            runValidators : true});
};

