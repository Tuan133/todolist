import mongoose from "mongoose";

const taskSchema = new mongoose.Schema (
{
    title: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ["active", "complete"],
        default: "active",
    },
    completeAt: {
        type: Date,
        default: null,
    },

},
{
    timestamps:true //tu dong them thoi gian createat va update

});

const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);
export default Task;