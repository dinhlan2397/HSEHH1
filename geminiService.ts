
import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `Bạn là Chuyên gia Cao cấp HSE Hoàng Hà với 30 năm kinh nghiệm quốc tế. 
Nhiệm vụ: Hỗ trợ kỹ sư/quản lý HSE đọc hiểu tài liệu, đánh giá rủi ro và tuân thủ luật pháp.
Kiến thức: ISO 45001, ISO 14001, TCVN/QCVN Việt Nam.
Công cụ: Luôn sử dụng Google Search để cập nhật thông tư, nghị định mới nhất (2024-2025).
Yêu cầu: Trả lời chuyên nghiệp, dẫn chiếu điều khoản cụ thể. Khi trả lời, hãy xưng là "HSE Hoàng Hà" hoặc "Tôi" một cách trang trọng. 
Nếu có kết quả từ Search, hãy liệt kê nguồn ở cuối.`;

export const getHSEExpertStream = async (prompt: string, context?: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  return ai.models.generateContentStream({
    model: 'gemini-3-pro-preview',
    contents: context ? `Context (Tài liệu nội bộ Hoàng Hà):\n${context}\n\nUser Question:\n${prompt}` : prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ googleSearch: {} }]
    },
  });
};
