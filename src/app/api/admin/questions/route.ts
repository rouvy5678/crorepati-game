import { NextRequest, NextResponse } from 'next/server';
import { verifyHostRequest } from '@/lib/server/auth';
import { GameRepository } from '@/lib/server/gameRepository';
import { OptionKey, Question } from '@/types/game';

export const dynamic = 'force-dynamic';

function validateQuestion(value: unknown): value is Question {
  if (!value || typeof value !== 'object') return false;
  const question = value as Partial<Question>;
  const options = question.options;
  return typeof question.id === 'string' && question.id.trim().length > 0 && question.id.length <= 100 &&
    Number.isInteger(question.guest_set) && question.guest_set! >= 1 && question.guest_set! <= 20 &&
    Number.isInteger(question.question_number) && question.question_number! >= 1 && question.question_number! <= 7 &&
    typeof question.question === 'string' && question.question.trim().length > 0 && question.question.length <= 3000 &&
    typeof question.category === 'string' && typeof question.difficulty === 'string' &&
    !!options && (['A', 'B', 'C', 'D'] as OptionKey[]).every((key) =>
      typeof options[key] === 'string' && options[key].trim().length > 0 && options[key].length <= 1000
    ) &&
    ['A', 'B', 'C', 'D'].includes(question.correct_option as string) &&
    ['regular', 'audio', 'visual', undefined].includes(question.type);
}

export async function GET(req: NextRequest) {
  try {
    if (!await verifyHostRequest(req)) return NextResponse.json({ success: false, error: 'Host access required.' }, { status: 403 });
    const questions = await GameRepository.getQuestionBank();
    return NextResponse.json({ success: true, questions }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load the question bank.';
    return NextResponse.json({ success: false, error: message }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await verifyHostRequest(req);
    if (!session) return NextResponse.json({ success: false, error: 'Host access required.' }, { status: 403 });
    const state = await GameRepository.getRoomState(session.roomPin);
    if (!['LOBBY', 'ROUND_COMPLETE', 'FINAL_RESULTS'].includes(state.phase)) {
      return NextResponse.json({ success: false, error: 'Question bank edits are available between game rounds.' }, { status: 409 });
    }

    const body = await req.json();
    if (body?.action === 'delete') {
      if (typeof body.id !== 'string' || !body.id.trim()) return NextResponse.json({ success: false, error: 'Question id is required.' }, { status: 400 });
      const deleted = await GameRepository.softDeleteQuestion(body.id);
      if (!deleted) return NextResponse.json({ success: false, error: 'Question was not found.' }, { status: 404 });
      return NextResponse.json({ success: true });
    }

    const questions = body?.action === 'upsert' ? [body.question] : body?.action === 'upsert_batch' ? body.questions : null;
    if (!Array.isArray(questions) || questions.length < 1 || questions.length > 1000 || !questions.every(validateQuestion)) {
      return NextResponse.json({ success: false, error: 'Question data is invalid or exceeds the import limit.' }, { status: 400 });
    }
    const ids = new Set<string>();
    const fingerprints = new Set<string>();
    for (const question of questions as Question[]) {
      const normalizedText = question.question.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
      const fingerprint = JSON.stringify([
        question.guest_set, question.question_number, question.type || 'regular',
        normalizedText, question.options, question.correct_option,
        question.type === 'visual' ? question.image_file : null,
        question.type === 'audio' ? question.audio_file : null,
      ]);
      if (ids.has(question.id) || fingerprints.has(fingerprint)) {
        return NextResponse.json({ success: false, error: 'Import contains duplicate ids or duplicate question content for the same contestant and level.' }, { status: 400 });
      }
      ids.add(question.id);
      fingerprints.add(fingerprint);
    }

    await GameRepository.saveQuestionOverrides(questions as Question[]);
    return NextResponse.json({ success: true, saved: questions.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save the question bank.';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
