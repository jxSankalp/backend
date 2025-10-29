const express = require("express");
const bodyParser = require("body-parser");
const { google } = require("googleapis");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(bodyParser.json());
const PORT = 8000;

app.use(
  cors({
    origin: "*", 
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// === Load credentials ===
const credentials = JSON.parse(fs.readFileSync("credentials.json"));

// === Google Sheets setup ===
const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];
const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: SCOPES,
});
const sheets = google.sheets({ version: "v4", auth });

 
const SPREADSHEET_ID_1 = "1g4blj7rK3f83zcsGGERu62mobln1qZYajnqYrIIpGZE";
const SPREADSHEET_ID_2 = "19OTQheg4DImR3O57aF56D_HDpxdMerXhYyotDRe_MAo";

// === Route ===
app.post("/register/registerUser", async (req, res) => {
  try {
    const { personaldetails, eventdetails } = req.body;

    if (!personaldetails || !eventdetails) {
      return res.status(400).json({ message: "Invalid data format." });
    }

    const rows = eventdetails.map(event => [
      personaldetails.name,
      personaldetails.email,
      personaldetails.mobile,
      personaldetails.university,
      personaldetails.referralCode,
      personaldetails.participant ? "Yes" : "No",
      event.category,
      event.eventName,
      event.teamSize,
      event.captain ? "Yes" : "No",
      event.captainName,
      event.teamMembers.join(", "),
      new Date().toLocaleString(),
    ]);

    console.log(rows)

    // Append data to Google Sheet
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID_1,
      range: "Registrations!A:M", // Sheet name + range
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: rows,
      },
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID_2,
      range: "Registrations!A:M", // Sheet name + range
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: rows,
      },
    });

    res.status(201).json({ message: "Registration saved to Google Sheet!" });
  } catch (err) {
    console.error("Error saving registration:", err);
    res.status(500).json({ message: "Server error." });
  }
});

// === Start server ===
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
