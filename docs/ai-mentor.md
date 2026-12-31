# AI Mentor

How the platform's AI works, what it may do, and how to switch it on for a new course.

## Tasks

| Task | Function | When | Uses | Without a model |
|---|---|---|---|---|
| Hint | `explain-mistake`, `mode: hint` | first wrong answer | question, options, key, section | section hint from the course profile |
| Explanation | `explain-mistake`, `mode: explanation` | the answer has already been shown | the same + the author's note | right answer + author's note + section |
| Daily plan | `daily-recommendation` | once a day per course | last results, goal, current lesson | the same plan in a fixed sentence |
| Lesson question | `ask-mentor` | "Dars boʻyicha savolingiz bormi?" | text of the open lesson only | a message to try later |

Pro only (`profiles.subscription_tier = 'pro'` or `is_admin`), checked on the server.

## Path of a request

1. **Sign-in and tier**: `runtime.ts`. The user comes from the JWT, the tier from the database.
2. **Is it allowed now?**: `access.ts`. Nothing about a question from a running exam; `ask-mentor` is closed
   during a mock exam. An explanation needs two wrong tries or a finished attempt with that question,
   otherwise the learner gets a hint.
3. **Course profile**: `courses/`. Audience, sections, section hints, subject rules.
4. **Facts**: `lessonText.ts` picks lesson passages, `dailyPlan.ts` decides the plan by rules,
   `answerKey.ts` reads the key. The model never chooses the right answer or the plan; it words them.
5. **Limit**: `ai_reserve_call` books the call before it is made. No journal, no model call.
6. **Model**: `provider.ts`, any OpenAI-compatible endpoint. One retry on 429/5xx/timeout, 12 s in total.
7. **Check**: `guard.ts`. Latin Uzbek, no Markdown, a hint must not contain the answer or its letter; a lesson
   answer must cite a passage that was actually sent. A failed check shows the no-model text.
8. **Journal**: `ai_requests` keeps sizes and outcomes, never texts. Only checked model answers are cached,
   keyed by `PROMPT_VERSION`: bump it when a prompt changes.

Limits per learner and day (Tashkent time): 30 lesson questions, 60 hints, 60 explanations, 5 plan attempts per
learner for all courses together. Cached answers and failed model calls do not count.

## A new course

1. Get the official attestation specification of the subject: section names and codes.
2. Add `supabase/functions/_shared/ai/courses/<slug>.ts` with `status: 'draft'` and list it in `courses/index.ts`.
   - `domains`: codes exactly as in `question_bank.domain`; `label` as in the specification; `hint` is one
     sentence that helps on any question of the section and names no answer. A subject teacher checks them.
   - `rules`: what the model must watch for in this subject.
   - `lessonSource`: `lesson_steps`, or `course_documents` with `documentKey`.
   - `pages`: only pages that show this course's own content, otherwise `null`.
3. When the course row exists, set `courseId` and `status: 'live'`, run `npm test`, deploy the functions.

A course without a profile still gets hints, explanations and lesson questions with neutral wording
(`defaultProfile`), but no daily plan.

`ona-tili.ts` is a draft: its five sections are provisional and must be replaced by the official specification.

## Switching it on

In this order:

1. Apply `supabase/migrations/20261231100000_ai_mentor_core.sql`.
2. Deploy `explain-mistake`, `daily-recommendation`, `ask-mentor`.
3. Secrets: `GROQ_API_KEY` (or `AI_API_KEY`); optional `AI_MODEL`, `AI_BASE_URL`.
   Default model: `openai/gpt-oss-120b`. The previous one, `llama-3.3-70b-versatile`, was shut down by Groq for
   self-serve accounts on 2026-08-16.
4. Try each task with a Pro account and read `ai_requests`:

```sql
select task, status, detail, count(*), round(avg(latency_ms)) as ms, sum(input_tokens) as tokens_in, sum(output_tokens) as tokens_out
from ai_requests where created_at > now() - interval '1 day' group by 1, 2, 3 order by 1, 4 desc;

select f.created_at, r.task, f.question, f.answer from ai_feedback f join ai_requests r on r.id = f.request_id
where not f.helpful and f.resolved_at is null order by f.created_at desc;
```

## Known gaps

- Uzbek quality of the model has not been judged by a teacher on real lessons yet.
- Geografiya has no daily plan card: its mock exam results are kept in the browser, so the server cannot see them.
- `ai_feedback` has no screen in the admin panel; use the query above.

## Next

1. Admin screen: reports, refusals by the checks, tokens per course.
2. Author's assistant: question drafts from a lesson for new courses, each reviewed by a teacher before it is published.
3. Practice on the weakest section, chosen by rules from `quiz_attempts` and finished attempts.
