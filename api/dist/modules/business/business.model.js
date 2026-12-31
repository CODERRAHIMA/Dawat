import mongoose, { Schema } from "mongoose";
const businessSchema = new Schema({
    managerId: {
        type: String,
        required: true,
    },
    businessName: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    phone: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    address: {
        type: String,
        required: true,
    },
    logo: {
        type: String,
        default: null,
    },
    approvalStatus: {
        type: String,
        enum: ["PENDING", "APPROVED", "REJECTED"],
        default: "PENDING",
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
const Business = mongoose.models.Business ||
    mongoose.model("Business", businessSchema);
export default Business;
