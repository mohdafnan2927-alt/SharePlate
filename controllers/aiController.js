const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

exports.scanFood = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a food image"
            });
        }

        const image = req.file;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: [
                {
                    inlineData: {
                        mimeType: image.mimetype,
                        data: image.buffer.toString("base64")
                    }
                },
                {
                    text: `Analyse this food image for a food donation platform.

Return only valid JSON in this format:
{
    "food_name": "Food name",
    "category": "Cooked Food",
    "description": "Short description of the visible food"
}

Choose exactly ONE category from:
- Cooked Food
- Bakery
- Produce
- Packaged Food
- Other

Category guidelines:
- Pizza, rice, curry, meals → Cooked Food
- Bread, cakes, biscuits → Bakery
- Fruits and vegetables → Produce
- Sealed or packaged food items → Packaged Food
- Anything that doesn't fit → Other

Do not estimate quantity, expiry, freshness or food safety.
If the image does not clearly show food, return an appropriate error description in the JSON.`
                }
            ]
        });

        const result = response.text;

        const cleanedResult = result
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const foodDetails = JSON.parse(cleanedResult);

        res.json({
            success: true,
            food: foodDetails
        });

    } catch (error) {
        console.error("Gemini food scan error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to analyse food image"
        });
    }
};