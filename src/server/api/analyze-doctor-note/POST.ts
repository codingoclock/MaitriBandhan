import type { Request, Response } from 'express';

interface DoctorNoteRequest {
  file_base64: string;
  file_name: string;
  file_mime: string;
  patient_name: string;
  pregnancy_month: number | null;
}

interface DoctorNoteResponse {
  note_id: string;
  extracted_text: string;
  summary: string;
  instructions: string[];
  warnings: string[];
  conditions: string[];
  key_points?: string[];
  fileName: string;
  uploadedAt: string;
}

export default async function handler(req: Request, res: Response) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const payload: DoctorNoteRequest = req.body;

    console.log('📥 Request received');
    console.log('   File:', payload.file_name);
    console.log('   Base64 length:', payload.file_base64?.length || 0);
    console.log('   Patient:', payload.patient_name);
    console.log('   Month:', payload.pregnancy_month);

    if (!payload.file_base64 || !payload.file_name) {
      console.error('❌ Missing file or file_name');
      return res.status(400).json({ 
        error: 'Missing file_base64 or file_name in request',
      });
    }

    // ──────────────────────────────────────────────────────────────────────
    // Forward to FastAPI backend using JSON with base64 file
    // ──────────────────────────────────────────────────────────────────────
    const backendUrl = process.env.FASTAPI_URL || 'http://127.0.0.1:8000';
    const endpoint = `${backendUrl}/api/doctor-note/upload`;
    
    console.log(`📤 Forwarding to backend: ${endpoint}`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minute timeout

    try {
      const backendResponse = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log(`📊 Backend response status: ${backendResponse.status}`);

      if (!backendResponse.ok) {
        const errorText = await backendResponse.text();
        console.error(`❌ Backend error: ${errorText.substring(0, 500)}`);
        
        try {
          const errorJson = JSON.parse(errorText);
          return res.status(backendResponse.status).json({
            error: errorJson.detail || 'Failed to process doctor note',
          });
        } catch {
          return res.status(backendResponse.status).json({
            error: `Backend error: ${backendResponse.statusText}`,
          });
        }
      }

      const backendData = await backendResponse.json();
      console.log('✅ Backend response received');

      // ──────────────────────────────────────────────────────────────────────
      // Transform backend response to match frontend expectations
      // ──────────────────────────────────────────────────────────────────────
      const result: DoctorNoteResponse = {
        note_id: backendData.note_id || '',
        extracted_text: backendData.extracted_text || '',
        summary: backendData.summary || 'विश्लेषण उपलब्ध नहीं।',
        instructions: backendData.instructions || [],
        warnings: backendData.warnings || [],
        conditions: backendData.conditions || [],
        key_points: backendData.key_points || [],
        fileName: payload.file_name || 'doctor-note',
        uploadedAt: new Date().toISOString(),
      };

      res.json(result);
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('💥 Request timeout (2 minutes)');
        return res.status(504).json({ error: 'Request timeout - analysis took too long' });
      }
      throw error;
    }
  } catch (error) {
    console.error('💥 Analysis error:', error);
    const message = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: message });
  }
}
