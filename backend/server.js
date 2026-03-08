const express = require("express");
const path = require("path");
const app = express();

app.use(express.static(path.join(__dirname, "public")));

app.get("/history", (req, res) => {
    res.sendFile(path.join(__dirname, "public/history.html"));
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});