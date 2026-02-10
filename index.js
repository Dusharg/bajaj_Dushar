require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const EMAIL = "dushar0076.be23@chitkara.edu.in";
const GEMINI_KEY = process.env.GEMINI_API_KEY;


function fibonacci(n) {
  let arr = [0, 1];
  for (let i = 2; i < n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr.slice(0, n);
}

function isPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

app.get("/health", (req, res) => {
  res.json({
    is_success: true,
    official_email: EMAIL
  });
});

async function askGemini(question) {
  try {
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        contents: [
          {
            parts: [{ text: question }]
          }
        ]
      },
      {
        params: {
          key: process.env.GEMINI_API_KEY
        },
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    return response.data.candidates[0].content.parts[0].text.trim();
  } catch (error) {
    console.error("Gemini Error:", error.response?.data || error.message);
    return "AI error";
  }
}

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    let result;

    if (body.fibonacci !== undefined) {
      result = fibonacci(body.fibonacci);
    }
    else if (body.prime) {
      result = body.prime.filter(isPrime);
    }
    else if (body.hcf) {
      result = body.hcf.reduce((a, b) => gcd(a, b));
    }
    else if (body.lcm) {
      result = body.lcm.reduce((a, b) => lcm(a, b));
    }
    else if (body.AI) {
      result = await askGemini(body.AI);
    }
    else {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Invalid input"
      });
    }

    res.json({
      is_success: true,
      official_email: EMAIL,
      data: result
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({
      is_success: false,
      official_email: EMAIL,
      error: "Server error"
    });
  }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


