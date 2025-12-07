import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect( process.env.MONGODB_CONNECTIONSTRING );

        console.log ("lien ket in ra du lieu thanh cong");
    } catch (error) {
        console.error("loi khi ket noi dtb :" , error);
    
        process.exit(1); //thoat khoi loi
    }
}; 