import express from "express";

const router = express.Router();

router.post("/speak", async (request, response) => {
  try {
    const { text } = request.body;

    if (!text || typeof text !== "string") {
      return response.status(400).json({
        success: false,
        error: "Text is required.",
      });
    }

    if (text.length > 5000) {
      return response.status(400).json({
        success: false,
        error: "Text is too long. Maximum is 5000 characters.",
      });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID;

    if (!apiKey || !voiceId) {
      return response.status(500).json({
        success: false,
        error: "ElevenLabs configuration is missing.",
      });
    }

    const elevenResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      },
    );

    if (!elevenResponse.ok) {
      const errorText = await elevenResponse.text();
      console.error("ElevenLabs error:", errorText);

      return response.status(elevenResponse.status).json({
        success: false,
        error: "ElevenLabs could not generate speech.",
      });
    }

    const audioBuffer = Buffer.from(
      await elevenResponse.arrayBuffer(),
    );

    response.setHeader("Content-Type", "audio/mpeg");
    response.setHeader("Content-Length", audioBuffer.length);

    return response.send(audioBuffer);
  } catch (error) {
    console.error("Speech generation failed:", error);

    return response.status(500).json({
      success: false,
      error: "Speech generation failed.",
    });
  }
});

export default router;
