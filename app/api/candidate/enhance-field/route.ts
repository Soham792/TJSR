import { NextRequest, NextResponse } from 'next/server';
import { groq, safeJSON } from '@/lib/groq-api';

export async function POST(req: NextRequest) {
  try {
    const { type, items, projectName, techStack } = await req.json();
    if (!items || !Array.isArray(items)) return NextResponse.json({ error: 'Items must be an array' }, { status: 400 });

    const systemPrompt = `You are an expert resume writer. Enhance the candidate's ${type} for better impact and clarity. Return JSON with 'enhanced' array of matching length.`;
    const userPrompt = `
      Type: ${type}
      Project: ${projectName || 'N/A'}
      Tech Stack: ${techStack || 'N/A'}
      
      Items to enhance:
      ---
      ${items.join('\n')}
      ---
      
      Rules:
      - Preserve the number of items.
      - Use strong action verbs.
      - Add context where needed.
      
      Return JSON:
      {
        "enhanced": ["Enhanced Item 1", "Enhanced Item 2", ...]
      }
    `;

    const raw = await groq([{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]);
    const data = safeJSON(raw, { enhanced: items });
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
