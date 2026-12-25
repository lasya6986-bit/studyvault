const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const { Readable } = require("stream");

const Document = require("../models/Document");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// MULTER MEMORY STORAGE
const upload = multer({
storage: multer.memoryStorage(),

fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
        cb(null, true);
    } else {
        cb(new Error("Only pdf files are allowed"));
    }
},

limits: {
    fileSize: 10 * 1024 * 1024
}

});

// GET ALL DOCUMENTS
router.get("/", authMiddleware, async (req, res) => {
try {
const documents = await Document.find({
owner: req.userId
}).sort({ createdAt: -1 });

    return res.json(documents);

} catch (error) {
    console.error("Get documents error:", error);

    return res.status(500).json({
        message: "Server error"
    });
}

});

// UPLOAD DOCUMENT TO GRIDFS
router.post("/", authMiddleware, upload.single("file"), async (req, res) => {
let fileId;

try {
    if (!req.file) {
        return res.status(400).json({
            message: "Please upload a file"
        });
    }

    if (!req.body.title || !req.body.title.trim()) {
        return res.status(400).json({
            message: "Title is required"
        });
    }

    const bucket = req.app.locals.gridFSBucket;

    if (!bucket) {
        throw new Error("GridFS is not initialized");
    }

    const uploadStream = bucket.openUploadStream(
        req.file.originalname,
        {
            contentType: "application/pdf"
        }
    );

    fileId = uploadStream.id;

    await new Promise((resolve, reject) => {
        uploadStream.on("error", reject);
        uploadStream.on("finish", resolve);

        Readable.from(req.file.buffer).pipe(uploadStream);
    });

    const newDocument = await Document.create({
        title: req.body.title.trim(),
        fileId: fileId,
        originalName: req.file.originalname,
        owner: req.userId
    });

    return res.status(201).json({
        message: "Document uploaded successfully",
        document: newDocument
    });

} catch (error) {
    console.error("Upload error:", error);

    if (fileId) {
        try {
            await req.app.locals.gridFSBucket.delete(fileId);
        } catch (deleteError) {
            console.error("GridFS cleanup error:", deleteError);
        }
    }

    return res.status(500).json({
        message: "Server error"
    });
}

});

// OPEN DOCUMENT
router.get("/:id/open", authMiddleware, async (req, res) => {
try {
if (!mongoose.isValidObjectId(req.params.id)) {
return res.status(400).json({
message: "Invalid document ID"
});
}

    const doc = await Document.findOne({
        _id: req.params.id,
        owner: req.userId
    });

    if (!doc) {
        return res.status(404).json({
            message: "Document not found"
        });
    }

    const bucket = req.app.locals.gridFSBucket;

    if (!bucket) {
        throw new Error("GridFS is not initialized");
    }

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
        "Content-Disposition",
        `inline; filename="document.pdf"`
    );

    const downloadStream = bucket.openDownloadStream(doc.fileId);

    downloadStream.on("error", (error) => {
        console.error("PDF download error:", error);

        if (!res.headersSent) {
            res.status(404).json({
                message: "PDF file not found"
            });
        } else {
            res.destroy(error);
        }
    });

    downloadStream.pipe(res);

} catch (error) {
    console.error("Open document error:", error);

    if (!res.headersSent) {
        return res.status(500).json({
            message: "Server error"
        });
    }
}

});

// DELETE DOCUMENT
router.delete("/:id", authMiddleware, async (req, res) => {
try {
if (!mongoose.isValidObjectId(req.params.id)) {
return res.status(400).json({
message: "Invalid id"
});
}

    const doc = await Document.findOne({
        _id: req.params.id,
        owner: req.userId
    });

    if (!doc) {
        return res.status(404).json({
            message: "Document not found"
        });
    }

    const bucket = req.app.locals.gridFSBucket;

    if (!bucket) {
        throw new Error("GridFS is not initialized");
    }

    // Delete actual PDF from GridFS
    await bucket.delete(doc.fileId);

    // Delete document metadata
    await doc.deleteOne();

    return res.json({
        message: "Document deleted"
    });

} catch (error) {
    console.error("Delete error:", error);

    return res.status(500).json({
        message: "Server error"
    });
}

});

module.exports = router;