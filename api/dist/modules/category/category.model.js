import { Schema, model } from "mongoose";
const categorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    image: {
        type: String,
        required: true,
        trim: true,
    },
    icon: {
        type: String,
        default: "utensils",
        trim: true,
    },
}, {
    timestamps: true,
    collection: "categories",
});
export const Category = model("Category", categorySchema);
