-- Geografiya kursi: Real va Oddiy mock savollari server tekshiruvi uchun (avtomatik yaratilgan).
-- Manba: kurs/geografiya (build/export_site.py). Kalitlar faqat question_keys jadvalida (RLS: faqat admin).
BEGIN;
INSERT INTO public.courses (id, title, description) VALUES
  ('0c7e57a7-0000-4000-8000-000000000003', 'Geografiya attestatsiyasi', 'Geografiya fani o‘qituvchilari uchun malaka toifa sinoviga tayyorgarlik')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a430ac1e-352d-5c64-aec0-be83550c4a68', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'easy', 'bilish', 'Biogeografiya o‘simlik va hayvonlarning tarqalishini o‘rganadi.
A) Iqtisodiy va ijtimoiy geografiya tarmog‘i.
B) Ijtimoiy geografiya tarmog‘i.
C) Iqtisodiy geografiya tarmog‘i.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a430ac1e-352d-5c64-aec0-be83550c4a68', 'uz', 'Qaysi fan tabiiy geografiya tarmoqlariga kiradi?', '[{"text": "Siyosiy geografiya"}, {"text": "Aholi geografiyasi"}, {"text": "Transport geografiyasi"}, {"text": "Biogeografiya"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a430ac1e-352d-5c64-aec0-be83550c4a68', '{"type": "single", "correct_index": 3, "correct_text": "Biogeografiya"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b438814c-4e53-5245-9e4a-7d9f4f0691ab', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Turli davr xaritalari va manbalarini taqqoslash — tarixiy-kartografik usul.
B) Tajriba o‘tkazilmagan.
C) 100 yil oldin sun’iy yo‘ldosh suratlari bo‘lmagan.
D) Bir joyda muntazam o‘lchov emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b438814c-4e53-5245-9e4a-7d9f4f0691ab', 'uz', 'Geograf o‘tgan 100 yillik xaritalar va yilnomalarni solishtirib, Orol qirg‘oq chizig‘ining o‘zgarishini tikladi. Bu asosan qaysi usul?', '[{"text": "Tarixiy-kartografik (qiyosiy) usul"}, {"text": "Laboratoriya tajribasi"}, {"text": "Aerokosmik usul"}, {"text": "Statsionar kuzatish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b438814c-4e53-5245-9e4a-7d9f4f0691ab', '{"type": "single", "correct_index": 0, "correct_text": "Tarixiy-kartografik (qiyosiy) usul"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4f8b0260-c7d0-5bdb-8e56-f4f87da28d1f', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', '90 − 50 + 23,5 = 63,5°.
A) Kun-tun tengligi uchun hisoblangan.
B) 23,5° kenglikdan ayirilib, keyin 90 dan ayirilgan.
C) Qishki Quyosh turishi uchun hisoblangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4f8b0260-c7d0-5bdb-8e56-f4f87da28d1f', 'uz', '22-iyunda 50° sh.k. dagi shaharda tushdagi Quyosh balandligi qancha?', '[{"text": "40°"}, {"text": "73,5°"}, {"text": "16,5°"}, {"text": "63,5°"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4f8b0260-c7d0-5bdb-8e56-f4f87da28d1f', '{"type": "single", "correct_index": 3, "correct_text": "63,5°"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c0638cdb-a003-56c0-9543-a24765d6a951', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Qutb kuni — shimolda, zenit — 23,5° sh.k., ekvatorda kun = tun, janubda qutb tuni.
A) Iyunda Quyosh zenitda Shimoliy tropikda.
C) Qutb doirasidan shimolda Quyosh botmaydi, zenitda emas.
D) Iyunda shimolda qutb kuni, janubda qutb tuni.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c0638cdb-a003-56c0-9543-a24765d6a951', 'uz', 'Kenglikni 22-iyundagi hodisa bilan moslashtiring.
1) 66,5° sh.k. dan shimolda  2) 23,5° sh.k.  3) 0°  4) 66,5° j.k. dan janubda
a) Quyosh tushda zenitda  b) qutb kuni  c) qutb tuni  d) kun va tun ≈ 12 soatdan', '[{"text": "1–b, 2–d, 3–a, 4–c"}, {"text": "1–b, 2–a, 3–d, 4–c"}, {"text": "1–a, 2–b, 3–d, 4–c"}, {"text": "1–c, 2–a, 3–d, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c0638cdb-a003-56c0-9543-a24765d6a951', '{"type": "single", "correct_index": 1, "correct_text": "1–b, 2–a, 3–d, 4–c"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1f4b240b-c819-5cc6-8657-0ae08a1730b8', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Delta — daryo yotqiziqlari to‘planishidan hosil bo‘ladi.
A) Ichki kuch.
B) Tektonik harakat.
D) Yer po‘stining yorilishi — ichki kuch.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1f4b240b-c819-5cc6-8657-0ae08a1730b8', 'uz', 'Qaysi relyef shakli asosan tashqi (ekzogen) kuchlar natijasida hosil bo‘lgan?', '[{"text": "Vulqon konusi"}, {"text": "Burmali tog‘ tizmasi"}, {"text": "Daryo deltasi"}, {"text": "Rift vodiysi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1f4b240b-c819-5cc6-8657-0ae08a1730b8', '{"type": "single", "correct_index": 2, "correct_text": "Daryo deltasi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c5539a1b-3393-5112-a326-ba79c64c7de1', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'hard', 'mulohaza', 'Subduksiya zonasi — zilzila va vulkanizm manbai.
B) Oqimlar zilzila sababi emas.
C) Aholi zichligi tektonik faollikka ta’sir qilmaydi.
D) Yaponiya mo‘tadil va subtropik kengliklarda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c5539a1b-3393-5112-a326-ba79c64c7de1', 'uz', 'Yaponiyada zilzila va vulqonlar ko‘p. Qaysi tushuntirish eng to‘liq?', '[{"text": "Yaponiya bir nechta litosfera plitalari tutashgan, okean plitasi botadigan zonada joylashgan"}, {"text": "Yaponiya atrofida iliq oqimlar bor"}, {"text": "Yaponiyada aholi zich"}, {"text": "Yaponiya ekvatorda joylashgan"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c5539a1b-3393-5112-a326-ba79c64c7de1', '{"type": "single", "correct_index": 0, "correct_text": "Yaponiya bir nechta litosfera plitalari tutashgan, okean plitasi botadigan zonada joylashgan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('23c168ce-be30-5e80-b217-27ff2ee7524e', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Farq 2500 m → 15 °C → 16 − 15 = +1 °C.
A) Balandlikda harorat pasayadi.
B) 3700 m to‘liq olingan.
C) Faqat 1000 m uchun tuzatish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('23c168ce-be30-5e80-b217-27ff2ee7524e', 'uz', 'Qishloq 1200 m balandlikda, harorat +16 °C. 3700 m balandlikdagi dovonda harorat qancha bo‘ladi?', '[{"text": "+31 °C"}, {"text": "−6,2 °C"}, {"text": "+10 °C"}, {"text": "+1 °C"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('23c168ce-be30-5e80-b217-27ff2ee7524e', '{"type": "single", "correct_index": 3, "correct_text": "+1 °C"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('812cd861-8d78-5b3b-a00c-fe80e3b1d693', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Ekvatorial past → subtropik yuqori → mo‘tadil past → qutb yuqori.
A) Ekvatorda past bosim.
B) Subtropik maksimum mo‘tadil minimumdan oldin.
C) Qutb maksimumi eng oxirda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('812cd861-8d78-5b3b-a00c-fe80e3b1d693', 'uz', 'Bosim mintaqalarini ekvatordan Shimoliy qutbga qarab tartiblang.
1) qutb yuqori bosimi  2) ekvatorial past bosim  3) mo‘tadil past bosim  4) subtropik yuqori bosim', '[{"text": "4, 2, 3, 1"}, {"text": "2, 3, 4, 1"}, {"text": "2, 4, 1, 3"}, {"text": "2, 4, 3, 1"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('812cd861-8d78-5b3b-a00c-fe80e3b1d693', '{"type": "single", "correct_index": 3, "correct_text": "2, 4, 3, 1"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('086a084a-5927-5f73-b528-c21265851928', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'easy', 'bilish', 'Chuchuk suvning asosiy qismi muzliklarda.
B) Juda kam.
C) Daryolarda chuchuk suvning juda kichik qismi.
D) Muzliklardan ancha kam.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('086a084a-5927-5f73-b528-c21265851928', 'uz', 'Chuchuk suvning eng katta zaxirasi qayerda to‘plangan?', '[{"text": "Muzliklarda (asosan Antarktida va Grenlandiya)"}, {"text": "Atmosferada"}, {"text": "Daryolarda"}, {"text": "Ko‘llarda"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('086a084a-5927-5f73-b528-c21265851928', '{"type": "single", "correct_index": 0, "correct_text": "Muzliklarda (asosan Antarktida va Grenlandiya)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('289f8c42-e6ee-5516-a669-ae9ecd7f3d2b', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Ekvatorial ≈ 6378 km > qutbiy ≈ 6357 km.
B) Meridian aylanasi ekvatordan biroz qisqa.
C) Yer ideal shar emas.
D) Qutbiy radius ≈ 21 km kichik.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('289f8c42-e6ee-5516-a669-ae9ecd7f3d2b', 'uz', 'Yer qutblardan siqilganligi sababli qaysi o‘lcham kattaroq?', '[{"text": "Ekvatorial radius"}, {"text": "Meridian uzunligi ekvatordan katta"}, {"text": "Ikkalasi teng"}, {"text": "Qutbiy radius"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('289f8c42-e6ee-5516-a669-ae9ecd7f3d2b', '{"type": "single", "correct_index": 0, "correct_text": "Ekvatorial radius"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('59c897a6-9c4b-525c-8e29-6279d5f2425e', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'easy', 'bilish', 'Hurmuz — Fors qo‘ltig‘idan chiqish yo‘li.
A) O‘rta Yer dengizini Atlantika bilan.
B) Andaman dengizini Janubiy Xitoy dengizi bilan.
D) Qizil dengizni Aden qo‘ltig‘i bilan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('59c897a6-9c4b-525c-8e29-6279d5f2425e', 'uz', 'Qaysi bo‘g‘oz Fors qo‘ltig‘ini Ummon qo‘ltig‘i bilan tutashtiradi?', '[{"text": "Gibraltar"}, {"text": "Malakka"}, {"text": "Hurmuz"}, {"text": "Bab-al-Mandab"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('59c897a6-9c4b-525c-8e29-6279d5f2425e', '{"type": "single", "correct_index": 2, "correct_text": "Hurmuz"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d5204e4f-51e1-5f08-9568-2927aa08f1f2', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Botiq — subduksiya, tizma — plitalar ajralishi.
A) Sho‘rlik relyef shaklini belgilamaydi.
B) Harorat bog‘liq emas.
D) Daryolar botiqlarni hosil qilmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d5204e4f-51e1-5f08-9568-2927aa08f1f2', 'uz', 'Tinch okeani chekkalarida chuqur botiqlar ko‘p, Atlantika o‘rtasida esa uzun suv osti tizmasi bor. Bu farqni nima tushuntiradi?', '[{"text": "Tinch okeani sho‘rroq"}, {"text": "Atlantika sovuqroq"}, {"text": "Tinch okeani chekkasida plitalar botadi, Atlantika o‘rtasida ajraladi"}, {"text": "Tinch okeanida daryolar ko‘p quyiladi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d5204e4f-51e1-5f08-9568-2927aa08f1f2', '{"type": "single", "correct_index": 2, "correct_text": "Tinch okeani chekkasida plitalar botadi, Atlantika o‘rtasida ajraladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9412072c-bc76-542c-a5b5-3ca28d8bb999', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', '12 × 50 = 600 g.
A) Bir xona ortiq.
C) Bir xona kam.
D) Bo‘lingan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9412072c-bc76-542c-a5b5-3ca28d8bb999', 'uz', 'Sho‘rligi 12 ‰ bo‘lgan 50 kg suvda qancha tuz bor?', '[{"text": "6 kg"}, {"text": "600 g"}, {"text": "60 g"}, {"text": "4,2 g"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9412072c-bc76-542c-a5b5-3ca28d8bb999', '{"type": "single", "correct_index": 1, "correct_text": "600 g"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('56048f52-62d6-5862-8888-c53c87b10d5b', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Namib — Bengela; Yevropa — Shimoliy Atlantika; Yaponiya — Kuro-Sio; Peru — Peru oqimi.
A) Namib — Afrika (Bengela), Peru — Janubiy Amerika.
B) Kuro-Sio — Yaponiya qirg‘og‘ida.
D) G‘arbiy Yevropa — Atlantika oqimi; Yaponiya — Kuro-Sio.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('56048f52-62d6-5862-8888-c53c87b10d5b', 'uz', 'Qirg‘oqni unga ta’sir qiluvchi oqim bilan moslashtiring.
1) Namib cho‘li  2) G‘arbiy Yevropa  3) Yaponiyaning janubi  4) Peru va Chili qirg‘og‘i
a) Shimoliy Atlantika iliq oqimi  b) Bengela sovuq oqimi  c) Kuro-Sio iliq oqimi  d) Peru sovuq oqimi', '[{"text": "1–d, 2–a, 3–c, 4–b"}, {"text": "1–b, 2–a, 3–d, 4–c"}, {"text": "1–b, 2–a, 3–c, 4–d"}, {"text": "1–b, 2–c, 3–a, 4–d"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('56048f52-62d6-5862-8888-c53c87b10d5b', '{"type": "single", "correct_index": 2, "correct_text": "1–b, 2–a, 3–c, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7b108318-b2b5-511c-bcf9-88809dde461f', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'hard', 'mulohaza', 'Iliq oqim kuchsizlansa, qirg‘oq qishi sovuqlashadi.
A) Iliq oqim kamaysa, isimaydi.
C) Iliq suv kamayishi bug‘lanishni kamaytiradi.
D) Golfstrim — muhim isituvchi omil.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7b108318-b2b5-511c-bcf9-88809dde461f', 'uz', 'Agar Golfstrim kuchsizlansa, G‘arbiy Yevropa iqlimida qanday o‘zgarish kutiladi?', '[{"text": "Iqlim tropik iqlimga aylanadi"}, {"text": "Qishlar sovuqroq, iqlim kontinentalroq bo‘ladi"}, {"text": "Yog‘in keskin ko‘payadi"}, {"text": "Hech narsa o‘zgarmaydi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7b108318-b2b5-511c-bcf9-88809dde461f', '{"type": "single", "correct_index": 1, "correct_text": "Qishlar sovuqroq, iqlim kontinentalroq bo‘ladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e786e81a-4ed2-5b36-8450-5cf1803ea71f', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'easy', 'bilish', 'Sahroi Kabir — Afrikaning shimolida.
A) Osiyoda Gobi, Arabiston cho‘llari.
B) Avstraliyada Katta Qumli cho‘l.
D) Atakama, Patagoniya.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e786e81a-4ed2-5b36-8450-5cf1803ea71f', 'uz', 'Sahroi Kabir qaysi materikda joylashgan?', '[{"text": "Osiyo"}, {"text": "Avstraliya"}, {"text": "Afrika"}, {"text": "Janubiy Amerika"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e786e81a-4ed2-5b36-8450-5cf1803ea71f', '{"type": "single", "correct_index": 2, "correct_text": "Afrika"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3f4f7f27-2900-5a2b-bec0-010d921769f8', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Passatlar va tog‘ to‘sig‘i + Peru oqimi.
B) G‘arbiy qirg‘oq tropik kenglikda, sovuq oqim bilan.
C) Sharqda iliq Braziliya oqimi.
D) And juda baland.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3f4f7f27-2900-5a2b-bec0-010d921769f8', 'uz', 'And tog‘larining g‘arbiy yonbag‘ri (Peru, Chili shimoli) quruq, sharqiy yonbag‘ri esa sernam. Sababi nima?', '[{"text": "Sharqdan keladigan passatlar namini sharqiy yonbag‘irda qoldiradi, g‘arbda esa sovuq oqim ta’siri"}, {"text": "G‘arbda ekvatorial past bosim"}, {"text": "Sharqda sovuq oqim"}, {"text": "And tog‘lari past"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3f4f7f27-2900-5a2b-bec0-010d921769f8', '{"type": "single", "correct_index": 0, "correct_text": "Sharqdan keladigan passatlar namini sharqiy yonbag‘irda qoldiradi, g‘arbda esa sovuq oqim ta’siri"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e501e3d7-ac33-5b9c-b6e0-7d7e50fc2aac', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'easy', 'bilish', 'Shimoliy Muz < Hind < Atlantika < Tinch.
A) Shimoliy Muz — eng kichik.
C) Hind okeani Atlantikadan kichik.
D) Tinch okeani — eng katta.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e501e3d7-ac33-5b9c-b6e0-7d7e50fc2aac', 'uz', 'Okeanlarni maydoni oshib borish tartibida joylang.
1) Atlantika  2) Hind  3) Tinch  4) Shimoliy Muz', '[{"text": "2, 4, 1, 3"}, {"text": "4, 2, 1, 3"}, {"text": "4, 1, 2, 3"}, {"text": "4, 2, 3, 1"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e501e3d7-ac33-5b9c-b6e0-7d7e50fc2aac', '{"type": "single", "correct_index": 1, "correct_text": "4, 2, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ab7fb85b-9def-55ff-87c6-674038ec6830', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Baykal rift havzasida — tektonik ko‘l.
A) Baykal juda chuqur va cho‘ziq — tektonik.
C) Krater ko‘llari kichik.
D) Tabiiy ko‘l.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ab7fb85b-9def-55ff-87c6-674038ec6830', 'uz', 'Baykal ko‘li qanday kelib chiqishga ega?', '[{"text": "Muzlik o‘yib ketgan"}, {"text": "Tektonik — yer po‘stining yorig‘ida hosil bo‘lgan"}, {"text": "Vulqon krateri"}, {"text": "Sun’iy suv ombori"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ab7fb85b-9def-55ff-87c6-674038ec6830', '{"type": "single", "correct_index": 1, "correct_text": "Tektonik — yer po‘stining yorig‘ida hosil bo‘lgan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6a2e5e21-5d27-5465-ac8f-e01529509295', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Tundra — Arktika qirg‘oqlari.
A) Dasht va preriyalar.
C) O‘rta Yer dengizi tipidagi iqlim.
D) Subtropik hudud.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6a2e5e21-5d27-5465-ac8f-e01529509295', 'uz', 'Shimoliy Amerikaning qaysi qismida tundra zonasi joylashgan?', '[{"text": "Buyuk tekisliklarda"}, {"text": "Shimoliy qirg‘oqlari va Arktika orollarida"}, {"text": "Kaliforniyada"}, {"text": "Meksika qo‘ltig‘i bo‘yida"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6a2e5e21-5d27-5465-ac8f-e01529509295', '{"type": "single", "correct_index": 1, "correct_text": "Shimoliy qirg‘oqlari va Arktika orollarida"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b9a5b1f9-8f77-58a0-8c86-65db9a3daf52', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'hard', 'mulohaza', 'Kam yog‘in va katta bug‘lanish — daryo tarmog‘i siyrak.
A) Sharqda tog‘ tizmasi bor.
B) Tropik va subtropik kengliklarda.
C) Materik okean bilan o‘ralgan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b9a5b1f9-8f77-58a0-8c86-65db9a3daf52', 'uz', 'Afrika va Avstraliya ikkalasi tropik kengliklarda joylashgan, lekin Avstraliyada yirik daryo tizimlari kam. Sababi?', '[{"text": "Avstraliyada tog‘lar yo‘q"}, {"text": "Avstraliya qutbga yaqin"}, {"text": "Avstraliyani okean o‘ramaydi"}, {"text": "Avstraliya kichik va asosan quruq — ichki qismida yog‘in juda kam, bug‘lanish yuqori"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b9a5b1f9-8f77-58a0-8c86-65db9a3daf52', '{"type": "single", "correct_index": 3, "correct_text": "Avstraliya kichik va asosan quruq — ichki qismida yog‘in juda kam, bug‘lanish yuqori"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('32c38bfb-5052-50b5-a2c6-d32266976aba', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', '1983-yilda «Vostok» stansiyasida −89,2 °C qayd etilgan.
B) Yer yuzasida bunday harorat qayd etilmagan.
C) Bu Sibirda ham kuzatiladigan qiymat.
D) Juda yuqori.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('32c38bfb-5052-50b5-a2c6-d32266976aba', 'uz', 'Antarktidada «Vostok» stansiyasi yaqinida qayd etilgan rekord past harorat taxminan qancha?', '[{"text": "−89,2 °C"}, {"text": "−120 °C"}, {"text": "−40 °C"}, {"text": "−15 °C"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('32c38bfb-5052-50b5-a2c6-d32266976aba', '{"type": "single", "correct_index": 0, "correct_text": "−89,2 °C"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3b304bd4-a3ea-553d-90ed-9a4699aa4fe4', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'easy', 'bilish', '5 qo‘shni: Qozog‘iston, Qirg‘iziston, Tojikiston, Afg‘oniston, Turkmaniston.
B) Afg‘oniston ham qo‘shni.
C) Qozog‘iston, Qirg‘iziston, Tojikiston, Turkmaniston, Afg‘oniston — 5 ta.
D) Xitoy bilan chegara yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3b304bd4-a3ea-553d-90ed-9a4699aa4fe4', 'uz', 'O‘zbekiston nechta davlat bilan chegaradosh?', '[{"text": "5 ta"}, {"text": "4 ta"}, {"text": "3 ta"}, {"text": "6 ta"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3b304bd4-a3ea-553d-90ed-9a4699aa4fe4', '{"type": "single", "correct_index": 0, "correct_text": "5 ta"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ff9c3f6d-23fe-5323-ad01-98814ab887a2', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Burmali tog‘ tuzilmalari rudali konlarga boy.
A) O‘zbekistonda yo‘q.
C) Ular g‘arbda.
D) Bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ff9c3f6d-23fe-5323-ad01-98814ab887a2', 'uz', 'Olmaliq va Angren atrofida rudali va ko‘mir konlari ko‘p. Bu qaysi geologik tuzilma bilan bog‘liq?', '[{"text": "Okean shelfi"}, {"text": "Tyan-Shanning burmali tog‘ tuzilmalari (Qurama va Chotqol)"}, {"text": "Turon plitasining cho‘kindi qatlamlari"}, {"text": "Vulqon orollari"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ff9c3f6d-23fe-5323-ad01-98814ab887a2', '{"type": "single", "correct_index": 1, "correct_text": "Tyan-Shanning burmali tog‘ tuzilmalari (Qurama va Chotqol)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a2f909ee-7c5a-53d5-ad60-0237a84ab619', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'easy', 'bilish', 'Chirchiq → Sirdaryo; Surxondaryo → Amudaryo; Zarafshon — cho‘lda; Sirdaryo → Kichik Orol.
A) Surxondaryo Amudaryoga quyiladi.
C) Zarafshon Orolga yetmaydi; Sirdaryo Kichik Orolga quyiladi.
D) Chirchiq — Sirdaryoga, Surxondaryo — Amudaryoga quyiladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a2f909ee-7c5a-53d5-ad60-0237a84ab619', 'uz', 'Daryoni u quyiladigan yoki tugaydigan joy bilan moslashtiring.
1) Chirchiq  2) Surxondaryo  3) Zarafshon  4) Sirdaryo
a) Sirdaryo  b) Orol dengizi (Kichik Orol)  c) Amudaryo  d) cho‘lda tugaydi (Amudaryoga yetmaydi)', '[{"text": "1–a, 2–d, 3–c, 4–b"}, {"text": "1–a, 2–c, 3–d, 4–b"}, {"text": "1–a, 2–c, 3–b, 4–d"}, {"text": "1–c, 2–a, 3–d, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a2f909ee-7c5a-53d5-ad60-0237a84ab619', '{"type": "single", "correct_index": 1, "correct_text": "1–a, 2–c, 3–d, 4–b"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7321555f-9384-568f-8bfd-f666fb2c5342', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Shimolda tog‘ to‘sig‘i yo‘q — sovuq havo erkin kiradi.
B) Musson O‘zbekistonga xos emas.
C) Okean juda uzoq.
D) Tekisliklardagi sovuqni tushuntirmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7321555f-9384-568f-8bfd-f666fb2c5342', 'uz', 'O‘zbekistonda qishda harorat −20 °C dan pastga tushishi mumkinligining asosiy sababi qaysi?', '[{"text": "Shimoldan ochiq hudud orqali Arktika va Sibir sovuq havo massalarining kirib kelishi"}, {"text": "Yozgi mussonlar"}, {"text": "Okeanning sovituvchi ta’siri"}, {"text": "Baland tog‘lar ustidagi muzliklar"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7321555f-9384-568f-8bfd-f666fb2c5342', '{"type": "single", "correct_index": 0, "correct_text": "Shimoldan ochiq hudud orqali Arktika va Sibir sovuq havo massalarining kirib kelishi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ec8f7d88-83fc-5e70-ad74-9f4af219cfe0', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', '28,3 − 2,3 = 26,0 °C.
A) Qiymatlar qo‘shilgan.
C) Faqat iyul harorati.
D) O‘rtacha qiymat hisoblangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ec8f7d88-83fc-5e70-ad74-9f4af219cfe0', 'uz', 'R-01 klimatogrammasi (Toshkent) bo‘yicha yillik harorat amplitudasi qancha?', '[{"text": "30,6 °C"}, {"text": "26,0 °C"}, {"text": "28,3 °C"}, {"text": "15,3 °C"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ec8f7d88-83fc-5e70-ad74-9f4af219cfe0', '{"type": "single", "correct_index": 1, "correct_text": "26,0 °C"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('211d81af-2c5a-55b7-8398-b5569f37356e', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Qish (minimum) → bahor → yoz boshi → iyul (maksimum).
A) Yanvarda suv eng kam.
B) Aprelda suv maydan kam.
D) Iyulda maksimum.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('211d81af-2c5a-55b7-8398-b5569f37356e', 'uz', 'Muzlikdan to‘yinadigan daryoda suv sarfining yil davomidagi o‘zgarishini (kamdan ko‘pga) tartiblang.
1) iyul  2) yanvar  3) may  4) aprel', '[{"text": "4, 2, 3, 1"}, {"text": "2, 3, 4, 1"}, {"text": "2, 4, 3, 1"}, {"text": "2, 4, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('211d81af-2c5a-55b7-8398-b5569f37356e', '{"type": "single", "correct_index": 2, "correct_text": "2, 4, 3, 1"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3e9630a2-4cb8-5f0e-aee9-2d4d5fbbf421', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'hard', 'mulohaza', 'Orolbo‘yi — tuz-chang chiqindilari eng ko‘p tushadigan hudud.
A) Asosiy ta’sir Orolbo‘yida.
C) Tuz-chang bo‘ronlari jiddiy zarar keltiradi.
D) Farg‘ona juda uzoqda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3e9630a2-4cb8-5f0e-aee9-2d4d5fbbf421', 'uz', 'Orol dengizining qurigan tubidan ko‘tarilgan tuz va chang qaysi hududlarga ko‘proq zarar yetkazadi?', '[{"text": "Faqat Toshkent shahriga"}, {"text": "Qoraqalpog‘iston va Xorazmdagi ekinzorlar va aholi salomatligiga"}, {"text": "Hech qaysi hududga"}, {"text": "Faqat Farg‘ona vodiysiga"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3e9630a2-4cb8-5f0e-aee9-2d4d5fbbf421', '{"type": "single", "correct_index": 1, "correct_text": "Qoraqalpog‘iston va Xorazmdagi ekinzorlar va aholi salomatligiga"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('cf5cd392-8201-5a40-b94a-ee7e90ccea50', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Tog‘ mintaqasi — jigarrang tuproq, o‘rmonlar.
B) Tekislik.
C) Bo‘z tuproqli qirlar, efemerlar.
D) O‘tloqlar.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('cf5cd392-8201-5a40-b94a-ee7e90ccea50', 'uz', 'Yong‘oq-mevali o‘rmonlar va archazorlar O‘zbekiston tog‘larining qaysi mintaqasiga xos?', '[{"text": "Tog‘ mintaqasi (≈ 1200–2800 m)"}, {"text": "Cho‘l"}, {"text": "Adir"}, {"text": "Yaylov"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('cf5cd392-8201-5a40-b94a-ee7e90ccea50', '{"type": "single", "correct_index": 0, "correct_text": "Tog‘ mintaqasi (≈ 1200–2800 m)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('047c805a-75c1-51b3-b9c6-9baa3ba128f2', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'easy', 'bilish', 'Bo‘z tuproq — adir va tog‘oldi tuprog‘i.
A) Tayga tuprog‘i.
C) Dasht zonasiga xos, O‘zbekistonda deyarli yo‘q.
D) Cho‘lning gilli yuzasi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('047c805a-75c1-51b3-b9c6-9baa3ba128f2', 'uz', 'Adirlar va tog‘oldi tekisliklarining asosiy tuproq turi qaysi?', '[{"text": "Podzol"}, {"text": "Bo‘z tuproq"}, {"text": "Qora tuproq (chernozyom)"}, {"text": "Taqir"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('047c805a-75c1-51b3-b9c6-9baa3ba128f2', '{"type": "single", "correct_index": 1, "correct_text": "Bo‘z tuproq"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6079dfa3-d656-5242-bfb8-cb3dc57afcd6', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Surxondaryo — eng janubiy va issiq hudud.
A) Bu ta’rifga mos emas — eng issiq hudud emas.
B) Quruq plato, qishi sovuq.
C) Qishi sovuq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6079dfa3-d656-5242-bfb8-cb3dc57afcd6', 'uz', 'Tavsif: «O‘zbekistonning eng issiq hududi, yanvar o‘rtacha harorati musbat, anor va xurmo yetishtiriladi, janubda Amudaryo». Qaysi okrug?', '[{"text": "Farg‘ona"}, {"text": "Ustyurt"}, {"text": "Quyi Amudaryo"}, {"text": "Surxondaryo"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6079dfa3-d656-5242-bfb8-cb3dc57afcd6', '{"type": "single", "correct_index": 3, "correct_text": "Surxondaryo"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('73ab29b0-6c6d-58ea-954f-2b134c74d89a', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'hard', 'mulohaza', 'To‘qay — cho‘l zonasidagi muhim ekotizim.
A) Aksincha, cho‘llanishga to‘sqinlik qiladi.
B) Ekologik vazifasi muhimroq.
C) Daryo bo‘ylarida, tekislikda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('73ab29b0-6c6d-58ea-954f-2b134c74d89a', 'uz', 'Nima uchun to‘qaylarni muhofaza qilish O‘zbekiston uchun muhim?', '[{"text": "To‘qaylar cho‘lni kengaytiradi"}, {"text": "To‘qaylar faqat yog‘och manbai"}, {"text": "To‘qaylar tog‘larda o‘sadi"}, {"text": "To‘qaylar daryo qirg‘oqlarini mustahkamlaydi, cho‘lda bioxilma-xillik va mikroiqlim manbai"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('73ab29b0-6c6d-58ea-954f-2b134c74d89a', '{"type": "single", "correct_index": 3, "correct_text": "To‘qaylar daryo qirg‘oqlarini mustahkamlaydi, cho‘lda bioxilma-xillik va mikroiqlim manbai"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5170a1f7-b5e9-5d15-8e91-a3be17772a85', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'easy', 'bilish', 'Navoiy viloyati markazi — Navoiy shahri.
B) Viloyatdagi sanoat shahri.
C) Buxoro viloyati markazi.
D) Qashqadaryo markazi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5170a1f7-b5e9-5d15-8e91-a3be17772a85', 'uz', 'Navoiy viloyatining ma’muriy markazi qaysi shahar?', '[{"text": "Navoiy"}, {"text": "Zarafshon"}, {"text": "Buxoro"}, {"text": "Qarshi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5170a1f7-b5e9-5d15-8e91-a3be17772a85', '{"type": "single", "correct_index": 0, "correct_text": "Navoiy"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('aa03ba0c-4f06-5f06-8e04-6126d134bf17', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', '4 200 000 : 16 800 = 250 kishi/km².
B) Nisbat teskari.
C) Ming km² hisobga olinmagan.
D) Bir xona ortiq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('aa03ba0c-4f06-5f06-8e04-6126d134bf17', 'uz', 'Viloyat aholisi 4,2 mln, maydoni 16,8 ming km². Aholi zichligi qancha?', '[{"text": "250 kishi/km²"}, {"text": "4 kishi/km²"}, {"text": "25 kishi/km²"}, {"text": "2500 kishi/km²"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('aa03ba0c-4f06-5f06-8e04-6126d134bf17', '{"type": "single", "correct_index": 0, "correct_text": "250 kishi/km²"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b773dfe9-88dc-546b-8c32-d34790d64396', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Muruntov, Gazli, Angren, Qalmoqqir.
A) Muruntov — oltin, Qalmoqqir — mis.
C) Gazli — gaz, Angren — ko‘mir.
D) Angren — ko‘mir.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b773dfe9-88dc-546b-8c32-d34790d64396', 'uz', 'Konni uning foydali qazilmasi bilan moslashtiring.
1) Muruntov  2) Gazli  3) Angren  4) Qalmoqqir
a) mis  b) qo‘ng‘ir ko‘mir  c) oltin  d) tabiiy gaz', '[{"text": "1–a, 2–d, 3–b, 4–c"}, {"text": "1–c, 2–d, 3–b, 4–a"}, {"text": "1–c, 2–b, 3–d, 4–a"}, {"text": "1–c, 2–d, 3–a, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b773dfe9-88dc-546b-8c32-d34790d64396', '{"type": "single", "correct_index": 1, "correct_text": "1–c, 2–d, 3–b, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('bda45773-1a48-527c-951b-217b3a84c0a6', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Marg‘ilon — ipak to‘qimachiligi markazi.
A) Asakada.
B) Buxoro va Qashqadaryoda.
D) Olmaliqda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('bda45773-1a48-527c-951b-217b3a84c0a6', 'uz', 'Marg‘ilon shahri an’anaviy ravishda qaysi tarmoq bilan mashhur?', '[{"text": "Avtomobilsozlik"}, {"text": "Gaz qazib olish"}, {"text": "Ipakchilik (atlas, adras)"}, {"text": "Rangli metallurgiya"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('bda45773-1a48-527c-951b-217b3a84c0a6', '{"type": "single", "correct_index": 2, "correct_text": "Ipakchilik (atlas, adras)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ebdd96e9-0c93-5de7-8df8-e3301ae635d4', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Toshkent → Samarqand → Navoiy → Buxoro → Urganch → Xiva.
A) Urganch Buxorodan keyin.
B) Samarqand Navoiydan oldin.
D) Navoiy Buxorodan oldin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ebdd96e9-0c93-5de7-8df8-e3301ae635d4', 'uz', 'Toshkentdan Xivaga temir yo‘l bo‘ylab ketayotganda shaharlarning uchrash tartibini joylang.
1) Buxoro  2) Samarqand  3) Urganch  4) Navoiy', '[{"text": "2, 4, 3, 1"}, {"text": "4, 2, 1, 3"}, {"text": "2, 4, 1, 3"}, {"text": "2, 1, 4, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ebdd96e9-0c93-5de7-8df8-e3301ae635d4', '{"type": "single", "correct_index": 2, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9692257b-1a87-59ac-9b0c-3a1e51624ad2', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Iste’molchiga yaqinlik — tez buziladigan mahsulotlar uchun asosiy omil.
A) Bog‘liq emas.
B) Asosiy omil — iste’molchi.
C) Bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9692257b-1a87-59ac-9b0c-3a1e51624ad2', 'uz', 'Shahar atrofida sut chorvachiligi va issiqxona sabzavotchiligi rivojlanishining sababi nima?', '[{"text": "Shahar atrofida gaz konlari"}, {"text": "Shahar atrofida yaylovlar ko‘p"}, {"text": "Shahar atrofi cho‘l"}, {"text": "Tez buziladigan mahsulot uchun iste’molchiga yaqinlik"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9692257b-1a87-59ac-9b0c-3a1e51624ad2', '{"type": "single", "correct_index": 3, "correct_text": "Tez buziladigan mahsulot uchun iste’molchiga yaqinlik"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a8255e60-4303-5819-99aa-7f5d54f5b94d', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'hard', 'mulohaza', 'Chuqur qayta ishlash — barqaror va daromadli iqtisodiyot.
A) Taqiqlanmagan.
B) Asosiy sabab emas.
D) Zaxiralar mavjud.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a8255e60-4303-5819-99aa-7f5d54f5b94d', 'uz', 'O‘zbekiston eksportida xomashyo ulushini kamaytirib, tayyor mahsulot ulushini oshirish nima uchun muhim?', '[{"text": "Xomashyo eksporti taqiqlangan"}, {"text": "Tayyor mahsulot tashish arzon"}, {"text": "Qo‘shilgan qiymat va ish o‘rinlari mamlakatda qoladi, jahon narxlari tebranishiga bog‘liqlik kamayadi"}, {"text": "Xomashyo zaxiralari tugagan"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a8255e60-4303-5819-99aa-7f5d54f5b94d', '{"type": "single", "correct_index": 2, "correct_text": "Qo‘shilgan qiymat va ish o‘rinlari mamlakatda qoladi, jahon narxlari tebranishiga bog‘liqlik kamayadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('13409249-ea81-56dd-b558-bf0596efe138', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'easy', 'bilish', 'Jizzax, Buxoro, Surxondaryo, Namangan rayonlari.
A) Buxoro Zarafshon rayonida.
B) Surxondaryo — Janubiy, Namangan — Farg‘ona.
C) Jizzax — Mirzacho‘l, Buxoro — Zarafshon.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('13409249-ea81-56dd-b558-bf0596efe138', 'uz', 'Viloyatni iqtisodiy rayon bilan moslashtiring.
1) Jizzax  2) Buxoro  3) Surxondaryo  4) Namangan
a) Farg‘ona  b) Mirzacho‘l  c) Janubiy  d) Zarafshon', '[{"text": "1–b, 2–c, 3–d, 4–a"}, {"text": "1–b, 2–d, 3–a, 4–c"}, {"text": "1–d, 2–b, 3–c, 4–a"}, {"text": "1–b, 2–d, 3–c, 4–a"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('13409249-ea81-56dd-b558-bf0596efe138', '{"type": "single", "correct_index": 3, "correct_text": "1–b, 2–d, 3–c, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('88d55034-9078-5637-a9d2-4e75b0186219', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Sirdaryo viloyati — Sirdaryo IES, Mirzacho‘l.
A) Janubda.
B) Zarafshon vohasida.
C) Quyi Amudaryoda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('88d55034-9078-5637-a9d2-4e75b0186219', 'uz', 'Tavsif: «Viloyat Toshkent viloyati va Jizzax orasida, Mirzacho‘lda; respublikadagi eng yirik IES shu yerda; asosan paxta va g‘alla». Qaysi viloyat?', '[{"text": "Qashqadaryo"}, {"text": "Samarqand"}, {"text": "Xorazm"}, {"text": "Sirdaryo"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('88d55034-9078-5637-a9d2-4e75b0186219', '{"type": "single", "correct_index": 3, "correct_text": "Sirdaryo"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5f1847e7-fda2-551e-b541-a24661290e58', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'easy', 'bilish', '37 859 698 kishi (Milliy statistika qo‘mitasi).
B) Haqiqiy qiymatdan yuqori.
C) Bu 2019-yil oxiridagi qiymatga yaqin.
D) Bu taxminan 2012–2013-yillar qiymatiga yaqin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5f1847e7-fda2-551e-b541-a24661290e58', 'uz', '2025-yil 1-iyul holatiga O‘zbekiston aholisi qaysi qiymatga eng yaqin (stat.uz)?', '[{"text": "37,86 mln"}, {"text": "40,5 mln"}, {"text": "33,9 mln"}, {"text": "30,0 mln"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5f1847e7-fda2-551e-b541-a24661290e58', '{"type": "single", "correct_index": 0, "correct_text": "37,86 mln"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8e57d47e-bab6-587e-8071-c4ec755143be', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'hard', 'mulohaza', 'Aholi ko‘p, yer kam — bandlik asosiy masala.
A) Aksincha, eng zich hudud.
B) Daryolar ko‘p.
D) Dengiz yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8e57d47e-bab6-587e-8071-c4ec755143be', 'uz', 'Farg‘ona iqtisodiy rayonining rivojlanish istiqbolida eng dolzarb muammo qaysi?', '[{"text": "Aholining juda kamligi"}, {"text": "Suv manbalarining umuman yo‘qligi"}, {"text": "Yer resurslarining tanqisligi va aholining yuqori zichligi — yangi ish o‘rinlari, sanoat va xizmatlarni rivojlantirish zarur"}, {"text": "Dengiz bo‘yida joylashganligi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8e57d47e-bab6-587e-8071-c4ec755143be', '{"type": "single", "correct_index": 2, "correct_text": "Yer resurslarining tanqisligi va aholining yuqori zichligi — yangi ish o‘rinlari, sanoat va xizmatlarni rivojlantirish zarur"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d63ea70d-24dc-565b-8b7d-660c31938b1a', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'easy', 'bilish', 'AQSH — 50 shtatdan iborat federativ prezidentlik respublikasi.
A) Konstitutsion monarxiya.
B) Unitar davlat.
D) Unitar parlament respublikasi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d63ea70d-24dc-565b-8b7d-660c31938b1a', 'uz', 'Qaysi davlat federativ prezidentlik respublikasi?', '[{"text": "Buyuk Britaniya"}, {"text": "Fransiya"}, {"text": "AQSH"}, {"text": "Italiya"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d63ea70d-24dc-565b-8b7d-660c31938b1a', '{"type": "single", "correct_index": 2, "correct_text": "AQSH"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('82f41b06-5a5d-5c20-a3e9-97ee6c979fb6', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Ikki davlatning birlashishi — miqdoriy o‘zgarish.
A) Monarxiya o‘rnatilmagan.
B) Davlatlar soni kamaygan.
D) Ikkala davlat ham mustaqil edi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('82f41b06-5a5d-5c20-a3e9-97ee6c979fb6', 'uz', '1990-yilda Germaniya Federativ Respublikasi va Germaniya Demokratik Respublikasi birlashdi. Bu siyosiy xaritadagi qanday o‘zgarish?', '[{"text": "Boshqaruv shaklining monarxiyaga o‘zgarishi"}, {"text": "O‘zgarish bo‘lmagan"}, {"text": "Miqdoriy o‘zgarish — davlatlarning birlashishi"}, {"text": "Mustamlakaning mustaqillikka erishishi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('82f41b06-5a5d-5c20-a3e9-97ee6c979fb6', '{"type": "single", "correct_index": 2, "correct_text": "Miqdoriy o‘zgarish — davlatlarning birlashishi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b961aff3-dcb8-5e0e-b0c5-62babdb285db', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', '1200 mlrd : 50 mlrd = 24 yil.
A) Ko‘paytirilgan.
B) Trln va mlrd to‘g‘ri o‘tkazilmagan.
C) Bir xona ortiq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b961aff3-dcb8-5e0e-b0c5-62babdb285db', 'uz', 'Mamlakatda gaz zaxirasi 1,2 trln m³, yillik qazib olish 50 mlrd m³. Resurs ta’minlanganligi qancha?', '[{"text": "60 yil"}, {"text": "2,4 yil"}, {"text": "240 yil"}, {"text": "24 yil"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b961aff3-dcb8-5e0e-b0c5-62babdb285db', '{"type": "single", "correct_index": 3, "correct_text": "24 yil"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('96b96e7f-91f3-592e-a707-ac84b76ddca6', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Monreal — ozon; Parij — iqlim; Antarktika shartnomasi — tinch maqom.
A) Ozon — Monreal, iqlim — Parij.
B) Antarktida — Antarktika shartnomasi.
D) Ozon muammosi — Monreal protokoli.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('96b96e7f-91f3-592e-a707-ac84b76ddca6', 'uz', 'Muammoni unga qarshi xalqaro hujjat yoki chora bilan moslashtiring.
1) ozon qatlamining yemirilishi  2) iqlim o‘zgarishi  3) Antarktidani harbiylashtirish xavfi
a) Antarktika shartnomasi (1959)  b) Monreal protokoli (1987)  c) Parij kelishuvi (2015)', '[{"text": "1–c, 2–b, 3–a"}, {"text": "1–b, 2–a, 3–c"}, {"text": "1–b, 2–c, 3–a"}, {"text": "1–a, 2–c, 3–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('96b96e7f-91f3-592e-a707-ac84b76ddca6', '{"type": "single", "correct_index": 2, "correct_text": "1–b, 2–c, 3–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c4664433-8d1e-5395-9c47-1c83b4873d97', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', '21 : 25 × 100 = 84 %.
B) Nisbat teskari hisoblangan.
C) 84 % juda yuqori.
D) 16 % — qishloq aholisi ulushi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c4664433-8d1e-5395-9c47-1c83b4873d97', 'uz', 'Mamlakat aholisi 25 mln, shahar aholisi 21 mln. Urbanizatsiya darajasi va mamlakat tipi haqida qaysi xulosa to‘g‘ri?', '[{"text": "84 % — yuqori urbanizatsiyalashgan mamlakat"}, {"text": "119 % — ma’lumot xato"}, {"text": "84 % — past urbanizatsiya"}, {"text": "16 % — qishloq mamlakati"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c4664433-8d1e-5395-9c47-1c83b4873d97', '{"type": "single", "correct_index": 0, "correct_text": "84 % — yuqori urbanizatsiyalashgan mamlakat"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c9e2a87b-0c4b-58b9-baac-a6ae587e083c', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'hard', 'mulohaza', '«Demografik portlash» ijtimoiy infratuzilmaga yuk keltiradi.
A) Aksincha, yosh aholi ko‘p.
C) Urbanizatsiya o‘smoqda.
D) Bu past tug‘ilishli mamlakatlarga xos.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c9e2a87b-0c4b-58b9-baac-a6ae587e083c', 'uz', 'Nigerda tug‘ilish juda yuqori, o‘lim tez kamaymoqda. Kelgusi 20 yilda qaysi muammo eng dolzarb bo‘ladi?', '[{"text": "Mehnat resurslarining yetishmasligi"}, {"text": "Ta’lim, sog‘liqni saqlash va oziq-ovqatga talabning keskin oshishi"}, {"text": "Shaharlarning kamayishi"}, {"text": "Aholining qarishi va pensiya xarajatlari"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c9e2a87b-0c4b-58b9-baac-a6ae587e083c', '{"type": "single", "correct_index": 1, "correct_text": "Ta’lim, sog‘liqni saqlash va oziq-ovqatga talabning keskin oshishi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b9973274-5955-5b7d-9358-0e3236627879', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Energiya sig‘imi yuqori — arzon elektr manbaiga yaqinlik.
B) Asosiy omil emas.
C) Boksit konlari quruqlikda.
D) Asosiy omil — energiya.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b9973274-5955-5b7d-9358-0e3236627879', 'uz', 'Alyuminiy eritish zavodlari ko‘pincha yirik GESlar yaqinida quriladi. Sababi nima?', '[{"text": "Ishlab chiqarish juda ko‘p elektr energiyasini talab qiladi"}, {"text": "Suv transporti yagona yo‘l"}, {"text": "Alyuminiy rudasi faqat daryolarda topiladi"}, {"text": "Iste’molchilar daryo bo‘yida yashaydi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b9973274-5955-5b7d-9358-0e3236627879', '{"type": "single", "correct_index": 0, "correct_text": "Ishlab chiqarish juda ko‘p elektr energiyasini talab qiladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ef20a2e0-e54e-5b97-a380-fd0b1a3278ec', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Shri-Lanka, Avstraliya, Shveysariya, Saudiya Arabistoni.
B) Avstraliya — mineral xomashyo.
C) Shveysariya — moliya va aniq mexanika.
D) Choy — Shri-Lanka, temir ruda — Avstraliya.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ef20a2e0-e54e-5b97-a380-fd0b1a3278ec', 'uz', 'Davlatni uning eng mashhur xo‘jalik ixtisosi bilan moslashtiring.
1) Shri-Lanka  2) Avstraliya  3) Shveysariya  4) Saudiya Arabistoni
a) neft eksporti  b) choy eksporti  c) bank xizmatlari, soat va farmatsevtika  d) temir ruda va ko‘mir eksporti', '[{"text": "1–b, 2–d, 3–c, 4–a"}, {"text": "1–b, 2–c, 3–d, 4–a"}, {"text": "1–b, 2–d, 3–a, 4–c"}, {"text": "1–d, 2–b, 3–c, 4–a"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ef20a2e0-e54e-5b97-a380-fd0b1a3278ec', '{"type": "single", "correct_index": 0, "correct_text": "1–b, 2–d, 3–c, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1d7abddc-fd45-577d-95a9-afae143f79ef', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'easy', 'bilish', 'Suvaysh — Misr hududida, Yevropa–Osiyo dengiz yo‘lining qisqa yo‘li.
A) Bu Kil kanali.
C) Bog‘liq emas.
D) Bu Panama kanali.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1d7abddc-fd45-577d-95a9-afae143f79ef', 'uz', 'Suvaysh kanali qaysi ikki suv havzasini tutashtiradi?', '[{"text": "Shimoliy va Boltiq dengizi"}, {"text": "O‘rta Yer dengizi va Qizil dengiz"}, {"text": "Qora va Kaspiy dengizi"}, {"text": "Atlantika va Tinch okeani"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1d7abddc-fd45-577d-95a9-afae143f79ef', '{"type": "single", "correct_index": 1, "correct_text": "O‘rta Yer dengizi va Qizil dengiz"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('70928c3d-1bed-54d2-815b-78900bb6c7bf', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Kirim (yog‘in) va chiqim (bug‘lanish, oqim) hisobi — balans usuli.
A) Joylashuv tahlili.
B) Fikr o‘rganiladi.
D) O‘tmish sharoiti.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('70928c3d-1bed-54d2-815b-78900bb6c7bf', 'uz', 'Daryo havzasida bir yil davomida yog‘in, bug‘lanish va daryo oqimini hisoblab, suv zaxirasi o‘zgarishini aniqlash qaysi usul?', '[{"text": "Kartografik usul"}, {"text": "So‘rovnoma"}, {"text": "Balans usuli"}, {"text": "Paleogeografik usul"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('70928c3d-1bed-54d2-815b-78900bb6c7bf', '{"type": "single", "correct_index": 2, "correct_text": "Balans usuli"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('782eb062-f69c-5234-80c7-8f18e65ae834', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'hard', 'mulohaza', 'Strategik dengiz «tor joyi».
A) Ahamiyati — transport yo‘li sifatida.
B) Bu Gibraltar.
C) Chuqurlik asosiy omil emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('782eb062-f69c-5234-80c7-8f18e65ae834', 'uz', 'Malakka bo‘g‘ozining geosiyosiy ahamiyati nimada?', '[{"text": "U yerda neft qazib olinadi"}, {"text": "U Yevropa va Afrikani ajratadi"}, {"text": "U eng chuqur bo‘g‘oz"}, {"text": "Hind va Tinch okeanlari o‘rtasidagi eng qisqa dengiz yo‘li — Sharqiy Osiyo savdosi va neft tashishining asosiy yo‘lagi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('782eb062-f69c-5234-80c7-8f18e65ae834', '{"type": "single", "correct_index": 3, "correct_text": "Hind va Tinch okeanlari o‘rtasidagi eng qisqa dengiz yo‘li — Sharqiy Osiyo savdosi va neft tashishining asosiy yo‘lagi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('088fba9d-1c27-5825-ac2b-ff1c1a9baf20', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '1 sm = 20 km → 7,5 × 20 = 150 km.
A) Bir xona kam.
B) Bir xona ortiq.
C) Bo‘lingan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('088fba9d-1c27-5825-ac2b-ff1c1a9baf20', 'uz', '1 : 2 000 000 masshtabli xaritada ikki shahar orasidagi masofa 7,5 sm. Joydagi masofa qancha?', '[{"text": "15 km"}, {"text": "1500 km"}, {"text": "26,7 km"}, {"text": "150 km"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('088fba9d-1c27-5825-ac2b-ff1c1a9baf20', '{"type": "single", "correct_index": 3, "correct_text": "150 km"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b7cb1eeb-5c32-5c87-8ce2-077bd93888e1', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Farq 10 soat → 22:00 − 10 = 12:00.
A) Farq 10 soat, 5+? emas.
C) Faqat 5 soat ayirilgan.
D) G‘arbdagi shaharda vaqt orqada.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b7cb1eeb-5c32-5c87-8ce2-077bd93888e1', 'uz', 'Toshkentda (UTC+5) 22:00. Shu paytda Nyu-Yorkda (UTC−5) soat necha?', '[{"text": "03:00"}, {"text": "12:00 (shu kuni)"}, {"text": "17:00"}, {"text": "08:00 (ertasi kuni)"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b7cb1eeb-5c32-5c87-8ce2-077bd93888e1', '{"type": "single", "correct_index": 1, "correct_text": "12:00 (shu kuni)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9f5f2ed6-224f-5e60-950a-c12a3bc6123f', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Shimolroq — pastroq: Moskva (34,2°) < Nukus (47,5°) < Termiz (53°) < Qohira (60°).
A) Bu kamayish tartibi.
B) Nukus Termizdan shimolroq — Quyosh pastroq.
D) Moskva eng shimolda — Quyosh eng past.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9f5f2ed6-224f-5e60-950a-c12a3bc6123f', 'uz', '21-martda shaharlarni tushdagi Quyosh balandligi oshib borish tartibida joylang.
1) Termiz (37° sh.k.)  2) Nukus (42,5° sh.k.)  3) Moskva (55,8° sh.k.)  4) Qohira (30° sh.k.)', '[{"text": "4, 1, 2, 3"}, {"text": "3, 1, 2, 4"}, {"text": "3, 2, 1, 4"}, {"text": "2, 3, 1, 4"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9f5f2ed6-224f-5e60-950a-c12a3bc6123f', '{"type": "single", "correct_index": 2, "correct_text": "3, 2, 1, 4"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('42792814-34ca-577c-90ea-c833b96320c3', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '(760 − 600) × 10,5 = 1680 m.
B) Bosim farqi metrga aylantirilmagan.
C) 600 × 10,5 hisoblangan.
D) Bo‘lingan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('42792814-34ca-577c-90ea-c833b96320c3', 'uz', 'Samolyot bortidagi barometr 600 mm ni ko‘rsatmoqda, yerda 760 mm. Samolyot balandligi taxminan qancha (pastki qatlam qoidasi bo‘yicha)?', '[{"text": "≈ 1680 m"}, {"text": "≈ 160 m"}, {"text": "≈ 6300 m"}, {"text": "≈ 15 m"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('42792814-34ca-577c-90ea-c833b96320c3', '{"type": "single", "correct_index": 0, "correct_text": "≈ 1680 m"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('45236ff0-f2a7-5788-8a4c-60264182c002', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'A = a : 0,6 = 12 : 0,6 = 20 g/m³.
B) Ko‘paytirilgan.
C) 60 : 12 hisoblangan.
D) 12 × 0,6 hisoblangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('45236ff0-f2a7-5788-8a4c-60264182c002', 'uz', 'Absolyut namlik 12 g/m³, nisbiy namlik 60 %. Shu haroratdagi maksimal namlik qancha?', '[{"text": "20 g/m³"}, {"text": "72 g/m³"}, {"text": "5 g/m³"}, {"text": "7,2 g/m³"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('45236ff0-f2a7-5788-8a4c-60264182c002', '{"type": "single", "correct_index": 0, "correct_text": "20 g/m³"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7e14516a-22bb-58d1-96cb-c04c963a31ac', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '1 200 000 × 12 : 1000 = 14 400; 14 400 − 4 000 = 10 400.
A) Mexanik o‘sish hisobga olinmagan.
C) ‰ o‘rniga % ishlatilgan.
D) Mexanik o‘sish ishorasi xato.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7e14516a-22bb-58d1-96cb-c04c963a31ac', 'uz', 'Shaharning aholisi 1 200 000, tug‘ilish 18 ‰, o‘lim 6 ‰, mexanik o‘sish −4 000. Umumiy o‘sish qancha?', '[{"text": "14 400 kishi"}, {"text": "10 400 kishi"}, {"text": "140 000 kishi"}, {"text": "18 400 kishi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7e14516a-22bb-58d1-96cb-c04c963a31ac', '{"type": "single", "correct_index": 1, "correct_text": "10 400 kishi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('49a31a4b-b642-523e-b4d1-77f776ef17a1', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'hard', 'mulohaza', 'A: 50 %, B: 60 %.
B) 50 % va 60 %.
C) Daraja ulush bilan o‘lchanadi.
D) Hisoblash xatosi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('49a31a4b-b642-523e-b4d1-77f776ef17a1', 'uz', 'A viloyat: aholi 3 mln, shahar aholisi 1,5 mln. B viloyat: aholi 2 mln, shahar aholisi 1,2 mln. Qaysi xulosa to‘g‘ri?', '[{"text": "B viloyatda urbanizatsiya darajasi yuqoriroq (60 % ga nisbatan 50 %)"}, {"text": "Ikkalasi teng"}, {"text": "A da yuqoriroq, chunki shahar aholisi ko‘proq"}, {"text": "B da 120 %"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('49a31a4b-b642-523e-b4d1-77f776ef17a1', '{"type": "single", "correct_index": 0, "correct_text": "B viloyatda urbanizatsiya darajasi yuqoriroq (60 % ga nisbatan 50 %)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('fc9e2fc4-be8d-5b4c-ae60-914f1ef5d2af', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'easy', 'bilish', 'Izoterma, oqim strelkalari, belgilar, kartogramma.
A) Harakat chiziqlari — oqimlar.
C) Kartogramma — hududlarni bo‘yash.
D) Izochiziq — bir xil qiymat; harakat chizig‘i — yo‘nalish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('fc9e2fc4-be8d-5b4c-ae60-914f1ef5d2af', 'uz', 'Xaritadagi tasvirlash usulini misol bilan moslashtiring.
1) izochiziqlar  2) harakat chiziqlari  3) shartli belgilar  4) kartogramma
a) okean oqimlarining yo‘nalishi  b) viloyatlarni zichlik bo‘yicha bo‘yash  c) bir xil haroratli nuqtalarni tutashtirish  d) konlar va shaharlar belgilari', '[{"text": "1–c, 2–d, 3–a, 4–b"}, {"text": "1–c, 2–a, 3–d, 4–b"}, {"text": "1–c, 2–a, 3–b, 4–d"}, {"text": "1–a, 2–c, 3–d, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('fc9e2fc4-be8d-5b4c-ae60-914f1ef5d2af', '{"type": "single", "correct_index": 1, "correct_text": "1–c, 2–a, 3–d, 4–b"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7fa17793-02b2-5427-9506-3b687f96e2a7', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Termizda yog‘in maksimumi — mart oyi.
A) Eng quruq oylardan.
B) Juda kam.
C) Martdan kam.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7fa17793-02b2-5427-9506-3b687f96e2a7', 'uz', 'R-13 klimatogramma (Termiz) bo‘yicha eng ko‘p yog‘in qaysi oyga to‘g‘ri keladi?', '[{"text": "Iyul (≈ 0,2 mm)"}, {"text": "Oktabr (≈ 3,0 mm)"}, {"text": "Yanvar (≈ 22,9 mm)"}, {"text": "Mart (≈ 31,5 mm)"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7fa17793-02b2-5427-9506-3b687f96e2a7', '{"type": "single", "correct_index": 3, "correct_text": "Mart (≈ 31,5 mm)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4970f303-1513-551f-adbe-859efee2ef5f', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'R-09: 4-km — 1480 m, 6-km — 950 m → (1480 − 950) : 2 = 265 m/km.
A) Balandliklar qo‘shilgan.
C) Masofa farq bilan adashtirilgan.
D) Balandlik farqi masofaga bo‘linmagan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4970f303-1513-551f-adbe-859efee2ef5f', 'uz', 'R-09 relyef profilida 4-km va 6-km nuqtalari orasida yonbag‘ir tikligi qancha (m/km)?', '[{"text": "≈ 1215 m/km"}, {"text": "≈ 265 m/km"}, {"text": "≈ 2 m/km"}, {"text": "≈ 530 m/km"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4970f303-1513-551f-adbe-859efee2ef5f', '{"type": "single", "correct_index": 1, "correct_text": "≈ 265 m/km"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('29b7254b-e11e-5acc-a372-e1081bd3af43', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'hard', 'mulohaza', '(37,5 − 24,7) : 24 ≈ 0,53 mln.
A) Bir xona ortiq.
B) Umumiy o‘sish yillarga bo‘linmagan.
C) Hisoblash xatosi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('29b7254b-e11e-5acc-a372-e1081bd3af43', 'uz', 'R-12 grafigiga ko‘ra O‘zbekiston aholisi 2000-yilda ≈ 24,7 mln, 2024-yilda ≈ 37,5 mln. 2000–2024-yillardagi o‘rtacha yillik o‘sish taxminan qancha?', '[{"text": "≈ 5,3 mln kishi/yil"}, {"text": "≈ 12,8 mln kishi/yil"}, {"text": "≈ 1,5 mln kishi/yil"}, {"text": "≈ 530 ming kishi/yil"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('29b7254b-e11e-5acc-a372-e1081bd3af43', '{"type": "single", "correct_index": 3, "correct_text": "≈ 530 ming kishi/yil"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('760ccf5f-965d-59d9-ae96-835b34e788c0', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'easy', 'bilish', 'Qadriyatlarni shakllantiruvchi tadbir — tarbiyaviy faoliyat.
A) Kasbiy o‘sish.
B) Baholash.
D) Rejalashtirish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('760ccf5f-965d-59d9-ae96-835b34e788c0', 'uz', 'Kasb standartiga ko‘ra «tarbiyaviy faoliyatni tashkil etish»ga qaysi misol mos?', '[{"text": "Malaka oshirish sertifikatini olish"}, {"text": "Choraklik nazorat ishini tekshirish"}, {"text": "Mustaqillik bayrami oldidan o‘quvchilar bilan «Vatanim xaritasi» loyihasini o‘tkazish"}, {"text": "Tematik reja tuzish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('760ccf5f-965d-59d9-ae96-835b34e788c0', '{"type": "single", "correct_index": 2, "correct_text": "Mustaqillik bayrami oldidan o‘quvchilar bilan «Vatanim xaritasi» loyihasini o‘tkazish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e3cd8dd4-acec-5919-8bd8-b4ae7c1973f9', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Jarayonda qayta aloqa olib, o‘qitishni moslash — formativ.
A) O‘quv boshidagi tekshiruv emas.
B) O‘qituvchining o‘zi o‘tkazmoqda.
D) Natija qayd etilmaydi, jarayon tuzatiladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e3cd8dd4-acec-5919-8bd8-b4ae7c1973f9', 'uz', 'Darsning o‘rtasida o‘qituvchi «Barmoqlar bilan baholang: 1 — tushunmadim, 5 — to‘liq tushundim» deb so‘radi va natijaga qarab tushuntirishni qayta takrorladi. Bu qanday baholash?', '[{"text": "Diagnostik baholash"}, {"text": "Tashqi baholash"}, {"text": "Formativ baholash"}, {"text": "Summativ baholash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e3cd8dd4-acec-5919-8bd8-b4ae7c1973f9', '{"type": "single", "correct_index": 2, "correct_text": "Formativ baholash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1a4c8076-eda7-59d5-9c87-90163e5c5f39', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Har bir harakat tegishli kasbiy yo‘nalishga mos.
A) Metodik kengash — hamkasblar, xabarnoma — ota-onalar.
C) Mezonlar baholashga oid.
D) Mezonlar — baholash; moslashtirilgan joy — inklyuziv muhit.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1a4c8076-eda7-59d5-9c87-90163e5c5f39', 'uz', 'Harakatni yo‘nalish bilan moslashtiring.
1) o‘quvchilarga baholash mezonlarini oldindan tushuntirish  2) sinfda nogironligi bor o‘quvchi uchun moslashtirilgan joy  3) maktab metodik kengashida tajriba almashish  4) ota-onalar uchun o‘quvchi yutuqlari haqida xabarnoma
a) xavfsiz va inklyuziv muhit  b) baholash va qayta aloqa  c) hamkorlik (ota-onalar)  d) kasbiy o‘sish (hamkasblar)', '[{"text": "1–b, 2–a, 3–c, 4–d"}, {"text": "1–b, 2–a, 3–d, 4–c"}, {"text": "1–d, 2–a, 3–b, 4–c"}, {"text": "1–a, 2–b, 3–d, 4–c"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1a4c8076-eda7-59d5-9c87-90163e5c5f39', '{"type": "single", "correct_index": 1, "correct_text": "1–b, 2–a, 3–d, 4–c"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('0a054cfc-6119-5fc4-b1c8-02c3eb015b88', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Xavfsiz muhit — amaliy ishning birinchi sharti.
A) Ko‘nikma shakllanmaydi; xavfsizlik ta’minlanishi mumkin.
B) Kamsitish.
C) Xavfli.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('0a054cfc-6119-5fc4-b1c8-02c3eb015b88', 'uz', 'Laboratoriya ishida o‘quvchi kimyoviy reaktivlardan foydalanmoqchi (tuproq tahlili). O‘qituvchining birinchi vazifasi?', '[{"text": "Tajribani videoda ko‘rsatib, amaliy ishni bekor qilish"}, {"text": "Faqat a’lochilarga ruxsat berish"}, {"text": "O‘quvchilarni mustaqil qoldirish"}, {"text": "Xavfsizlik qoidalarini tushuntirish va himoya vositalarini ta’minlash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('0a054cfc-6119-5fc4-b1c8-02c3eb015b88', '{"type": "single", "correct_index": 3, "correct_text": "Xavfsizlik qoidalarini tushuntirish va himoya vositalarini ta’minlash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5f6670e6-f51b-5f39-9a26-c4f89f6ffe7f', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'hard', 'mulohaza', 'Refleksiya va ma’lumotga asoslangan moslashtirish.
A) Muammo hal qilinmaydi.
B) Sabab tahlil qilinmaydi.
D) O‘sish yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5f6670e6-f51b-5f39-9a26-c4f89f6ffe7f', 'uz', 'O‘qituvchi bir xil mavzuni ikki sinfda o‘tdi: birida natija yaxshi, ikkinchisida past. Kasbiy o‘sish nuqtai nazaridan eng foydali qadam?', '[{"text": "Mavzuni bekor qilish"}, {"text": "Past natijali sinfni «qobiliyatsiz» deb hisoblash"}, {"text": "Ikki darsni solishtirib (metod, vaqt, sinf xususiyati), farq sababini aniqlash va rejani moslashtirish"}, {"text": "Hech narsani o‘zgartirmaslik"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5f6670e6-f51b-5f39-9a26-c4f89f6ffe7f', '{"type": "single", "correct_index": 2, "correct_text": "Ikki darsni solishtirib (metod, vaqt, sinf xususiyati), farq sababini aniqlash va rejani moslashtirish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5375883c-ec8a-5273-bc1a-96e2ae2ca2f3', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Komenskiyning «oltin qoidasi» — hamma narsani sezgi a’zolari orqali taqdim etish.
A) Yodlash ko‘rgazmalilik emas.
C) Montessori o‘z tizimiga ega, klassik ko‘rgazmalilik qoidasi Komenskiyniki.
D) Ko‘rgazmalilik «oltin qoidasi» Komenskiyga tegishli.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5375883c-ec8a-5273-bc1a-96e2ae2ca2f3', 'uz', '«Ko‘rgazmalilik» tamoyili qaysi pedagog nomi bilan klassik tarzda bog‘lanadi va nimani talab qiladi?', '[{"text": "Pestalotsi; faqat yodlash"}, {"text": "Yan Amos Komenskiy; bilimni iloji boricha sezgi a’zolari orqali berish"}, {"text": "Montessori; faqat o‘yin"}, {"text": "Aristotel; faqat og‘zaki bayon"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5375883c-ec8a-5273-bc1a-96e2ae2ca2f3', '{"type": "single", "correct_index": 1, "correct_text": "Yan Amos Komenskiy; bilimni iloji boricha sezgi a’zolari orqali berish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5fb14d69-d8ca-599b-8718-2815a73c131a', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Amaliy mehnat va tabiatga g‘amxo‘rlik.
A) Bog‘liq emas.
C) Qonunlar bilan bog‘liq emas.
D) Asosiy maqsad emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5fb14d69-d8ca-599b-8718-2815a73c131a', 'uz', 'O‘quvchilar maktab hovlisida daraxt ekish va parvarish qilish ishlarida qatnashdi. Bu asosan qaysi tarbiya turlari?', '[{"text": "Jinsiy tarbiya"}, {"text": "Mehnat va ekologik tarbiya"}, {"text": "Huquqiy tarbiya"}, {"text": "Aqliy tarbiya"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5fb14d69-d8ca-599b-8718-2815a73c131a', '{"type": "single", "correct_index": 1, "correct_text": "Mehnat va ekologik tarbiya"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9d6f8b90-37e2-5353-9894-9f90026a4a87', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Tashkiliy → shartlar → bajarish → tahlil.
B) Tahlil bajarilgandan keyin.
C) Dars tashkiliy qismdan boshlanadi.
D) Shartlar bajarishdan oldin tushuntiriladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9d6f8b90-37e2-5353-9894-9f90026a4a87', 'uz', 'Nazorat darsining bosqichlarini tartiblang.
1) natijalarni tahlil qilish va xatolar ustida ishlashni rejalashtirish  2) topshiriq shartlari va baholash mezonlarini tushuntirish  3) o‘quvchilar mustaqil bajaradi  4) tashkiliy qism', '[{"text": "4, 2, 3, 1"}, {"text": "4, 2, 1, 3"}, {"text": "2, 4, 3, 1"}, {"text": "4, 3, 2, 1"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9d6f8b90-37e2-5353-9894-9f90026a4a87', '{"type": "single", "correct_index": 0, "correct_text": "4, 2, 3, 1"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('24a3b299-bd3c-5dc1-bca2-19a5fbe8d23a', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Murakkab mazmunni tushunarli qilish — didaktik qobiliyat.
B) Irodaviy ta’sir emas.
C) Uyushtirish emas.
D) Holatni sezish emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('24a3b299-bd3c-5dc1-bca2-19a5fbe8d23a', 'uz', 'O‘qituvchi murakkab «litosfera plitalari» mavzusini oddiy model (qog‘oz bo‘laklari) bilan oson tushuntirdi. Qaysi qobiliyat?', '[{"text": "Didaktik qobiliyat"}, {"text": "Avtoritar qobiliyat"}, {"text": "Tashkilotchilik qobiliyati"}, {"text": "Perseptiv qobiliyat"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('24a3b299-bd3c-5dc1-bca2-19a5fbe8d23a', '{"type": "single", "correct_index": 0, "correct_text": "Didaktik qobiliyat"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1ca20012-1f5e-5bc0-90a1-409ec755b762', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Individual suhbat — ota-ona bilan hamkorlikning asosiy shakli.
A) O‘quvchilar musobaqasi.
B) O‘qituvchilar uyushmasi.
C) O‘quv mashg‘uloti.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1ca20012-1f5e-5bc0-90a1-409ec755b762', 'uz', 'Sinf rahbarining ota-onalar bilan ishlash shakllaridan biri qaysi?', '[{"text": "Fan olimpiadasi"}, {"text": "Metodik birlashma"}, {"text": "Laboratoriya ishi"}, {"text": "Individual suhbat"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1ca20012-1f5e-5bc0-90a1-409ec755b762', '{"type": "single", "correct_index": 3, "correct_text": "Individual suhbat"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7cd8da74-ce97-5714-a93e-c232f1797ab4', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Xotirjamlik, dars ritmini saqlash va keyin alohida suhbat.
A) Ta’limdan mahrum qilish, sabab aniqlanmaydi.
C) Takt buziladi, ziddiyat kuchayadi.
D) Adolatsiz.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7cd8da74-ce97-5714-a93e-c232f1797ab4', 'uz', 'Darsda ikki o‘quvchi baland ovozda tortishib qoldi. O‘qituvchining taktga mos birinchi harakati?', '[{"text": "Ikkalasini sinfdan chiqarib yuborish"}, {"text": "Xotirjam ohangda darsni davom ettirib, ularni vaziyatdan chiqarish va keyinroq alohida gaplashish"}, {"text": "Baqirib tanbeh berish"}, {"text": "Darsni to‘xtatib, butun sinfni ayblash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7cd8da74-ce97-5714-a93e-c232f1797ab4', '{"type": "single", "correct_index": 1, "correct_text": "Xotirjam ohangda darsni davom ettirib, ularni vaziyatdan chiqarish va keyinroq alohida gaplashish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e796a6d1-c2b0-541b-954c-5bc887ffaac4', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Evristik, loyiha, inklyuziv, integral.
A) Loyiha — mahsulot.
B) Inklyuziv — jalb qilish, integral — fanlararo.
C) Evristik — kashfiyot, loyiha — mahsulot.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e796a6d1-c2b0-541b-954c-5bc887ffaac4', 'uz', 'Texnologiyani uning asosiy g‘oyasi bilan moslashtiring.
1) evristik  2) loyiha  3) inklyuziv  4) integral
a) bir necha fan mazmunini birlashtirish  b) savollar orqali kashfiyotga yetaklash  c) real mahsulot yaratish  d) alohida ehtiyojli o‘quvchilarni umumiy jarayonga jalb qilish', '[{"text": "1–b, 2–d, 3–c, 4–a"}, {"text": "1–b, 2–c, 3–a, 4–d"}, {"text": "1–c, 2–b, 3–d, 4–a"}, {"text": "1–b, 2–c, 3–d, 4–a"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e796a6d1-c2b0-541b-954c-5bc887ffaac4', '{"type": "single", "correct_index": 3, "correct_text": "1–b, 2–c, 3–d, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('cd33f2fb-0f30-54e1-a534-a41d5eb28c7c', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'BBB — bilim dinamikasini ko‘rsatadi.
A) Fikr–sabab–misol–umumlashtirish.
C) Tarmoq sxemasi.
D) Taqqoslash.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('cd33f2fb-0f30-54e1-a534-a41d5eb28c7c', 'uz', 'Mavzu boshida o‘quvchilar jadvalga «Bilaman» va «Bilishni xohlayman» ustunlarini, dars oxirida «Bildim» ustunini to‘ldirishdi. Bu qaysi metod?', '[{"text": "FSMU"}, {"text": "BBB"}, {"text": "Klaster"}, {"text": "Venn"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('cd33f2fb-0f30-54e1-a534-a41d5eb28c7c', '{"type": "single", "correct_index": 1, "correct_text": "BBB"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3f4d8601-0971-55b7-95fa-f8ded1ac0aa2', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Mezon asosida asoslangan qaror chiqarish — baholash darajasi.
A) Shunchaki tushuntirish emas, asoslangan xulosa.
B) Algoritm qo‘llashdan yuqori — mezon bo‘yicha qaror.
D) Faktni eslash emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3f4d8601-0971-55b7-95fa-f8ded1ac0aa2', 'uz', '«O‘quvchi ikki shaharning klimatogrammasini taqqoslab, qaysi biri sug‘orma dehqonchilik uchun qulayroq ekanini asoslaydi». Bu Bloom taksonomiyasining qaysi darajasi?', '[{"text": "Tushunish"}, {"text": "Qo‘llash"}, {"text": "Baholash"}, {"text": "Eslab qolish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3f4d8601-0971-55b7-95fa-f8ded1ac0aa2', '{"type": "single", "correct_index": 2, "correct_text": "Baholash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('09fd0e7f-e7e7-5e75-ba36-2a5b28206e15', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'hard', 'mulohaza', 'Real muammo + mahsulot = loyiha ta’limi.
B) Taklif tayyorlanmaydi.
C) Faol izlanish yo‘q.
D) Mahsulot va mustaqil izlanish yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('09fd0e7f-e7e7-5e75-ba36-2a5b28206e15', 'uz', 'O‘quvchilar Orol muammosini real holatda o‘rganib, mahalliy hokimlikka taklif tayyorlashi kerak. Qaysi yondashuv bu maqsadga eng mos va nima uchun?', '[{"text": "Loyiha ta’limi — real muammo bo‘yicha amaliy mahsulot (taklif) yaratiladi"}, {"text": "Faqat test — bilim tekshiriladi"}, {"text": "Dikta — matn yoziladi"}, {"text": "Ma’ruza — o‘qituvchi barcha faktlarni beradi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('09fd0e7f-e7e7-5e75-ba36-2a5b28206e15', '{"type": "single", "correct_index": 0, "correct_text": "Loyiha ta’limi — real muammo bo‘yicha amaliy mahsulot (taklif) yaratiladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b273d3c2-f3a1-508b-a09f-86ada56b0245', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Xarita — bilim manbai va tahlil vositasi.
A) Bu og‘zaki metod.
C) Xarita tahlili rasm chizish emas.
D) Bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b273d3c2-f3a1-508b-a09f-86ada56b0245', 'uz', 'Geografiya o‘qitishda «kartografik metod»ning mohiyati nimada?', '[{"text": "Faqat matn o‘qish"}, {"text": "Xarita orqali bilim olish va geografik qonuniyatlarni aniqlash"}, {"text": "Faqat rasm chizish"}, {"text": "Faqat kompyuter o‘yinlari"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b273d3c2-f3a1-508b-a09f-86ada56b0245', '{"type": "single", "correct_index": 1, "correct_text": "Xarita orqali bilim olish va geografik qonuniyatlarni aniqlash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e20a12b4-079d-5cb0-b1fa-a7ae57f39a26', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Mahalliy ma’lumot + hisob — o‘lkashunoslik va statistik metod.
B) Asosan hisob-kitob.
C) Hisob-kitob va mahalliy ma’lumot asosiy.
D) O‘yin elementi yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e20a12b4-079d-5cb0-b1fa-a7ae57f39a26', 'uz', 'O‘qituvchi «Aholi zichligi» mavzusida o‘quvchilarga o‘z tumani ma’lumotlari asosida zichlikni hisoblashni topshirdi. Bu qaysi tamoyil va metod?', '[{"text": "O‘lkashunoslik tamoyili va statistik metod"}, {"text": "Faqat kartografik metod"}, {"text": "Faqat ko‘rgazmalilik"}, {"text": "Faqat o‘yinli ta’lim"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e20a12b4-079d-5cb0-b1fa-a7ae57f39a26', '{"type": "single", "correct_index": 0, "correct_text": "O‘lkashunoslik tamoyili va statistik metod"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6343f95b-2aab-53a4-81cf-012b74356b02', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Tanishtirish → atlas → kontur xarita → tekshirish.
A) Atlasda topish mustaqil belgilashdan oldin.
B) Tekshirish bajarilgan ishdan keyin.
C) Avval ob’yekt va ahamiyati ko‘rsatiladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6343f95b-2aab-53a4-81cf-012b74356b02', 'uz', '«Geografik nomenklatura» darsida ish tartibini to‘g‘ri tuzing.
1) kontur xaritada mustaqil belgilash  2) ob’yektning ahamiyati haqida qisqa hikoya va devoriy xaritada ko‘rsatish  3) juftlikda «xarita diktanti» bilan tekshirish  4) atlasda ob’yektni topish', '[{"text": "2, 1, 4, 3"}, {"text": "2, 4, 3, 1"}, {"text": "4, 2, 1, 3"}, {"text": "2, 4, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6343f95b-2aab-53a4-81cf-012b74356b02', '{"type": "single", "correct_index": 3, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6d9cefd0-194e-5607-a342-44ace3a2af0e', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'O‘quvchi qadr-qimmati va maxfiyligi — pedagogik etikaning asosi.
B) O‘quvchi kamsitilgan.
C) Bog‘liq emas.
D) Ommaviy masxara qayta aloqa emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6d9cefd0-194e-5607-a342-44ace3a2af0e', 'uz', 'O‘qituvchi ijtimoiy tarmoqda o‘quvchining nazorat ishidagi xatolarini kulgili izoh bilan joyladi. Bu harakat qanday baholanadi?', '[{"text": "Pedagogik etika va o‘quvchi shaxsiy ma’lumotlari maxfiyligiga zid"}, {"text": "Pedagogik takt namunasi"}, {"text": "Ota-onalar bilan hamkorlik"}, {"text": "Samarali qayta aloqa"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6d9cefd0-194e-5607-a342-44ace3a2af0e', '{"type": "single", "correct_index": 0, "correct_text": "Pedagogik etika va o‘quvchi shaxsiy ma’lumotlari maxfiyligiga zid"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1a8d7058-e1e1-5727-9dce-022d9332c9ba', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'hard', 'mulohaza', 'O‘lkashunoslik va kuzatish o‘rganishni mazmunli qiladi.
A) Darslik baribir kerak.
B) Tayyorgarlik talab qilinadi.
C) Baholash saqlanadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1a8d7058-e1e1-5727-9dce-022d9332c9ba', 'uz', 'O‘qituvchi 7-sinfda «O‘zbekiston iqlimi» mavzusini o‘quvchilar maktab ob-havo stansiyasida bir hafta to‘plagan ma’lumotlar bilan boshladi. Bu qarorning asosiy afzalligi nimada?', '[{"text": "Darslik keraksiz bo‘lib qoladi"}, {"text": "O‘qituvchiga tayyorgarlik kerak emas"}, {"text": "Baholash talab qilinmaydi"}, {"text": "Mavzu o‘quvchining shaxsiy tajribasiga bog‘lanib, qiziqish va tushunish ortadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1a8d7058-e1e1-5727-9dce-022d9332c9ba', '{"type": "single", "correct_index": 3, "correct_text": "Mavzu o‘quvchining shaxsiy tajribasiga bog‘lanib, qiziqish va tushunish ortadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('45b0eb98-175b-5029-82ec-20c7071146e6', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Ekspert guruhlar va o‘zaro o‘qitish — «Arra».
B) Matnni belgilash.
C) Bilim jadvali.
D) G‘oya to‘plash.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('45b0eb98-175b-5029-82ec-20c7071146e6', 'uz', 'O‘qituvchi sinfni «Iqlim omillari» bo‘yicha 4 guruhga bo‘ldi; har guruh bitta omilni o‘rganib, keyin aralash guruhlarda boshqalarga tushuntirdi. Qaysi metod?', '[{"text": "«Arra» (zig-zag)"}, {"text": "Insert"}, {"text": "BBB"}, {"text": "Aqliy hujum"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('45b0eb98-175b-5029-82ec-20c7071146e6', '{"type": "single", "correct_index": 0, "correct_text": "«Arra» (zig-zag)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e45bd50c-3902-52a0-9b18-282de4858b8f', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Ma’lumotga asoslangan rejalashtirish.
A) Bog‘liq emas.
B) Asosiy harakat — reja tuzatish.
D) Bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e45bd50c-3902-52a0-9b18-282de4858b8f', 'uz', 'O‘qituvchi chorak oxirida o‘quvchilar natijalarini tahlil qilib, keyingi chorak rejasiga o‘zgartirish kiritdi. Bu qaysi kasbiy ko‘nikma?', '[{"text": "Tarbiyaviy tadbir o‘tkazish"}, {"text": "Ota-onalar bilan hamkorlik"}, {"text": "Baholash natijalaridan rejalashtirishda foydalanish"}, {"text": "Xavfsiz muhit yaratish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e45bd50c-3902-52a0-9b18-282de4858b8f', '{"type": "single", "correct_index": 2, "correct_text": "Baholash natijalaridan rejalashtirishda foydalanish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('0e7957a5-9a77-5e25-9da2-18dcb460a4af', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'easy', 'bilish', 'Geomorfologiya — relyef haqidagi tabiiy geografiya tarmog‘i.
A) Klimatologiya iqlimni o‘rganadi.
B) Demografiya aholi takror barpo bo‘lishini o‘rganadi.
C) Gidrologiya quruqlik suvlarini o‘rganadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('0e7957a5-9a77-5e25-9da2-18dcb460a4af', 'uz', 'Qaysi tarmoq relyef shakllarining kelib chiqishi va rivojlanishini o‘rganadi?', '[{"text": "Klimatologiya"}, {"text": "Demografiya"}, {"text": "Gidrologiya"}, {"text": "Geomorfologiya"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('0e7957a5-9a77-5e25-9da2-18dcb460a4af', '{"type": "single", "correct_index": 3, "correct_text": "Geomorfologiya"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b387530b-da51-516b-8ae3-1be9494930a0', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'h = 90 − 38 + 23,5 = 75,5°.
A) Qishki Quyosh turishi uchun hisoblangan.
B) Formula o‘rniga kenglikdan 23,5° ayirilgan (38 − 23,5).
C) Kun-tun tengligi uchun hisoblangan (90 − 38).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b387530b-da51-516b-8ae3-1be9494930a0', 'uz', 'Kengligi 38° sh.k. bo‘lgan shaharda 22-iyunda tush paytida Quyosh ufqdan qancha balandlikda bo‘ladi?', '[{"text": "28,5°"}, {"text": "14,5°"}, {"text": "52°"}, {"text": "75,5°"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b387530b-da51-516b-8ae3-1be9494930a0', '{"type": "single", "correct_index": 3, "correct_text": "75,5°"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ee10b0e9-7125-5ab5-8417-065e9749643a', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Islandiya O‘rta Atlantika tizmasining quruqlikka chiqqan qismi — ajralish chegarasi.
A) Faol yoriqlar plitalar chegarasini ko‘rsatadi.
B) Islandiya okean o‘rtasida, materik chekkasida emas.
D) Bunday chegarada Himolay kabi burmali tog‘lar hosil bo‘ladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ee10b0e9-7125-5ab5-8417-065e9749643a', 'uz', 'Islandiyada vulqonlar faol va yer yuzasida yoriqlar kengayib bormoqda. Bu orol qanday chegarada joylashgan?', '[{"text": "Plita markazida, chegaradan uzoqda"}, {"text": "Okean plitasi materik ostiga botadigan chegarada"}, {"text": "Plitalar bir-biridan uzoqlashadigan chegarada (O‘rta Atlantika tizmasi)"}, {"text": "Ikki materik plitasi to‘qnashadigan chegarada"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ee10b0e9-7125-5ab5-8417-065e9749643a', '{"type": "single", "correct_index": 2, "correct_text": "Plitalar bir-biridan uzoqlashadigan chegarada (O‘rta Atlantika tizmasi)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1bb0fed1-85f4-5bc8-b7ff-02b7a28634f6', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Mintaqalanish, ritmiklik, yaxlitlik, azonallik.
B) Ko‘l qurishining zanjir oqibatlari yaxlitlikni ko‘rsatadi.
C) Tog‘dagi almashinuv — balandlik mintaqalanishi; oqim ta’siri — azonallik.
D) Fasliy takrorlanish — ritmiklik; zanjir oqibatlar — yaxlitlik.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1bb0fed1-85f4-5bc8-b7ff-02b7a28634f6', 'uz', 'Hodisani geografik qobiq qonuniyati bilan moslashtiring.
1) Pomirda pastdan yuqoriga cho‘l, dasht, o‘tloq, muzliklar almashadi  2) har kuzda daraxtlar bargini to‘kadi  3) ko‘l qurigach, atrofida chang bo‘ronlari ko‘paydi va tuproq sho‘rlandi  4) Golfstrim ta’sirida Norvegiya qirg‘og‘i qishda muzlamaydi
a) yaxlitlik  b) ritmiklik  c) balandlik mintaqalanishi  d) azonallik', '[{"text": "1–c, 2–b, 3–a, 4–d"}, {"text": "1–c, 2–b, 3–d, 4–a"}, {"text": "1–d, 2–b, 3–a, 4–c"}, {"text": "1–c, 2–a, 3–b, 4–d"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1bb0fed1-85f4-5bc8-b7ff-02b7a28634f6', '{"type": "single", "correct_index": 0, "correct_text": "1–c, 2–b, 3–a, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('63f887b1-792e-554a-9b71-a19edb9d194d', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'hard', 'mulohaza', 'Konveksiya va past bosim — ekvatorial yomg‘irlar sababi.
A) Barqaror havo yog‘in bermaydi.
C) Pastga tushayotgan havo isiydi, bulut tarqaladi.
D) Passatlar tropiklardan ekvatorga esadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('63f887b1-792e-554a-9b71-a19edb9d194d', 'uz', 'Ekvatorial kengliklarda yil bo‘yi ko‘p yog‘in yog‘ishini eng to‘liq tushuntiruvchi zanjir qaysi?', '[{"text": "Sovuq oqimlar → havo barqaror → yog‘in"}, {"text": "Kuchli isish → havo ko‘tariladi va past bosim hosil bo‘ladi → ko‘tarilgan nam havo soviydi → bulut va jala"}, {"text": "Yuqori bosim → havo pastga tushadi → bulut hosil bo‘ladi"}, {"text": "Passatlar ekvatordan tropiklarga esadi → yog‘in"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('63f887b1-792e-554a-9b71-a19edb9d194d', '{"type": "single", "correct_index": 1, "correct_text": "Kuchli isish → havo ko‘tariladi va past bosim hosil bo‘ladi → ko‘tarilgan nam havo soviydi → bulut va jala"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6492ddf7-8b54-5fd1-a72b-461790c57d99', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'easy', 'bilish', 'R-05 da: 1 — Tinch, 2 — Atlantika, 3 — Hind, 4 — Shimoliy Muz okeani.
A) Hind okeani 3 raqami bilan belgilangan.
B) Tinch okeani 1 raqami bilan belgilangan.
D) Atlantika 2 raqami bilan belgilangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6492ddf7-8b54-5fd1-a72b-461790c57d99', 'uz', 'R-05 kontur xaritada 4 raqami bilan belgilangan okean qaysi?', '[{"text": "Hind okeani"}, {"text": "Tinch okeani"}, {"text": "Shimoliy Muz okeani"}, {"text": "Atlantika okeani"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6492ddf7-8b54-5fd1-a72b-461790c57d99', '{"type": "single", "correct_index": 2, "correct_text": "Shimoliy Muz okeani"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('343eefb8-fa1d-5447-8f77-4499c4cda433', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', '950 : 38 = 25 kg.
A) Ko‘paytirib, 1000 ga bo‘lingan.
B) Bir xona kam.
C) Bir xona ortiq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('343eefb8-fa1d-5447-8f77-4499c4cda433', 'uz', 'Sho‘rligi 38 ‰ bo‘lgan dengiz suvidan 950 g tuz olish uchun qancha suv bug‘latish kerak?', '[{"text": "36,1 kg"}, {"text": "2,5 kg"}, {"text": "250 kg"}, {"text": "25 kg"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('343eefb8-fa1d-5447-8f77-4499c4cda433', '{"type": "single", "correct_index": 3, "correct_text": "25 kg"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('038d381b-ad34-577d-9c92-7c87c1ff14e0', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Janubiy tropik bosim maksimumi va sovuq Bengela oqimi — quruqlik sababi.
A) Kongo havzasi — nam ekvatorial o‘rmonlar.
B) Ular janubiy tropik kenglikda.
C) Riftlar ko‘llar hosil qiladi, cho‘l emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('038d381b-ad34-577d-9c92-7c87c1ff14e0', 'uz', 'Afrikaning qaysi qismida Kalaxari va Namib cho‘llari joylashgan va ularning hosil bo‘lishida qaysi omil muhim?', '[{"text": "Markazida; Kongo daryosi"}, {"text": "Shimoliy qismida; ekvatorial past bosim"}, {"text": "Sharqiy qismida; rift yoriqlari"}, {"text": "Janubiy qismida; tropik yuqori bosim va (Namib uchun) sovuq Bengela oqimi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('038d381b-ad34-577d-9c92-7c87c1ff14e0', '{"type": "single", "correct_index": 3, "correct_text": "Janubiy qismida; tropik yuqori bosim va (Namib uchun) sovuq Bengela oqimi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4b8f7a1e-6bcc-5549-8608-44ae0e24e2d9', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'R-06: 1 — Shimoliy Amerika, 2 — Janubiy Amerika, 3 — Afrika, 4 — Yevrosiyo, 5 — Avstraliya, 6 — Antarktida.
A) Akonkagua Janubiy Amerikada.
B) 1 — Shimoliy Amerika (Missisipi), 2 — Janubiy Amerika (Akonkagua).
D) 4 — Yevrosiyo (Baykal), 5 — Avstraliya (Eyr).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4b8f7a1e-6bcc-5549-8608-44ae0e24e2d9', 'uz', 'R-06 kontur xaritadagi raqamli materikni uning ob’yekti bilan moslashtiring.
1) 1-raqamli materik  2) 2-raqamli materik  3) 4-raqamli materik  4) 5-raqamli materik
a) Akonkagua cho‘qqisi  b) Baykal ko‘li  c) Missisipi daryosi  d) Eyr ko‘li', '[{"text": "1–c, 2–b, 3–a, 4–d"}, {"text": "1–a, 2–c, 3–b, 4–d"}, {"text": "1–c, 2–a, 3–b, 4–d"}, {"text": "1–c, 2–a, 3–d, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4b8f7a1e-6bcc-5549-8608-44ae0e24e2d9', '{"type": "single", "correct_index": 2, "correct_text": "1–c, 2–a, 3–b, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('85eaef87-5520-5ba0-8e55-20f7a110d60e', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Izotermalarning egilishi — azonal omillar (oqim va kontinentallik) ta’siri.
B) Golfstrim — iliq oqim.
C) Asosiy omil kontinentallik, balandlik emas.
D) Ular bir kenglikda solishtirilmoqda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('85eaef87-5520-5ba0-8e55-20f7a110d60e', 'uz', 'Yevrosiyoda yanvar izotermalari G‘arbiy Yevropada shimolga, Sibirda janubga egilgan. Buning sababi nima?', '[{"text": "G‘arbda iliq oqim va g‘arbiy shamollar ta’siri, sharqda okeandan uzoqlik va qishki yuqori bosim"}, {"text": "G‘arbiy Yevropada sovuq oqim bor"}, {"text": "Sibirda tog‘lar balandroq"}, {"text": "G‘arbiy Yevropa ekvatorga yaqinroq"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('85eaef87-5520-5ba0-8e55-20f7a110d60e', '{"type": "single", "correct_index": 0, "correct_text": "G‘arbda iliq oqim va g‘arbiy shamollar ta’siri, sharqda okeandan uzoqlik va qishki yuqori bosim"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4d5539fd-d66a-5320-8a44-842ecffc33d8', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'hard', 'mulohaza', 'Kenglik o‘rni + ochiq sharqiy tekisliklar + g‘arbdagi And to‘sig‘i = juda ko‘p yog‘in.
A) Bu oqim aksincha quruqlik keltiradi.
C) And g‘arbda — namni sharqdagi Amazonka pasttekisligida qoldiradi.
D) Bu noto‘g‘ri — materik asosan tropik kengliklarda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4d5539fd-d66a-5320-8a44-842ecffc33d8', 'uz', 'Janubiy Amerika eng sernam materik bo‘lishining asosiy sabablari to‘plamini tanlang.', '[{"text": "G‘arbiy qirg‘oqda sovuq Peru oqimi bor"}, {"text": "Materikning katta qismi ekvatorial va subekvatorial kengliklarda; Atlantikadan nam passatlar And tog‘larigacha erkin kirib keladi"}, {"text": "Materik ichida baland tog‘lar sharqdan namni to‘sadi"}, {"text": "Materikning katta qismi qutb doirasidan shimolda"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4d5539fd-d66a-5320-8a44-842ecffc33d8', '{"type": "single", "correct_index": 1, "correct_text": "Materikning katta qismi ekvatorial va subekvatorial kengliklarda; Atlantikadan nam passatlar And tog‘larigacha erkin kirib keladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('67433fc8-7491-5060-ab83-87b96d5baa4f', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'easy', 'bilish', 'Hazrati Sulton (≈ 4643 m) — Hisor tizmasida, Surxondaryo viloyatida.
B) Chotqol Toshkent viloyatining shimoli-sharqida, eng baland nuqta u yerda emas.
C) Eng baland nuqta Hisor tizmasida.
D) Past va o‘rtacha balandlikdagi tog‘lar.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('67433fc8-7491-5060-ab83-87b96d5baa4f', 'uz', 'O‘zbekistonning eng baland nuqtasi qaysi tog‘ tizmasida joylashgan?', '[{"text": "Hisor tizmasi"}, {"text": "Chotqol tizmasi"}, {"text": "Qurama tizmasi"}, {"text": "Nurota tog‘lari"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('67433fc8-7491-5060-ab83-87b96d5baa4f', '{"type": "single", "correct_index": 0, "correct_text": "Hisor tizmasi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('267218fa-c27d-50f6-bfaa-6738a0275b22', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Sovuq qish, issiq yoz va 100 mm atrofida yog‘in — mo‘tadil cho‘l (Nukus).
A) Yoz juda issiq.
C) Savanna tropik mintaqada, yog‘in ancha ko‘p.
D) Yog‘in juda kam.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('267218fa-c27d-50f6-bfaa-6738a0275b22', 'uz', 'R-02 klimatogrammada yanvar −3,7 °C, iyul +29,4 °C, yillik yog‘in ≈ 104 mm. Bu iqlimga mos tabiiy zona qaysi?', '[{"text": "Tayga"}, {"text": "Mo‘tadil mintaqaning cho‘l zonasi"}, {"text": "Savanna"}, {"text": "Subtropik nam o‘rmonlar"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('267218fa-c27d-50f6-bfaa-6738a0275b22', '{"type": "single", "correct_index": 1, "correct_text": "Mo‘tadil mintaqaning cho‘l zonasi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a775db95-c61f-56e9-9d77-045f732048d8', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Pomir → Termiz → Tuyamo‘yin → delta.
A) Termiz yuqori-o‘rta oqimda, Tuyamo‘yin quyiroqda.
B) Tuyamo‘yin deltadan oldin.
D) Daryo Pomirdan boshlanadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a775db95-c61f-56e9-9d77-045f732048d8', 'uz', 'Amudaryo suvining manbadan Orolgacha yo‘lini to‘g‘ri tartiblang.
1) Tuyamo‘yin suv ombori  2) Pomir muzliklari (Panj va Vaxsh)  3) Termiz yaqinidan o‘tish  4) Quyi Amudaryo deltasi', '[{"text": "2, 1, 3, 4"}, {"text": "2, 3, 4, 1"}, {"text": "2, 3, 1, 4"}, {"text": "3, 2, 1, 4"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a775db95-c61f-56e9-9d77-045f732048d8', '{"type": "single", "correct_index": 2, "correct_text": "2, 3, 1, 4"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8936862c-b583-5e8f-a37c-0238ca4c8cb2', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Farg‘ona — tog‘lararo botiq; «Bekobod shamoli» Qo‘qon darvozasi orqali esadi.
A) Qumli cho‘l, sug‘oriladigan bo‘z tuproq emas.
C) Ochiq toshloq plato, tog‘lar bilan o‘ralmagan.
D) Delta tekisligi, tog‘lar bilan o‘ralmagan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8936862c-b583-5e8f-a37c-0238ca4c8cb2', 'uz', 'Tavsif: «Uch tomondan tog‘lar bilan o‘ralgan botiq, sug‘oriladigan bo‘z tuproqlar, qishda sovuq havo turib qoladi, kuchli shamol g‘arbiy darvoza orqali esadi». Bu qaysi hudud?', '[{"text": "Qizilqum"}, {"text": "Farg‘ona vodiysi"}, {"text": "Ustyurt platosi"}, {"text": "Quyi Amudaryo"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8936862c-b583-5e8f-a37c-0238ca4c8cb2', '{"type": "single", "correct_index": 1, "correct_text": "Farg‘ona vodiysi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3da895bd-997a-574a-8a0a-ab0d5ff89143', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'hard', 'mulohaza', 'Suv havzasining iqlimni yumshatuvchi roli yo‘qoldi — kontinentallik kuchaydi.
A) Mahalliy iqlim o‘zgargan.
C) Suv havzasi qisqarishi aksincha, kontinentallikni kuchaytiradi.
D) Bug‘lanish manbai kamaygan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3da895bd-997a-574a-8a0a-ab0d5ff89143', 'uz', 'Orol dengizi sathining keskin pasayishi Quyi Amudaryo iqlimiga qanday ta’sir ko‘rsatgan?', '[{"text": "Ta’sir bo‘lmadi"}, {"text": "Dengizning yumshatuvchi ta’siri kamayib, yoz issiqroq, qish sovuqroq va havo quruqroq bo‘ldi"}, {"text": "Iqlim namroq va yumshoqroq bo‘ldi"}, {"text": "Yog‘in miqdori 3–4 baravar oshdi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3da895bd-997a-574a-8a0a-ab0d5ff89143', '{"type": "single", "correct_index": 1, "correct_text": "Dengizning yumshatuvchi ta’siri kamayib, yoz issiqroq, qish sovuqroq va havo quruqroq bo‘ldi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4c3573eb-21e4-5c72-a6b3-55b73546128a', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'easy', 'bilish', 'R-04 da 7 — O‘zbekistonning eng janubiy viloyati, Surxondaryo.
B) Samarqand 5 raqami bilan belgilangan.
C) Jizzax 8 raqami bilan belgilangan.
D) Qashqadaryo 6 raqami bilan belgilangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4c3573eb-21e4-5c72-a6b3-55b73546128a', 'uz', 'R-04 kontur xaritada 7 raqami bilan belgilangan viloyat qaysi?', '[{"text": "Surxondaryo viloyati"}, {"text": "Samarqand viloyati"}, {"text": "Jizzax viloyati"}, {"text": "Qashqadaryo viloyati"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4c3573eb-21e4-5c72-a6b3-55b73546128a', '{"type": "single", "correct_index": 0, "correct_text": "Surxondaryo viloyati"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d917f321-752e-5fbc-b4fa-110a8361eb30', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Gaz xomashyosi, suv va iste’molchi — kimyo sanoati joylashuv omillari.
A) O‘zbekistonda dengiz porti yo‘q.
C) O‘g‘it ishlab chiqarishda temir ruda xomashyo emas.
D) Joylashuv omili emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d917f321-752e-5fbc-b4fa-110a8361eb30', 'uz', 'Nima uchun azotli o‘g‘it zavodlari Chirchiq, Navoiy va Farg‘onada joylashgan?', '[{"text": "Dengiz portlariga yaqinlik"}, {"text": "Tabiiy gaz (xomashyo) quvurlari, suv manbalari va paxtachilik hududlariga (iste’molchiga) yaqinlik"}, {"text": "Faqat temir ruda konlariga yaqinlik"}, {"text": "Faqat turistik markazlarga yaqinlik"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d917f321-752e-5fbc-b4fa-110a8361eb30', '{"type": "single", "correct_index": 1, "correct_text": "Tabiiy gaz (xomashyo) quvurlari, suv manbalari va paxtachilik hududlariga (iste’molchiga) yaqinlik"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('de84865f-8a05-5449-8f0d-2f175957b337', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Iliq qish (yanvar ≈ +4…+5 °C) va uzun issiq yoz — Surxondaryo.
A) Ustyurt juda quruq.
B) Balandlik oshgan sari sovuqlashadi.
C) Qish sovuq, subtropik ekinlarga mos emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('de84865f-8a05-5449-8f0d-2f175957b337', 'uz', 'Qaysi hudud subtropik mevalar (anor, xurmo) yetishtirish uchun eng qulay va nima sababdan?', '[{"text": "Ustyurt — sernam iqlim"}, {"text": "Toshkent viloyatining tog‘li qismi — sovuq qish"}, {"text": "Qoraqalpog‘iston — sovuq qish va qisqa yoz"}, {"text": "Surxondaryo — O‘zbekistonning eng issiq, qishi yumshoq hududi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('de84865f-8a05-5449-8f0d-2f175957b337', '{"type": "single", "correct_index": 3, "correct_text": "Surxondaryo — O‘zbekistonning eng issiq, qishi yumshoq hududi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c27ae41d-cd99-5c5b-b97d-154d5a000b94', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Olmaliq, Asaka, Muruntov, Sho‘rtan.
A) Olmaliq — Toshkent viloyatida, Asaka — Andijonda.
B) Asaka Farg‘ona rayonida.
C) Muruntov — Navoiy (Zarafshon), Sho‘rtan — Qashqadaryo (Janubiy).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c27ae41d-cd99-5c5b-b97d-154d5a000b94', 'uz', 'Iqtisodiy rayonni uning ixtisoslashuviga xos korxona bilan moslashtiring.
1) Toshkent  2) Farg‘ona  3) Zarafshon  4) Janubiy
a) Asaka avtomobil zavodi  b) Muruntov oltin koni  c) Olmaliq kon-metallurgiya kombinati  d) Sho‘rtan gaz-kimyo majmuasi', '[{"text": "1–a, 2–c, 3–b, 4–d"}, {"text": "1–c, 2–b, 3–a, 4–d"}, {"text": "1–c, 2–a, 3–d, 4–b"}, {"text": "1–c, 2–a, 3–b, 4–d"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c27ae41d-cd99-5c5b-b97d-154d5a000b94', '{"type": "single", "correct_index": 3, "correct_text": "1–c, 2–a, 3–b, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2784d895-c963-5788-ab46-d8aca8676724', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'hard', 'mulohaza', 'Yuqori tabiiy o‘sish — bandlik va ijtimoiy infratuzilmaga yuk.
A) Tabiiy o‘sish eng past.
B) Ko‘rsatkichlar keskin farq qiladi.
C) Yuqori tug‘ilish aholini yoshartiradi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2784d895-c963-5788-ab46-d8aca8676724', 'uz', 'R-11 diagrammada (2022, stat.uz) tabiiy o‘sish eng yuqori — Surxondaryo (+23,4 ‰) va Qashqadaryoda (+23,0 ‰), eng past — Toshkent viloyati (+12,6 ‰). Bu farq kelajakda qaysi muammoni eng ko‘p keltirib chiqarishi mumkin?', '[{"text": "Toshkent viloyatida aholi zichligi keskin oshadi"}, {"text": "Barcha viloyatlarda aholi bir xil o‘sadi"}, {"text": "Janubiy viloyatlarda aholi tez qariydi"}, {"text": "Janubiy viloyatlarda mehnat resurslari tez ko‘payib, yangi ish o‘rinlari va maktablarga ehtiyoj ortadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2784d895-c963-5788-ab46-d8aca8676724', '{"type": "single", "correct_index": 3, "correct_text": "Janubiy viloyatlarda mehnat resurslari tez ko‘payib, yangi ish o‘rinlari va maktablarga ehtiyoj ortadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('dbe8881c-5690-518c-ac5a-d9e747aab3b8', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'easy', 'bilish', 'Yaponiyada imperator ramziy, hokimiyat konstitutsiya va parlament asosida.
B) Prezidentlik respublikasi.
C) Parlament respublikasi.
D) Mutlaq monarxiya.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('dbe8881c-5690-518c-ac5a-d9e747aab3b8', 'uz', 'Qaysi davlat konstitutsion monarxiya hisoblanadi?', '[{"text": "Yaponiya"}, {"text": "Braziliya"}, {"text": "Germaniya"}, {"text": "Saudiya Arabistoni"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('dbe8881c-5690-518c-ac5a-d9e747aab3b8', '{"type": "single", "correct_index": 0, "correct_text": "Yaponiya"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('afe70bad-3416-58b7-94da-dc7cfab85eb7', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', '1800 : 45 = 40 yil.
A) Mlrd va mln to‘g‘ri o‘tkazilmagan.
B) Ko‘paytirilgan.
C) Bir xona ortiq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('afe70bad-3416-58b7-94da-dc7cfab85eb7', 'uz', 'Mamlakatda temir ruda zaxirasi 1,8 mlrd t, yillik qazib olish 45 mln t. Resurs ta’minlanganligi qancha?', '[{"text": "4 yil"}, {"text": "81 yil"}, {"text": "400 yil"}, {"text": "40 yil"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('afe70bad-3416-58b7-94da-dc7cfab85eb7', '{"type": "single", "correct_index": 3, "correct_text": "40 yil"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b04121be-c047-5d89-b182-da32dc34101a', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Yaponiya, Braziliya, Avstraliya, Germaniya xususiyatlari.
B) Avstraliya xomashyo eksportchisi.
C) Braziliya — kofe va soya, Germaniya — sanoat.
D) Yaponiya resursga kambag‘al, Avstraliya — xomashyo eksportchi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b04121be-c047-5d89-b182-da32dc34101a', 'uz', 'Davlatni tavsifi bilan moslashtiring.
1) Yaponiya  2) Braziliya  3) Avstraliya  4) Germaniya
a) temir ruda va ko‘mir eksporti, aholi qirg‘oq bo‘ylab  b) xomashyoni import qilib, yuqori texnologiyali mahsulot eksport qiladi  c) Yevropaning yetakchi sanoat davlati, federativ  d) kofe, soya eksporti, Amazonka o‘rmonlari', '[{"text": "1–b, 2–d, 3–a, 4–c"}, {"text": "1–b, 2–d, 3–c, 4–a"}, {"text": "1–b, 2–c, 3–a, 4–d"}, {"text": "1–a, 2–d, 3–b, 4–c"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b04121be-c047-5d89-b182-da32dc34101a', '{"type": "single", "correct_index": 0, "correct_text": "1–b, 2–d, 3–a, 4–c"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a03949fc-fedd-57cb-b23f-3e4a139b236f', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Tabiiy: (12 − 14) × 40 000 000 : 1000 = −80 000; umumiy: −80 000 + 100 000 = +20 000.
A) Faqat tabiiy o‘sish (−80 ming) hisoblangan, mexanik o‘sish qo‘shilmagan.
B) Tabiiy o‘sish hisobga olinmagan.
C) Tabiiy o‘sish ishorasi xato olingan (+80 ming).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a03949fc-fedd-57cb-b23f-3e4a139b236f', 'uz', 'Mamlakat aholisi 40 mln, tug‘ilish 12 ‰, o‘lim 14 ‰, mexanik o‘sish +100 ming. Bir yilda aholi qanday o‘zgaradi?', '[{"text": "80 ming kishiga kamayadi"}, {"text": "100 ming kishiga ko‘payadi"}, {"text": "180 ming kishiga ko‘payadi"}, {"text": "20 ming kishiga ko‘payadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a03949fc-fedd-57cb-b23f-3e4a139b236f', '{"type": "single", "correct_index": 3, "correct_text": "20 ming kishiga ko‘payadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7ac3e287-5ede-5761-8bad-83d5fd5bd71c', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Tez buziladigan va tashish qimmat mahsulotlar iste’molchiga yaqin ishlab chiqariladi.
A) Kon joylashuviga bog‘liq.
B) Xomashyoga yaqin joylashadi.
C) Arzon elektr energiyasiga yaqin joylashadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7ac3e287-5ede-5761-8bad-83d5fd5bd71c', 'uz', 'Qaysi tarmoq joylashuvida iste’molchiga yaqinlik eng muhim omil?', '[{"text": "Neft qazib olish"}, {"text": "Mis rudasini boyitish"}, {"text": "Alyuminiy eritish"}, {"text": "Non va sut mahsulotlari ishlab chiqarish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7ac3e287-5ede-5761-8bad-83d5fd5bd71c', '{"type": "single", "correct_index": 3, "correct_text": "Non va sut mahsulotlari ishlab chiqarish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('fe6f29d0-a466-5499-bd70-0aa02dad53e8', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'hard', 'mulohaza', '«Soxta urbanizatsiya» — infratuzilmadan ilgarilab ketgan shahar o‘sishi.
A) Aholi qishloqdan shaharga ko‘chmoqda.
B) Shahar aholisi ulushi oshmoqda.
D) Tez o‘sish ekologik bosimni oshiradi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('fe6f29d0-a466-5499-bd70-0aa02dad53e8', 'uz', 'Afrikaning ayrim mamlakatlarida shahar aholisi yiliga 4–5 % ga o‘smoqda, ammo sanoat va ish o‘rinlari sekin ko‘paymoqda. Qaysi oqibat eng ehtimolli?', '[{"text": "Qishloq aholisi tez ko‘payadi"}, {"text": "Urbanizatsiya darajasi pasayadi"}, {"text": "Norasmiy aholi punktlari (xarobazorlar) va ishsizlik o‘sadi"}, {"text": "Shaharlarda ekologik muammolar yo‘qoladi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('fe6f29d0-a466-5499-bd70-0aa02dad53e8', '{"type": "single", "correct_index": 2, "correct_text": "Norasmiy aholi punktlari (xarobazorlar) va ishsizlik o‘sadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('fe10582e-be51-50d0-acc3-1d6668879f83', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Masofaviy zondlash + GAT + yer usti o‘lchovlari — kompleks amaliy tadqiqot.
B) Hozirgi harorat taqsimotini bermaydi.
C) Harorat o‘lchanmaydi.
D) Mavzuga aloqasi yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('fe10582e-be51-50d0-acc3-1d6668879f83', 'uz', 'Toshkent shahrida yashil maydonlarning issiqlik oroli effektiga ta’sirini o‘rganish uchun eng mos usul birikmasi qaysi?', '[{"text": "Sun’iy yo‘ldosh issiqlik suratlari, GAT va turli nuqtalarda harorat o‘lchovlari"}, {"text": "Faqat tarixiy hujjatlar tahlili"}, {"text": "Faqat aholi so‘rovnomasi"}, {"text": "Faqat geologik burg‘ulash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('fe10582e-be51-50d0-acc3-1d6668879f83', '{"type": "single", "correct_index": 0, "correct_text": "Sun’iy yo‘ldosh issiqlik suratlari, GAT va turli nuqtalarda harorat o‘lchovlari"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('94f041f2-c8bf-5652-873a-3bc8c3b5f043', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Maqsad → resurslar → tahlil → tavsiya.
A) Avval maqsad va hudud belgilanadi.
B) Tavsiya tahlil natijasi.
D) Tahlil resurslar xaritalangandan keyin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('94f041f2-c8bf-5652-873a-3bc8c3b5f043', 'uz', 'Viloyatda turizm rivojlanish rejasini tuzish bosqichlarini tartiblang.
1) turistik resurslarni xaritalash  2) maqsad va hudud chegarasini belgilash  3) tavsiyalar va marshrutlar loyihasi  4) tashrif buyuruvchilar oqimi va infratuzilmani tahlil qilish', '[{"text": "1, 2, 4, 3"}, {"text": "2, 1, 3, 4"}, {"text": "2, 1, 4, 3"}, {"text": "2, 4, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('94f041f2-c8bf-5652-873a-3bc8c3b5f043', '{"type": "single", "correct_index": 2, "correct_text": "2, 1, 4, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('738a59d5-db43-5c65-a51e-346aeb57038e', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '27 : 6 × 1000 = 4500 m (nisbiy) → 500 + 4500 = 5000 m.
A) Har 1000 m da 10 °C deb olingan.
C) Bu etakdan nisbiy balandlik; mutlaq balandlik uchun 500 m qo‘shiladi.
D) 500 m ikki marta qo‘shilgan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('738a59d5-db43-5c65-a51e-346aeb57038e', 'uz', 'Tog‘ etagida (500 m) harorat +27 °C. Qaysi balandlikda harorat 0 °C bo‘ladi (troposfera qoidasi bo‘yicha)?', '[{"text": "2700 m"}, {"text": "5000 m"}, {"text": "4500 m"}, {"text": "5500 m"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('738a59d5-db43-5c65-a51e-346aeb57038e', '{"type": "single", "correct_index": 1, "correct_text": "5000 m"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8bae8ca1-e6a1-5953-8596-b3afd01097d7', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Grinvich: 9 − 5 = 04:00; 75° g‘.u. (UTC−5): 04:00 − 5 = 23:00 oldingi kun.
A) G‘arbda vaqt orqada.
B) Toshkent mintaqasi UTC+5, farq 5 soat, 4 emas.
D) 75° g‘.u. — UTC−5; Grinvichdan 5 soat orqada.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8bae8ca1-e6a1-5953-8596-b3afd01097d7', 'uz', 'Toshkentda (UTC+5) 9:00. Shu paytda Grinvich meridianida mintaqaviy vaqt va 75° g‘.u. meridianida mintaqaviy vaqt qancha?', '[{"text": "14:00 va 19:00"}, {"text": "05:00 va 00:00"}, {"text": "04:00 va 23:00 (oldingi kun)"}, {"text": "04:00 va 09:00"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8bae8ca1-e6a1-5953-8596-b3afd01097d7', '{"type": "single", "correct_index": 2, "correct_text": "04:00 va 23:00 (oldingi kun)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e5db7450-33c0-5561-a2c3-bce73ea0491b', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '1,26 : 2,8 × 100 = 45 %; 2 800 000 : 14 000 = 200 kishi/km².
B) Maydon ming km² ekanligi hisobga olinmagan.
C) Nisbat noto‘g‘ri hisoblangan.
D) 55 % — qishloq aholisi ulushi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e5db7450-33c0-5561-a2c3-bce73ea0491b', 'uz', 'Viloyat aholisi 2,8 mln, shahar aholisi 1,26 mln, maydoni 14 ming km². Urbanizatsiya darajasi va aholi zichligini aniqlang.', '[{"text": "45 %, 200 kishi/km²"}, {"text": "45 %, 20 kishi/km²"}, {"text": "2,2 %, 200 kishi/km²"}, {"text": "55 %, 200 kishi/km²"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e5db7450-33c0-5561-a2c3-bce73ea0491b', '{"type": "single", "correct_index": 0, "correct_text": "45 %, 200 kishi/km²"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('706274da-0cdc-5c03-b3b2-7126399fb351', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Toshkentda fevral yog‘ini ≈ 72,1 mm — yil maksimumi.
B) Fevraldan kam.
C) Iyul — eng quruq oylardan.
D) Mart ikkinchi o‘rinda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('706274da-0cdc-5c03-b3b2-7126399fb351', 'uz', 'R-01 klimatogrammada (Toshkent, 1991–2020) eng ko‘p yog‘in qaysi oyga to‘g‘ri keladi va qancha?', '[{"text": "Fevral, ≈ 72 mm"}, {"text": "Dekabr, ≈ 58 mm"}, {"text": "Iyul, ≈ 3 mm"}, {"text": "Mart, ≈ 66 mm"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('706274da-0cdc-5c03-b3b2-7126399fb351', '{"type": "single", "correct_index": 0, "correct_text": "Fevral, ≈ 72 mm"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('98c507e3-5648-5703-978a-acaf641c911c', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Toshkent viloyatida tabiiy o‘sish eng past ko‘rsatkichlardan.
A) O‘rtachadan yuqori.
C) O‘rtachadan yuqori.
D) O‘rtachadan yuqori.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('98c507e3-5648-5703-978a-acaf641c911c', 'uz', 'R-11 diagrammada (2022, stat.uz) qaysi hududda tabiiy o‘sish respublika o‘rtachasidan (+18,1 ‰) past?', '[{"text": "Surxondaryo viloyati (+23,4 ‰)"}, {"text": "Toshkent viloyati (+12,6 ‰)"}, {"text": "Namangan viloyati (+19,7 ‰)"}, {"text": "Jizzax viloyati (+20,3 ‰)"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('98c507e3-5648-5703-978a-acaf641c911c', '{"type": "single", "correct_index": 1, "correct_text": "Toshkent viloyati (+12,6 ‰)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('20a057f0-3e35-568e-a7c2-a934fdb5ae5f', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'hard', 'mulohaza', '20,5 : 6,3 ≈ 3,3; 37,5 : 20,5 ≈ 1,8 — nisbiy o‘sish sekinlashgan.
A) Grafikda o‘sish davom etgan.
B) Sur’atlar farq qiladi.
C) ≈ 6 baravar ko‘p.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('20a057f0-3e35-568e-a7c2-a934fdb5ae5f', 'uz', 'R-12 grafikda O‘zbekiston aholisi 1950-yilda ≈ 6,3 mln, 1990-yilda ≈ 20,5 mln, 2024-yilda ≈ 37,5 mln. Qaysi xulosa grafikdan asosli kelib chiqadi?', '[{"text": "1990-yildan keyin aholi kamaygan"}, {"text": "Aholi butun davrda bir xil sur’atda o‘sgan"}, {"text": "2024-yilda aholi 1950-yildagidan 2 baravar ko‘p"}, {"text": "Aholi 1950–1990-yillarda 3 baravardan ko‘p, 1990–2024-yillarda ≈ 1,8 baravar o‘sgan — o‘sish sur’ati sekinlashgan"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('20a057f0-3e35-568e-a7c2-a934fdb5ae5f', '{"type": "single", "correct_index": 3, "correct_text": "Aholi 1950–1990-yillarda 3 baravardan ko‘p, 1990–2024-yillarda ≈ 1,8 baravar o‘sgan — o‘sish sur’ati sekinlashgan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d2389e9b-4030-506e-ab11-638e9172866c', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'easy', 'bilish', 'Mezonli baholash va aniq izoh — qayta aloqa.
A) Bu tarbiyaviy faoliyat.
C) Bu rejalashtirish.
D) Bu kasbiy o‘sish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d2389e9b-4030-506e-ab11-638e9172866c', 'uz', 'Kasb standartiga ko‘ra «o‘zlashtirishni baholash va qayta aloqa» yo‘nalishiga qaysi harakat kiradi?', '[{"text": "Maktab tadbirida nutq so‘zlash"}, {"text": "Yozma ishga mezonlar asosida izoh yozib, keyingi qadamni ko‘rsatish"}, {"text": "Yillik o‘quv rejasini tuzish"}, {"text": "Malaka oshirish kursida o‘qish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d2389e9b-4030-506e-ab11-638e9172866c', '{"type": "single", "correct_index": 1, "correct_text": "Yozma ishga mezonlar asosida izoh yozib, keyingi qadamni ko‘rsatish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('f63f2725-fbd7-5ab5-86d9-0ccf4c013dec', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Inklyuziv va qo‘llab-quvvatlovchi muhit yaratish — kasbiy talab.
A) Muammoni hal qilmaydi.
B) Ehtiyoj hisobga olinmaydi.
D) Motivatsiyani yo‘qotadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('f63f2725-fbd7-5ab5-86d9-0ccf4c013dec', 'uz', 'Yangi o‘quvchi sinfga keldi, u o‘zbek tilini yaxshi bilmaydi. Kasb standartiga mos birinchi qadam qaysi?', '[{"text": "Uni boshqa sinfga o‘tkazishni talab qilish"}, {"text": "Unga e’tibor bermasdan darsni odatdagidek o‘tish"}, {"text": "Uning bilim darajasi va tilini aniqlab, qo‘llab-quvvatlovchi materiallar va juftlikda ishlashni tashkil etish"}, {"text": "Unga faqat yomon baho qo‘yish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('f63f2725-fbd7-5ab5-86d9-0ccf4c013dec', '{"type": "single", "correct_index": 2, "correct_text": "Uning bilim darajasi va tilini aniqlab, qo‘llab-quvvatlovchi materiallar va juftlikda ishlashni tashkil etish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5a120fa9-1aec-5876-88c0-d490bfcb2349', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Refleksiya, xavfsizlik, hamkorlik, diagnostika.
B) O‘z darsini tahlil qilish — kasbiy o‘sish.
C) Xavfsizlik qoidasi — xavfsiz muhit.
D) Ota-onalar bilan ochiq dars — hamkorlik.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5a120fa9-1aec-5876-88c0-d490bfcb2349', 'uz', 'Vaziyatni kasb standartining tegishli yo‘nalishi bilan moslashtiring.
1) o‘qituvchi o‘z darsini videoga olib tahlil qildi  2) laboratoriyada xavfsizlik qoidalarini tushuntirdi  3) ota-onalar uchun ochiq dars tashkil qildi  4) bo‘lim boshida o‘quvchilarning bilimini test bilan aniqladi
a) xavfsiz ta’lim muhiti  b) hamkorlik  c) kasbiy o‘sish  d) baholash (diagnostik)', '[{"text": "1–c, 2–a, 3–b, 4–d"}, {"text": "1–b, 2–a, 3–c, 4–d"}, {"text": "1–c, 2–d, 3–b, 4–a"}, {"text": "1–c, 2–a, 3–d, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5a120fa9-1aec-5876-88c0-d490bfcb2349', '{"type": "single", "correct_index": 0, "correct_text": "1–c, 2–a, 3–b, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1b560f24-fcfc-533a-aed6-8fb7414c48f8', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Portfolio — o‘sish dinamikasini ko‘rsatuvchi dalillar to‘plami.
A) Bog‘liq emas.
B) Portfolio individual o‘sishga qaratilgan.
D) Portfolio jarayondagi o‘sishni ko‘rsatadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1b560f24-fcfc-533a-aed6-8fb7414c48f8', 'uz', 'O‘qituvchi har bir o‘quvchining portfoliosini yuritib, chorak davomidagi o‘sishini ota-onalar bilan muhokama qiladi. Bu qaysi tamoyilni aks ettiradi?', '[{"text": "Rejalashtirishdan voz kechish"}, {"text": "O‘quvchilarni bir-biri bilan taqqoslash"}, {"text": "Natijalarni dalillarga asoslangan holda kuzatish va ota-onalar bilan hamkorlik"}, {"text": "Faqat summativ baholash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1b560f24-fcfc-533a-aed6-8fb7414c48f8', '{"type": "single", "correct_index": 2, "correct_text": "Natijalarni dalillarga asoslangan holda kuzatish va ota-onalar bilan hamkorlik"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8f77da33-db3d-5355-9c07-64bb3213f351', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Tajriba almashish va amaliy sinov — kasbiy rivojlanish.
A) Sinab ko‘rmasdan baholash asossiz.
B) Kasbiy o‘sishga to‘sqinlik qiladi.
D) Amaliyotga tatbiq etilmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8f77da33-db3d-5355-9c07-64bb3213f351', 'uz', 'Hamkasbi metodik birlashmada yangi interfaol metodni namoyish qildi. Kasbiy o‘sish nuqtai nazaridan eng to‘g‘ri munosabat?', '[{"text": "Metodni tanqid qilib, rad etish"}, {"text": "«Mening usulim yaxshi» deb e’tiborsiz qoldirish"}, {"text": "Metodni o‘z darsida sinab ko‘rib, natijasini hamkasblar bilan muhokama qilish"}, {"text": "Faqat hisobot uchun yozib qo‘yish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8f77da33-db3d-5355-9c07-64bb3213f351', '{"type": "single", "correct_index": 2, "correct_text": "Metodni o‘z darsida sinab ko‘rib, natijasini hamkasblar bilan muhokama qilish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('f3d7a77d-bbbe-5a5e-9fb8-1195c91e5321', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Ilmiylik — ma’lumotning to‘g‘riligi va dolzarbligi.
A) Bu nazariya va amaliyot birligi.
B) Bu tizimlilik.
D) Bu ko‘rgazmalilik.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('f3d7a77d-bbbe-5a5e-9fb8-1195c91e5321', 'uz', '«Ilmiylik» tamoyili qanday talabni qo‘yadi?', '[{"text": "Bilimni hayotda qo‘llash"}, {"text": "Mavzularni mantiqiy ketma-ketlikda berish"}, {"text": "O‘quvchilarga faqat ishonchli, zamonaviy fanga mos ma’lumot berish"}, {"text": "Darsni faqat ko‘rgazma bilan o‘tish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('f3d7a77d-bbbe-5a5e-9fb8-1195c91e5321', '{"type": "single", "correct_index": 2, "correct_text": "O‘quvchilarga faqat ishonchli, zamonaviy fanga mos ma’lumot berish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('450b5815-1a74-5ec3-abd3-ca6fe6147d39', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Tushuntirish mahorati — didaktik qobiliyat.
A) Irodaviy ta’sir.
C) O‘quvchi holatini sezish.
D) Jamoani uyushtirish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('450b5815-1a74-5ec3-abd3-ca6fe6147d39', 'uz', 'Murakkab materialni o‘quvchilarga tushunarli tarzda yetkazish qobiliyati qanday ataladi?', '[{"text": "Avtoritar qobiliyat"}, {"text": "Didaktik qobiliyat"}, {"text": "Perseptiv qobiliyat"}, {"text": "Tashkilotchilik qobiliyati"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('450b5815-1a74-5ec3-abd3-ca6fe6147d39', '{"type": "single", "correct_index": 1, "correct_text": "Didaktik qobiliyat"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('cf3883fd-97c2-54ab-93bd-d495e6afb060', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Darajaga mos tabaqalashtirilgan topshiriqlar — differensial ta’lim.
A) Ziddiyatli savol yo‘q.
C) Savollar orqali kashfiyot yo‘q.
D) Mahsulot yaratilmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('cf3883fd-97c2-54ab-93bd-d495e6afb060', 'uz', 'Sinfda o‘quvchilar darajasi turlicha. O‘qituvchi bitta mavzu bo‘yicha uch xil murakkablikdagi topshiriq kartochkalarini tayyorladi va har kimga mosini berdi. Qaysi texnologiya?', '[{"text": "Muammoli ta’lim"}, {"text": "Differensial ta’lim"}, {"text": "Evristik ta’lim"}, {"text": "Loyiha ta’limi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('cf3883fd-97c2-54ab-93bd-d495e6afb060', '{"type": "single", "correct_index": 1, "correct_text": "Differensial ta’lim"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6245255a-8e16-5110-8db1-62ae12d3e203', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Maqsad → yangi mavzu → mustahkamlash → refleksiya.
B) Maqsad darsning boshida aniqlanadi.
C) Mustahkamlash yangi mavzudan keyin.
D) Refleksiya darsning oxirida.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6245255a-8e16-5110-8db1-62ae12d3e203', 'uz', '«Yangi bilim beruvchi» darsda o‘qituvchi harakatlarini mantiqiy tartibda joylang.
1) yangi mavzuni muammoli savol bilan boshlash  2) dars maqsadini o‘quvchilar bilan aniqlash  3) birlamchi mustahkamlash mashqi  4) refleksiya — «bugun nimani o‘rgandim?»', '[{"text": "2, 1, 3, 4"}, {"text": "1, 2, 3, 4"}, {"text": "2, 3, 1, 4"}, {"text": "2, 1, 4, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6245255a-8e16-5110-8db1-62ae12d3e203', '{"type": "single", "correct_index": 0, "correct_text": "2, 1, 3, 4"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('dad462f5-68a5-594e-be94-f40d15bc3da0', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Milliy meros va go‘zallikni qadrlash — vatanparvarlik va estetik tarbiya.
A) Asosiy maqsad emas.
C) Qonunlar asosiy mavzu emas.
D) Bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('dad462f5-68a5-594e-be94-f40d15bc3da0', 'uz', 'Geografiya darsida o‘quvchilar Registon me’moriy ansamblining joylashuvi va ahamiyatini o‘rganib, uni asrash bo‘yicha taklif tayyorlashdi. Bu ko‘proq qaysi tarbiya turlariga xizmat qiladi?', '[{"text": "Mehnat tarbiyasi"}, {"text": "Vatanparvarlik va estetik tarbiya"}, {"text": "Huquqiy tarbiya"}, {"text": "Jismoniy tarbiya"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('dad462f5-68a5-594e-be94-f40d15bc3da0', '{"type": "single", "correct_index": 1, "correct_text": "Vatanparvarlik va estetik tarbiya"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('dfe169cf-d9a5-5272-bcb2-625dea3b5a15', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Avval sabab (sog‘liq, oila, tushunmaslik) aniqlanadi.
B) Muammo chuqurlashadi.
C) Sabab aniqlanmasdan chora ko‘rish samarasiz.
D) Qadr-qimmat kamsitiladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('dfe169cf-d9a5-5272-bcb2-625dea3b5a15', 'uz', 'O‘quvchi uy vazifasini uch marta bajarmadi. Sinf rahbari sifatida eng maqbul birinchi qadam qaysi?', '[{"text": "O‘quvchi bilan alohida suhbatlashib sababini aniqlash"}, {"text": "E’tibor bermaslik"}, {"text": "Darhol ota-onani maktabga chaqirib, tanbeh berish"}, {"text": "Sinf oldida jazolash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('dfe169cf-d9a5-5272-bcb2-625dea3b5a15', '{"type": "single", "correct_index": 0, "correct_text": "O‘quvchi bilan alohida suhbatlashib sababini aniqlash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2bfc2926-b313-5ed8-a55a-66f03293a79f', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'hard', 'mulohaza', 'Metod samaradorligi vaqt va bosqichlarni aniq rejalashtirishga bog‘liq.
A) Bitta tajriba umumiy xulosa uchun asos emas.
C) Muammo vaqtni boshqarishda.
D) O‘qituvchi rejalashtirishdagi kamchilik o‘quvchilarga yuklanmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2bfc2926-b313-5ed8-a55a-66f03293a79f', 'uz', 'O‘qituvchi «Arra» metodini qo‘lladi, lekin guruhlar ekspert materialini o‘rganishga vaqt yetmadi va o‘zaro o‘qitish yuzaki o‘tdi. Qaysi xulosa eng asosli?', '[{"text": "Interfaol metodlar umuman samarasiz"}, {"text": "Metod to‘g‘ri tanlangan, ammo vaqt rejalashtirilmagan — bosqichlar vaqtini aniq belgilash kerak"}, {"text": "Faqat ma’ruzaga qaytish kerak"}, {"text": "O‘quvchilar layoqatsiz"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2bfc2926-b313-5ed8-a55a-66f03293a79f', '{"type": "single", "correct_index": 1, "correct_text": "Metod to‘g‘ri tanlangan, ammo vaqt rejalashtirilmagan — bosqichlar vaqtini aniq belgilash kerak"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9ffde5b8-9674-5117-892c-9f9a8c7dcc5f', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Xaritalarni qiyoslash — kartografik va qiyosiy metodlar birligi.
A) Sabab–oqibat tushunilmaydi.
B) O‘quvchi passiv.
D) Asosiy mavzu darsda tahlil qilinishi kerak.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9ffde5b8-9674-5117-892c-9f9a8c7dcc5f', 'uz', '«Tabiat zonalari» mavzusini o‘tishda qaysi metodik qaror eng samarali?', '[{"text": "Zonalar nomini ro‘yxat bo‘yicha yodlatish"}, {"text": "Faqat darslik matnini ovoz chiqarib o‘qish"}, {"text": "Tabiat zonalari xaritasini iqlim va tuproq xaritalari bilan solishtirib, zonalar almashinuvi sababini topish"}, {"text": "Mavzuni uyga mustaqil o‘qishga berish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9ffde5b8-9674-5117-892c-9f9a8c7dcc5f', '{"type": "single", "correct_index": 2, "correct_text": "Tabiat zonalari xaritasini iqlim va tuproq xaritalari bilan solishtirib, zonalar almashinuvi sababini topish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('47a7f826-baf9-5159-8725-eecbf1c94d17', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Namuna → birgalikda → mustaqil → o‘zaro tekshirish.
A) Avval qoida va namuna ko‘rsatiladi.
B) Tekshirish bajarilgan ishdan keyin.
C) Birgalikda bajarish mustaqil ishdan oldin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('47a7f826-baf9-5159-8725-eecbf1c94d17', 'uz', 'Kontur xarita bilan ishlashni o‘rgatish bosqichlarini tartiblang.
1) o‘quvchilar mustaqil ravishda ob’yektlarni belgilaydi  2) o‘qituvchi devoriy xaritada ob’yektni ko‘rsatib, belgilash qoidasini tushuntiradi  3) o‘quvchilar juftlikda bir-birining xaritasini tekshiradi  4) birgalikda bitta ob’yekt namunaviy belgilanadi', '[{"text": "4, 2, 1, 3"}, {"text": "2, 4, 3, 1"}, {"text": "2, 1, 4, 3"}, {"text": "2, 4, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('47a7f826-baf9-5159-8725-eecbf1c94d17', '{"type": "single", "correct_index": 3, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('25fe99aa-7f21-5d90-81da-7e7941341fbe', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Rollarga bo‘linib munozara — o‘yinli va muammoli o‘qitish elementi.
B) Tajriba o‘tkazilmayapti.
C) O‘qituvchi bayon qilmayapti.
D) Kartografik ish emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('25fe99aa-7f21-5d90-81da-7e7941341fbe', 'uz', 'O‘qituvchi Orol muammosini o‘rgatishda o‘quvchilarni ekologlar, dehqonlar va hokimlik vakillari guruhlariga bo‘lib, muhokama o‘tkazdi. Bu qanday metod?', '[{"text": "Rolli o‘yin (munozara) — muammoni turli manfaatlar nuqtai nazaridan tahlil qilish"}, {"text": "Laboratoriya ishi"}, {"text": "Ma’ruza"}, {"text": "Kontur xarita bilan ishlash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('25fe99aa-7f21-5d90-81da-7e7941341fbe', '{"type": "single", "correct_index": 0, "correct_text": "Rolli o‘yin (munozara) — muammoni turli manfaatlar nuqtai nazaridan tahlil qilish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('0de90ea2-013e-56f0-bd7e-4be4da58ad60', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'easy', 'bilish', '«Boburnoma» — Boburning tarixiy-geografik asari.
A) Beruniy «Hindiston», «Qonuni Mas’udiy» asarlarini yozgan.
B) «Devonu lug‘otit turk» muallifi.
C) «Kitob surat al-arz» muallifi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('0de90ea2-013e-56f0-bd7e-4be4da58ad60', 'uz', '«Boburnoma» asarida Farg‘ona vodiysining tabiati, shaharlari va xo‘jaligi batafsil tasvirlangan. Uning muallifi kim?', '[{"text": "Abu Rayhon Beruniy"}, {"text": "Mahmud Koshg‘ariy"}, {"text": "Muhammad Muso al-Xorazmiy"}, {"text": "Zahiriddin Muhammad Bobur"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('0de90ea2-013e-56f0-bd7e-4be4da58ad60', '{"type": "single", "correct_index": 3, "correct_text": "Zahiriddin Muhammad Bobur"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6d21158a-3eec-5eca-8229-2bdc5b803cf0', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Yer o‘qi og‘gan bo‘lsa ham, yorug‘lik chegarasi ekvatorni har doim teng bo‘ladi.
A) Masofa kun uzunligini belgilamaydi.
B) Quyosh zenitda faqat kun-tun tengligida bo‘ladi.
D) Burchak tezligi hamma joyda bir xil.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6d21158a-3eec-5eca-8229-2bdc5b803cf0', 'uz', 'Nima uchun ekvatorda kun va tun uzunligi yil bo‘yi deyarli 12 soatdan iborat?', '[{"text": "Ekvator Quyoshga eng yaqin joy"}, {"text": "Ekvatorda Quyosh yil bo‘yi zenitda turadi"}, {"text": "Yorug‘lik chegarasi har doim ekvatorni teng ikkiga bo‘ladi"}, {"text": "Ekvatorda Yer sekinroq aylanadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6d21158a-3eec-5eca-8229-2bdc5b803cf0', '{"type": "single", "correct_index": 2, "correct_text": "Yorug‘lik chegarasi har doim ekvatorni teng ikkiga bo‘ladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6419a539-b9f8-5d65-abd7-13776332990a', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', '1080 − 455 = 625 m.
B) Bu mutlaq balandlik.
C) Qo‘shilgan.
D) Bu shahar balandligi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6419a539-b9f8-5d65-abd7-13776332990a', 'uz', 'Toshkent yaqinidagi tepalik cho‘qqisi 1080 m, Toshkent shahri ≈ 455 m balandlikda. Cho‘qqining shaharga nisbatan balandligi qancha?', '[{"text": "625 m"}, {"text": "1080 m"}, {"text": "1535 m"}, {"text": "455 m"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6419a539-b9f8-5d65-abd7-13776332990a', '{"type": "single", "correct_index": 0, "correct_text": "625 m"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ab38efdc-1873-5b41-ba92-c7ea7e594b64', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Passat — doimiy, musson — fasliy, g‘arbiy — mo‘tadil kengliklar, briz — sutkalik.
A) Doimiy shamol — passat, fasliy — musson.
B) Briz — sutkalik, g‘arbiy shamollar — mo‘tadil kengliklar.
D) Passatlar tropik kengliklarda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ab38efdc-1873-5b41-ba92-c7ea7e594b64', 'uz', 'Shamolni uning esish joyi va xususiyati bilan moslashtiring.
1) passat  2) musson  3) g‘arbiy shamollar  4) briz
a) dengiz qirg‘og‘ida kunduzi dengizdan, kechasi quruqlikdan esadi  b) tropiklardan ekvatorga doimiy esadi  c) fasl bo‘yicha yo‘nalishini o‘zgartiradi  d) mo‘tadil kengliklarda ustun', '[{"text": "1–c, 2–b, 3–d, 4–a"}, {"text": "1–b, 2–c, 3–a, 4–d"}, {"text": "1–b, 2–c, 3–d, 4–a"}, {"text": "1–d, 2–c, 3–b, 4–a"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ab38efdc-1873-5b41-ba92-c7ea7e594b64', '{"type": "single", "correct_index": 2, "correct_text": "1–b, 2–c, 3–d, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1bef62b9-36c2-5cbe-8d42-69bbd9dd681d', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'hard', 'mulohaza', 'Fasllar o‘q og‘ishi tufayli yuzaga keladi; og‘ish bo‘lmasa, yil bo‘yi kun-tun tengligi bo‘lardi.
A) Aylanish saqlanadi — kuch ham saqlanadi.
B) Bu o‘q atrofida aylanish natijasi, saqlanadi.
D) Oy tortishi bilan bog‘liq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1bef62b9-36c2-5cbe-8d42-69bbd9dd681d', 'uz', 'Agar Yer o‘qi orbita tekisligiga perpendikulyar bo‘lganida (og‘maganida) qaysi hodisa yo‘qolar edi?', '[{"text": "Koriolis kuchi"}, {"text": "Kun va tunning almashinishi"}, {"text": "Fasllarning almashinishi"}, {"text": "Qalqish-qaytish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1bef62b9-36c2-5cbe-8d42-69bbd9dd681d', '{"type": "single", "correct_index": 2, "correct_text": "Fasllarning almashinishi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e9f1bd3f-da1c-56fe-8121-aa368eb23685', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'easy', 'bilish', 'Shelf — materikning suv ostidagi sayoz davomi.
B) 6–11 km chuqurlik.
C) 3–6 km chuqurlik.
D) Shelfdan keyin keskin chuqurlashuvchi qism.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e9f1bd3f-da1c-56fe-8121-aa368eb23685', 'uz', 'Okean tubining qaysi qismi 200 m gacha chuqurlikda bo‘lib, materikning suv ostidagi davomi hisoblanadi?', '[{"text": "Materik sayozligi (shelf)"}, {"text": "Chuqur botiq"}, {"text": "Okean tubi (loji)"}, {"text": "Materik yonbag‘ri"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e9f1bd3f-da1c-56fe-8121-aa368eb23685', '{"type": "single", "correct_index": 0, "correct_text": "Materik sayozligi (shelf)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c1190e4b-6538-546b-93de-624d6ace060c', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Sovuq oqim havoni sovitadi — tuman va kam yog‘in.
A) Kuro-Sio Yaponiya yaqinida.
B) Kaliforniya musson hududi emas.
C) Golfstrim Atlantika okeanida.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c1190e4b-6538-546b-93de-624d6ace060c', 'uz', 'Kaliforniya qirg‘og‘ida yoz salqin, tez-tez tuman bo‘ladi, yog‘in kam. Bunga asosiy sabab qaysi?', '[{"text": "Iliq Kuro-Sio"}, {"text": "Musson shamollari"}, {"text": "Iliq Golfstrim"}, {"text": "Sovuq Kaliforniya oqimi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c1190e4b-6538-546b-93de-624d6ace060c', '{"type": "single", "correct_index": 3, "correct_text": "Sovuq Kaliforniya oqimi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8ae47556-5dba-5c6d-8936-c4c190d76c73', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', '≈ 5,9 km balandlikda harorat etakdagidan ≈ 35 °C past — muzlik saqlanadi.
A) Kilimanjaro okeandan uzoqda.
B) Kenglik bo‘yicha ekvatorda issiq bo‘lishi kerak.
D) Ritmiklik vaqt bo‘yicha takrorlanish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8ae47556-5dba-5c6d-8936-c4c190d76c73', 'uz', 'Kilimanjaro ekvatorga yaqin bo‘lsa-da, cho‘qqisida muzliklar bor. Bu qaysi qonuniyat bilan izohlanadi?', '[{"text": "Okean oqimlarining ta’siri"}, {"text": "Kenglik zonalligi"}, {"text": "Balandlik mintaqalanishi — har 1000 m da harorat ≈ 6 °C pasayadi"}, {"text": "Ritmiklik"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8ae47556-5dba-5c6d-8936-c4c190d76c73', '{"type": "single", "correct_index": 2, "correct_text": "Balandlik mintaqalanishi — har 1000 m da harorat ≈ 6 °C pasayadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c2bede87-07a5-580b-9fbd-5c4fad43d465', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Viktoriya — Afrika; Atakama — Janubiy Amerika; Katta Suvayirg‘ich — Avstraliya; Appalachi — Shimoliy Amerika.
B) Atakama Avstraliyada emas.
C) Katta Suvayirg‘ich — Avstraliyada, Appalachi — Shimoliy Amerikada.
D) Viktoriya — Zambezida (Afrika), Atakama — Janubiy Amerikada.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c2bede87-07a5-580b-9fbd-5c4fad43d465', 'uz', 'Ob’yektni materik bilan moslashtiring.
1) Viktoriya sharsharasi  2) Atakama cho‘li  3) Katta Suvayirg‘ich tizmasi  4) Appalachi tog‘lari
a) Avstraliya  b) Afrika  c) Shimoliy Amerika  d) Janubiy Amerika', '[{"text": "1–b, 2–d, 3–a, 4–c"}, {"text": "1–b, 2–a, 3–d, 4–c"}, {"text": "1–b, 2–d, 3–c, 4–a"}, {"text": "1–d, 2–b, 3–a, 4–c"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c2bede87-07a5-580b-9fbd-5c4fad43d465', '{"type": "single", "correct_index": 0, "correct_text": "1–b, 2–d, 3–a, 4–c"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('da21aa0d-9479-5faa-ba93-36395c65a0ed', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Sovuq havo zich va og‘ir — gumbazsimon muzdan pastga oqadi.
B) Antarktidada musson yo‘q.
C) Yo‘nalish teskari.
D) Ichki qismda yuqori bosim.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('da21aa0d-9479-5faa-ba93-36395c65a0ed', 'uz', 'Antarktidada shamollar muz qalqonidan qirg‘oq tomon kuchli esadi (stok shamollar). Buning sababi nima?', '[{"text": "Muz qalqoni ustida sovuq og‘ir havo to‘planib, qiyalik bo‘ylab pastga oqadi"}, {"text": "Musson almashinuvi"}, {"text": "Okeandan iliq havo materik ichiga esadi"}, {"text": "Antarktida ustida doim past bosim"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('da21aa0d-9479-5faa-ba93-36395c65a0ed', '{"type": "single", "correct_index": 0, "correct_text": "Muz qalqoni ustida sovuq og‘ir havo to‘planib, qiyalik bo‘ylab pastga oqadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b77ad47c-69ee-5e89-9eb1-7e7f7a856938', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'hard', 'mulohaza', 'Tog‘ to‘sig‘i: shamolga qaragan yonbag‘ir sernam, teskari tomon — «yomg‘ir soyasi».
A) Ular bir kenglikda.
B) U yerda iliq Alyaska oqimi; sovuq oqim yog‘in keltirmaydi.
D) Aksincha, ular quruqroq.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b77ad47c-69ee-5e89-9eb1-7e7f7a856938', 'uz', 'Kanadaning g‘arbiy qirg‘og‘i (Britaniya Kolumbiyasi) sernam, Kordilyeraning sharqidagi tekisliklar esa ancha quruq. Asosiy sabab nima?', '[{"text": "Sharqiy tekisliklar ekvatorga yaqin"}, {"text": "G‘arbiy qirg‘oqda sovuq oqim yog‘in keltiradi"}, {"text": "G‘arbiy shamollar okean namini Kordilyeraning g‘arbiy yonbag‘irlarida yog‘dirib, sharqqa quruq havo o‘tadi"}, {"text": "Tekisliklarda tog‘ yo‘qligi sababli yog‘in ko‘p"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b77ad47c-69ee-5e89-9eb1-7e7f7a856938', '{"type": "single", "correct_index": 2, "correct_text": "G‘arbiy shamollar okean namini Kordilyeraning g‘arbiy yonbag‘irlarida yog‘dirib, sharqqa quruq havo o‘tadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2a8a72d9-e4c8-5468-bac2-c7b82ebad2d7', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'easy', 'bilish', 'Termiz atrofida chegara Amudaryo bo‘ylab o‘tadi.
B) Sirdaryo shimoliy hududlardan oqadi.
C) Zarafshon ichki daryo.
D) Toshkent viloyatida.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2a8a72d9-e4c8-5468-bac2-c7b82ebad2d7', 'uz', 'O‘zbekiston Afg‘oniston bilan qaysi daryo bo‘ylab chegaradosh?', '[{"text": "Amudaryo"}, {"text": "Sirdaryo"}, {"text": "Zarafshon"}, {"text": "Chirchiq"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2a8a72d9-e4c8-5468-bac2-c7b82ebad2d7', '{"type": "single", "correct_index": 0, "correct_text": "Amudaryo"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9c345162-092f-5ad1-bbb8-08c1e78c5302', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Issiq va quruq yoz — sug‘orma dehqonchilik zarur.
A) Qor juda kam.
B) Yoz juda issiq.
C) Namlik yetishmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9c345162-092f-5ad1-bbb8-08c1e78c5302', 'uz', 'R-13 klimatogrammada (Termiz, 1991–2020) iyul +30,8 °C, iyun–sentabrda yog‘in 0–1,3 mm. Bu iqlim sharoitida dehqonchilik uchun eng zarur chora qaysi?', '[{"text": "Qor to‘plash"}, {"text": "Muzdan himoya qiluvchi issiqxonalar"}, {"text": "Ortiqcha namni quritish (drenajsiz)"}, {"text": "Sug‘orish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9c345162-092f-5ad1-bbb8-08c1e78c5302', '{"type": "single", "correct_index": 3, "correct_text": "Sug‘orish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6ccf411a-dc68-5100-be2e-df07208c5a9e', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Adir → tog‘ o‘rmonlari → subalp → alp o‘tloqlari.
B) O‘rmon subalp o‘tloqlaridan pastda.
C) Adir o‘rmondan pastda.
D) Subalp alp o‘tloqlaridan pastda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6ccf411a-dc68-5100-be2e-df07208c5a9e', 'uz', 'Chotqol tog‘ining yonbag‘ri bo‘ylab yuqoriga ko‘tarilganda o‘simliklarning almashinuvini tartiblang.
1) archazor va yong‘oqzor o‘rmonlar  2) efemer o‘tli adirlar  3) alp o‘tloqlari  4) subalp o‘tloqlari', '[{"text": "2, 1, 4, 3"}, {"text": "2, 4, 1, 3"}, {"text": "1, 2, 4, 3"}, {"text": "2, 1, 3, 4"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6ccf411a-dc68-5100-be2e-df07208c5a9e', '{"type": "single", "correct_index": 0, "correct_text": "2, 1, 4, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a928988b-54bb-5e65-a78a-4d2af4080b48', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Yoz boshidagi maksimum — tog‘ qorlari va muzliklarning erishi.
A) Bunda suv sarfi barqaror bo‘lardi.
B) Daryolar dengizga quyiladi, undan to‘yinmaydi.
C) Yozda yog‘in juda kam.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a928988b-54bb-5e65-a78a-4d2af4080b48', 'uz', 'Chirchiq daryosining suv sarfi iyun oyida maksimal, yanvarda minimal. Daryoning to‘yinishi haqida qaysi xulosa to‘g‘ri?', '[{"text": "Faqat yer osti suvidan to‘yinadi"}, {"text": "Asosan Orol dengizidan to‘yinadi"}, {"text": "Asosan yomg‘irdan to‘yinadi"}, {"text": "Asosan baland tog‘ qor va muzliklaridan to‘yinadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a928988b-54bb-5e65-a78a-4d2af4080b48', '{"type": "single", "correct_index": 3, "correct_text": "Asosan baland tog‘ qor va muzliklaridan to‘yinadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('c94b1fd5-062a-5dce-98d4-b959b43495cf', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'hard', 'mulohaza', 'Sho‘rlanish sababi — yer osti suvi sathi; drenaj va tejamkor sug‘orish uni pasaytiradi.
A) Tuz to‘planishini kamaytirmaydi.
B) Muammo hal qilinmaydi.
D) Yer osti suvi yanada ko‘tarilib, sho‘rlanish kuchayadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('c94b1fd5-062a-5dce-98d4-b959b43495cf', 'uz', 'Mirzacho‘lda sug‘oriladigan yerlarning bir qismi sho‘rlanib, hosildorlik pasaydi. Qaysi chora eng samarali va uzoq muddatli?', '[{"text": "Faqat mineral o‘g‘itlarni ko‘paytirish"}, {"text": "Yerni butunlay tashlab ketish"}, {"text": "Zovur-drenaj tarmog‘ini tiklash va suvni tejovchi sug‘orishga o‘tish"}, {"text": "Sug‘orish suvini ikki baravar ko‘paytirish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('c94b1fd5-062a-5dce-98d4-b959b43495cf', '{"type": "single", "correct_index": 2, "correct_text": "Zovur-drenaj tarmog‘ini tiklash va suvni tejovchi sug‘orishga o‘tish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1a03f90f-1fb4-535b-be0d-76f50bafab6f', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'easy', 'bilish', 'R-04 da 1 — Qoraqalpog‘iston Respublikasi (eng katta ma’muriy birlik).
A) Navoiy 3 raqami bilan belgilangan.
B) Xorazm 2 raqami bilan belgilangan.
C) Buxoro 4 raqami bilan belgilangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1a03f90f-1fb4-535b-be0d-76f50bafab6f', 'uz', 'R-04 kontur xaritada 1 raqami bilan belgilangan ma’muriy birlik qaysi?', '[{"text": "Navoiy viloyati"}, {"text": "Xorazm viloyati"}, {"text": "Buxoro viloyati"}, {"text": "Qoraqalpog‘iston Respublikasi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1a03f90f-1fb4-535b-be0d-76f50bafab6f', '{"type": "single", "correct_index": 3, "correct_text": "Qoraqalpog‘iston Respublikasi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4a3bd3b0-dc36-5fd6-a13a-e93bd69337d3', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'IES uchun yoqilg‘i va suv — asosiy omillar.
B) IES quyosh energiyasidan foydalanmaydi.
C) Asosan tekislikda joylashgan.
D) Joylashuv omili emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4a3bd3b0-dc36-5fd6-a13a-e93bd69337d3', 'uz', 'Nima uchun yirik issiqlik elektr stansiyalari (Sirdaryo, Tolimarjon, Navoiy) gaz quvurlari va yirik daryo yoki suv omborlari yaqinida qurilgan?', '[{"text": "Yoqilg‘i yetkazib berish qulay va sovitish uchun ko‘p suv kerak"}, {"text": "U yerda quyoshli kunlar ko‘p"}, {"text": "Bu hududlar tog‘li"}, {"text": "U yerda aholi umuman yo‘q"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4a3bd3b0-dc36-5fd6-a13a-e93bd69337d3', '{"type": "single", "correct_index": 0, "correct_text": "Yoqilg‘i yetkazib berish qulay va sovitish uchun ko‘p suv kerak"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a69cced9-600e-57f3-9be5-2fb1970e20e2', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Qamchiq dovonidan o‘tgan tunnel vodiyni respublika temir yo‘l tarmog‘iga bog‘ladi.
A) Quvur, temir yo‘l emas.
C) Farg‘ona vodiysiga bormaydi.
D) Daryo porti, janubda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a69cced9-600e-57f3-9be5-2fb1970e20e2', 'uz', 'Qaysi transport inshooti Farg‘ona vodiysi va Toshkent o‘rtasida qo‘shni davlat hududiga chiqmasdan temir yo‘l aloqasini ta’minladi?', '[{"text": "Markaziy Osiyo – Xitoy gaz quvuri"}, {"text": "Angren–Pop temir yo‘li va Qamchiq tunneli"}, {"text": "Toshkent–Samarqand tezyurar yo‘li"}, {"text": "Termiz xalqaro porti"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a69cced9-600e-57f3-9be5-2fb1970e20e2', '{"type": "single", "correct_index": 1, "correct_text": "Angren–Pop temir yo‘li va Qamchiq tunneli"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('10ee42c3-4d73-5e88-bd75-bcc68401346f', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Navoiy — oltin/uran; Xorazm — sholi/ipak; Andijon — avtomobil; Qashqadaryo — gaz.
A) Avtomobilsozlik — Andijon (Asaka).
B) Oltin — Navoiy, gaz-kimyo — Qashqadaryo.
C) Gaz — Qashqadaryo, avtomobil — Andijon.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('10ee42c3-4d73-5e88-bd75-bcc68401346f', 'uz', 'Viloyatni xo‘jalikdagi o‘ziga xos yo‘nalishi bilan moslashtiring.
1) Navoiy  2) Xorazm  3) Andijon  4) Qashqadaryo
a) avtomobilsozlik  b) gaz va gaz-kimyo  c) sholikorlik va pillachilik  d) oltin va uran qazib olish, kimyo', '[{"text": "1–d, 2–a, 3–c, 4–b"}, {"text": "1–b, 2–c, 3–a, 4–d"}, {"text": "1–d, 2–c, 3–b, 4–a"}, {"text": "1–d, 2–c, 3–a, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('10ee42c3-4d73-5e88-bd75-bcc68401346f', '{"type": "single", "correct_index": 3, "correct_text": "1–d, 2–c, 3–a, 4–b"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9ed142eb-ae9a-5788-ba79-4c7075d81701', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'hard', 'mulohaza', 'R-04 da 13 — Andijon viloyati; sug‘orma dehqonchilik zich aholini ta’minlaydi.
B) O‘zbekistonda bunday imkoniyat yo‘q.
C) Cho‘l aholini siyraklashtiradi.
D) Aholi vodiyda zich.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9ed142eb-ae9a-5788-ba79-4c7075d81701', 'uz', 'R-04 kontur xaritada 13 raqami bilan belgilangan viloyat maydoni bo‘yicha eng kichik, ammo aholi zichligi eng yuqori. Buning asosiy sababi nima?', '[{"text": "Farg‘ona vodiysining sharqida joylashgan, sug‘oriladigan unumdor yerlar va suv manbalari ko‘p"}, {"text": "Okeanga chiqish imkoniyati bor"}, {"text": "Hududning katta qismi cho‘l"}, {"text": "Aholi faqat tog‘larda yashaydi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9ed142eb-ae9a-5788-ba79-4c7075d81701', '{"type": "single", "correct_index": 0, "correct_text": "Farg‘ona vodiysining sharqida joylashgan, sug‘oriladigan unumdor yerlar va suv manbalari ko‘p"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('a216eb2a-463e-514b-a34d-a6dce313311c', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'easy', 'bilish', 'Unitar — yagona huquqiy tizim, ma’muriy birliklar mustaqil qonunchilikka ega emas.
A) Bu boshqaruv shakli.
B) Bu shahar-davlat.
C) Bu federativ davlat.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('a216eb2a-463e-514b-a34d-a6dce313311c', 'uz', 'Unitar davlat deganda nima tushuniladi?', '[{"text": "Monarx boshqaradigan davlat"}, {"text": "Faqat bitta shahardan iborat davlat"}, {"text": "O‘z qonunchiligiga ega shtatlardan iborat davlat"}, {"text": "Yagona konstitutsiya va qonunchilikka ega, o‘z qonunchiligiga ega sub’yektlarga bo‘linmagan davlat"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('a216eb2a-463e-514b-a34d-a6dce313311c', '{"type": "single", "correct_index": 3, "correct_text": "Yagona konstitutsiya va qonunchilikka ega, o‘z qonunchiligiga ega sub’yektlarga bo‘linmagan davlat"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('91305ba3-b781-5722-b02f-d88a25757fce', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Ozon ultrabinafsha nurni yutadi; uning kamayishi teri va ko‘z kasalliklarini ko‘paytiradi.
A) Bog‘liq emas.
B) Bog‘liq emas.
D) Bevosita bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('91305ba3-b781-5722-b02f-d88a25757fce', 'uz', 'Ozon qatlami yemirilishining asosiy xavfi nimada?', '[{"text": "Okean sathi pasayadi"}, {"text": "Zilzilalar ko‘payadi"}, {"text": "Ultrabinafsha nurlanish ko‘payib, tirik organizmlarga zarar yetkazadi"}, {"text": "Yog‘in miqdori keskin oshadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('91305ba3-b781-5722-b02f-d88a25757fce', '{"type": "single", "correct_index": 2, "correct_text": "Ultrabinafsha nurlanish ko‘payib, tirik organizmlarga zarar yetkazadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('f71991c6-ae15-556a-b7a2-ad2c495ddd8d', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Saudiya — neft; Keniya — choy va gullar; Koreya — elektronika va kemasozlik; Kanada — yog‘och, bug‘doy, metallar.
A) Choy va gullar — tropik tog‘ yonbag‘irlari (Keniya); yog‘och va bug‘doy — Kanada.
B) Koreya neft eksportchisi emas — u yuqori texnologiyali sanoat davlati.
C) Kanadaning ixtisoslashuvi — o‘rmon va qishloq xo‘jaligi, mineral resurslar.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('f71991c6-ae15-556a-b7a2-ad2c495ddd8d', 'uz', 'Davlatni uning eksport ixtisoslashuvi bilan moslashtiring.
1) Saudiya Arabistoni  2) Keniya  3) Koreya Respublikasi  4) Kanada
a) neft va neft mahsulotlari  b) choy va kesilgan gullar  c) elektronika, avtomobil va kemasozlik  d) yog‘och, bug‘doy, rangli metallar', '[{"text": "1–a, 2–d, 3–c, 4–b"}, {"text": "1–c, 2–b, 3–a, 4–d"}, {"text": "1–a, 2–b, 3–d, 4–c"}, {"text": "1–a, 2–b, 3–c, 4–d"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('f71991c6-ae15-556a-b7a2-ad2c495ddd8d', '{"type": "single", "correct_index": 3, "correct_text": "1–a, 2–b, 3–c, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1a60374e-521a-5574-857a-aa335511c524', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Bolalar ulushi katta, keksalar kam — yuqori tug‘ilish, «yosh» aholi.
A) Yosh aholi ko‘p — o‘sish yuqori.
C) Keksalar ulushi juda kichik.
D) Bolalar ulushi juda katta.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1a60374e-521a-5574-857a-aa335511c524', 'uz', 'Mamlakatda 15 yoshgacha bo‘lganlar 40 %, 65 yoshdan katta bo‘lganlar 3 %. Bu mamlakat demografik o‘tishning qaysi bosqichiga yaqin?', '[{"text": "Aholi kamaymoqda"}, {"text": "Ikkinchi — yuqori tug‘ilish, o‘lim kamaygan"}, {"text": "To‘rtinchi — aholi qarimoqda"}, {"text": "Uchinchi oxiri — tug‘ilish past"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1a60374e-521a-5574-857a-aa335511c524', '{"type": "single", "correct_index": 1, "correct_text": "Ikkinchi — yuqori tug‘ilish, o‘lim kamaygan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('932bb493-3f17-5415-93f4-5d991fb02e87', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Sholi — issiq, sernam va tekis yerlar ekini.
A) Sholi issiq va ko‘p suvni talab qiladi.
B) Tropik hududda yo‘q.
C) Sholi uchun yaroqsiz.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('932bb493-3f17-5415-93f4-5d991fb02e87', 'uz', 'Musson Osiyosida (Hindiston, Bangladesh, Vyetnam) sholikorlikning keng tarqalishiga qaysi omillar sabab?', '[{"text": "Sovuq qish va kam yog‘in"}, {"text": "Permafrost (abadiy muzloq) tuproqlar"}, {"text": "Toshloq cho‘llar"}, {"text": "Issiq iqlim, yozgi musson yog‘inlari va daryo vodiylaridagi tekis allyuvial yerlar"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('932bb493-3f17-5415-93f4-5d991fb02e87', '{"type": "single", "correct_index": 3, "correct_text": "Issiq iqlim, yozgi musson yog‘inlari va daryo vodiylaridagi tekis allyuvial yerlar"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1bdb4ace-ca70-59f3-9679-94a61ef77652', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'hard', 'mulohaza', 'Mehnat sig‘imi yuqori tarmoqlar arzon mehnat hududlariga ko‘chadi.
A) Asosiy omil emas.
C) Iste’molchilar asosan rivojlangan mamlakatlarda.
D) Aksincha, xomashyo ham bor.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1bdb4ace-ca70-59f3-9679-94a61ef77652', 'uz', 'Rivojlangan mamlakatlar ko‘plab sanoat korxonalarini (masalan, kiyim tikish) Janubiy va Janubi-Sharqiy Osiyoga ko‘chirdi. Bu jarayonning asosiy sababi nima?', '[{"text": "Iqlim kiyim ishlab chiqarishga ta’sir qiladi"}, {"text": "Arzon mehnat resurslari va ishlab chiqarish xarajatlarining pastligi"}, {"text": "Rivojlangan mamlakatlarda iste’molchi yo‘qligi"}, {"text": "Bu mamlakatlarda xomashyo umuman yo‘q"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1bdb4ace-ca70-59f3-9679-94a61ef77652', '{"type": "single", "correct_index": 1, "correct_text": "Arzon mehnat resurslari va ishlab chiqarish xarajatlarining pastligi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('f61fa134-5c19-5d79-8cc4-848ad6221767', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Sel xavfini relyef, o‘simlik va suv rejimi belgilaydi.
A) Xavf manbaini ko‘rsatmaydi.
B) Bog‘liq emas.
D) Sel xavfiga bevosita ta’sir qilmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('f61fa134-5c19-5d79-8cc4-848ad6221767', 'uz', 'Tog‘ etagidagi qishloq uchun sel xavfi xaritasini tuzish kerak. Qaysi ma’lumotlar birinchi navbatda kerak?', '[{"text": "Faqat aholi soni"}, {"text": "Faqat do‘konlar joylashuvi"}, {"text": "Yonbag‘ir nishabligi, o‘simlik qoplami, yog‘in va qor erishi rejimi, oldingi sellar izlari"}, {"text": "Faqat foydali qazilmalar"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('f61fa134-5c19-5d79-8cc4-848ad6221767', '{"type": "single", "correct_index": 2, "correct_text": "Yonbag‘ir nishabligi, o‘simlik qoplami, yog‘in va qor erishi rejimi, oldingi sellar izlari"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6cc283a1-a505-5de4-abde-96e788cfbe77', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Gazlar → isish → muzliklar qisqarishi → daryo oqimi kamayishi.
A) Muzlik erishi isishning oqibati.
C) Oqim kamayishi muzliklar qisqargandan keyin.
D) Avval gazlar ko‘payadi, keyin harorat oshadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6cc283a1-a505-5de4-abde-96e788cfbe77', 'uz', 'Issiqxona gazlari ko‘payishining oqibatlar zanjirini tartiblang.
1) o‘rtacha harorat oshadi  2) issiqxona gazlari atmosferada ko‘payadi  3) muzliklar va qor qoplami qisqaradi  4) tog‘ daryolarining yozgi oqimi uzoq muddatda kamayadi', '[{"text": "2, 3, 1, 4"}, {"text": "2, 1, 3, 4"}, {"text": "2, 1, 4, 3"}, {"text": "1, 2, 3, 4"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6cc283a1-a505-5de4-abde-96e788cfbe77', '{"type": "single", "correct_index": 1, "correct_text": "2, 1, 3, 4"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('26986a3e-25d3-5f5f-b4d2-53f27950fbae', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '4 × 0,5 = 2 km; 60 + 180 = 240°.
A) 1 sm = 0,5 km, 5 km emas.
B) Teskari azimut 180° qo‘shib topiladi.
D) 360 dan ayirilgan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('26986a3e-25d3-5f5f-b4d2-53f27950fbae', 'uz', 'R-14 sxemada (masshtab 1 : 50 000) O nuqtadan A nuqtagacha 4 sm, azimut 60°. Joydagi masofa va A dan O ga azimut qancha?', '[{"text": "20 km; 240°"}, {"text": "2 km; 120°"}, {"text": "2 km; 240°"}, {"text": "2 km; 300°"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('26986a3e-25d3-5f5f-b4d2-53f27950fbae', '{"type": "single", "correct_index": 2, "correct_text": "2 km; 240°"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('532d8deb-2768-5a15-8969-2c6870342739', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '(735 − 630) × 10,5 = 1102,5 m → 6,6 °C → 21 − 6,6 ≈ +14,4 °C.
A) Bosim farqi harorat deb olingan.
C) Bosim farqini metrga aylantirish unutilgan.
D) Balandlikda harorat pasayadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('532d8deb-2768-5a15-8969-2c6870342739', 'uz', 'Etakda bosim 735 mm, harorat +21 °C. Cho‘qqida bosim 630 mm. Cho‘qqidagi harorat taxminan qancha?', '[{"text": "≈ −105 °C"}, {"text": "≈ +14,4 °C"}, {"text": "≈ +20,4 °C"}, {"text": "≈ +27,6 °C"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('532d8deb-2768-5a15-8969-2c6870342739', '{"type": "single", "correct_index": 1, "correct_text": "≈ +14,4 °C"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('903a3093-021d-558e-90fa-c627722c0345', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Tabiiy: 650 000 × 14 : 1000 = 9 100; mexanik: +5 000; jami 650 000 + 14 100 = 664 100.
A) Mexanik o‘sish ishorasi xato (−5 000 deb olingan).
B) Mexanik o‘sish (+5 000) qo‘shilmagan.
C) ‰ o‘rniga % ishlatilgan (tabiiy o‘sish 91 000 deb olingan).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('903a3093-021d-558e-90fa-c627722c0345', 'uz', 'Shahar aholisi yil boshida 650 000. Tug‘ilish 20 ‰, o‘lim 6 ‰, kelganlar 8 000, ketganlar 3 000. Yil oxiridagi aholi soni qancha?', '[{"text": "654 100"}, {"text": "659 100"}, {"text": "746 000"}, {"text": "664 100"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('903a3093-021d-558e-90fa-c627722c0345', '{"type": "single", "correct_index": 3, "correct_text": "664 100"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e09aa1eb-b6f2-5a5e-a8c0-ff46c6f236b5', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '30,8 − 4,6 = 26,2 °C.
A) Qiymatlar qo‘shilgan.
C) Faqat iyul harorati.
D) O‘rtacha qiymat.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e09aa1eb-b6f2-5a5e-a8c0-ff46c6f236b5', 'uz', 'R-13 klimatogramma (Termiz) bo‘yicha yillik harorat amplitudasi qancha?', '[{"text": "35,4 °C"}, {"text": "26,2 °C"}, {"text": "30,8 °C"}, {"text": "17,7 °C"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e09aa1eb-b6f2-5a5e-a8c0-ff46c6f236b5', '{"type": "single", "correct_index": 1, "correct_text": "26,2 °C"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2dee4f88-ec04-5a50-9de3-0142c7455b81', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'R-09: boshlang‘ich nuqta 400 m, eng baland — 1480 m (4-km) → 1480 − 400 = 1080 m.
B) 9-km dagi cho‘qqi pastroq (≈ 1260 m).
C) Profil boshi — eng past nuqta.
D) Bu mutlaq balandlik.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2dee4f88-ec04-5a50-9de3-0142c7455b81', 'uz', 'R-09 relyef profilida eng baland nuqta qaysi masofada va uning profil boshidagi nuqtadan nisbiy balandligi qancha?', '[{"text": "4-km da, ≈ 1080 m"}, {"text": "9-km da, ≈ 860 m"}, {"text": "0-km da, 0 m"}, {"text": "4-km da, ≈ 1480 m"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2dee4f88-ec04-5a50-9de3-0142c7455b81', '{"type": "single", "correct_index": 0, "correct_text": "4-km da, ≈ 1080 m"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('fd0a8974-6060-5e25-94f7-fb8905bc8efa', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'hard', 'mulohaza', 'Janub (Surxondaryo, Qashqadaryo) — eng yuqori, Toshkent viloyati va shahri — past.
A) +14,2 ‰ < +23,4 ‰.
C) +12,6 ‰ dan +23,4 ‰ gacha farq bor.
D) U eng past ko‘rsatkichlardan (+13,5 ‰).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('fd0a8974-6060-5e25-94f7-fb8905bc8efa', 'uz', 'R-11 diagrammasi (2022, stat.uz) bo‘yicha qaysi xulosa ma’lumotlarga eng mos?', '[{"text": "Toshkent shahrida tabiiy o‘sish Surxondaryodan yuqori"}, {"text": "Tabiiy o‘sish janubiy viloyatlarda yuqori, poytaxt va unga tutash hududlarda past"}, {"text": "Tabiiy o‘sish barcha hududlarda bir xil"}, {"text": "Qoraqalpog‘istonda tabiiy o‘sish eng yuqori"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('fd0a8974-6060-5e25-94f7-fb8905bc8efa', '{"type": "single", "correct_index": 1, "correct_text": "Tabiiy o‘sish janubiy viloyatlarda yuqori, poytaxt va unga tutash hududlarda past"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('910928ab-8116-58ad-8a84-bcbda4a0cc4e', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'easy', 'bilish', 'Boshlang‘ich darajani aniqlash — diagnostik baholash.
A) Jarayon davomida o‘tkaziladi.
C) O‘qituvchilarni baholash jarayoni.
D) Yakuniy natijani qayd etadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('910928ab-8116-58ad-8a84-bcbda4a0cc4e', 'uz', 'O‘quv yili boshida o‘quvchilarning oldingi sinf bilimlarini aniqlash uchun o‘tkaziladigan baholash qanday ataladi?', '[{"text": "Formativ baholash"}, {"text": "Diagnostik baholash"}, {"text": "Attestatsiya"}, {"text": "Summativ baholash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('910928ab-8116-58ad-8a84-bcbda4a0cc4e', '{"type": "single", "correct_index": 1, "correct_text": "Diagnostik baholash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1d820bf2-f71c-585b-a084-2c31c7d6e685', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Xavfni oldindan baholash va choralar — xavfsiz muhit talabi.
A) Bu kasbiy o‘sish.
C) Bog‘liq emas.
D) Baholashga oid emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1d820bf2-f71c-585b-a084-2c31c7d6e685', 'uz', 'Ekskursiya oldidan o‘qituvchi marshrut xavfini baholab, ota-onalar roziligini oldi va xavfsizlik yo‘riqnomasini o‘tkazdi. Bu kasb standartining qaysi talabiga mos?', '[{"text": "Hamkasblar darsini kuzatish"}, {"text": "Xavfsiz va rivojlantiruvchi ta’lim muhitini yaratish"}, {"text": "O‘quv dasturini qisqartirish"}, {"text": "Faqat summativ baholash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1d820bf2-f71c-585b-a084-2c31c7d6e685', '{"type": "single", "correct_index": 1, "correct_text": "Xavfsiz va rivojlantiruvchi ta’lim muhitini yaratish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b8787ff4-41e8-5653-91e6-1b07914eed2e', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Faqat 2-namuna aniq, ijobiy va keyingi qadamni ko‘rsatadi.
A) «Yaxshi!» aniq yo‘l ko‘rsatmaydi.
B) «Yaxshi!» salbiy emas, umumiy.
D) «Sen doim xato qilasan» — shaxsga qaratilgan; taqqoslash — 4.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b8787ff4-41e8-5653-91e6-1b07914eed2e', 'uz', 'Qayta aloqa namunasini uning turi bilan moslashtiring.
1) «Yaxshi!»  2) «Xaritadagi 3 ta ob’yektni to‘g‘ri belgilading; Amudaryo deltasini qayta tekshir»  3) «Sen doim xato qilasan»  4) «Boshqalar senga qaraganda yaxshiroq»
a) aniq va rivojlantiruvchi  b) umumiy, yo‘l ko‘rsatmaydigan  c) shaxsga qaratilgan salbiy baho  d) taqqoslovchi, motivatsiyani pasaytiruvchi', '[{"text": "1–a, 2–b, 3–c, 4–d"}, {"text": "1–c, 2–a, 3–b, 4–d"}, {"text": "1–b, 2–a, 3–c, 4–d"}, {"text": "1–b, 2–a, 3–d, 4–c"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b8787ff4-41e8-5653-91e6-1b07914eed2e', '{"type": "single", "correct_index": 2, "correct_text": "1–b, 2–a, 3–c, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('06a8f31d-824e-56b8-a00a-97efcfd82c7f', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Reja — moslashuvchan hujjat; ma’lumotga asoslanib o‘zgartiriladi.
B) Dastur mazmuni o‘zlashtirilmaydi.
C) Diagnostika natijasi e’tiborsiz qolmoqda.
D) Boshqalar chetda qoladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('06a8f31d-824e-56b8-a00a-97efcfd82c7f', 'uz', 'O‘qituvchi tematik rejada «Iqlim» bo‘limiga 6 soat ajratdi, ammo diagnostika shu bo‘limda sinf zaifligini ko‘rsatdi. Eng to‘g‘ri qaror?', '[{"text": "Rejani moslashtirib, bo‘limga qo‘shimcha amaliy mashg‘ulot ajratish va boshqa mavzular vaqtini optimallashtirish"}, {"text": "Bo‘limni butunlay tashlab ketish"}, {"text": "Rejani o‘zgartirmasdan davom etish"}, {"text": "Faqat kuchli o‘quvchilar bilan ishlash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('06a8f31d-824e-56b8-a00a-97efcfd82c7f', '{"type": "single", "correct_index": 0, "correct_text": "Rejani moslashtirib, bo‘limga qo‘shimcha amaliy mashg‘ulot ajratish va boshqa mavzular vaqtini optimallashtirish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d700bac2-21af-5725-bc51-5619d5e9e360', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Fanlararo jamoaviy ish — hamkasblar bilan hamkorlik.
B) Asosiy maqsad xavfsizlik emas.
C) Hamkorlik hamkasblar o‘rtasida.
D) Bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d700bac2-21af-5725-bc51-5619d5e9e360', 'uz', 'Geografiya va biologiya o‘qituvchilari «Tabiat zonalari» bo‘yicha qo‘shma loyiha o‘tkazishdi. Bu kasb standartining qaysi yo‘nalishi?', '[{"text": "Hamkasblar bilan hamkorlik"}, {"text": "Xavfsiz muhit"}, {"text": "Ota-onalar bilan hamkorlik"}, {"text": "O‘z-o‘zini baholash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d700bac2-21af-5725-bc51-5619d5e9e360', '{"type": "single", "correct_index": 0, "correct_text": "Hamkasblar bilan hamkorlik"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('5f38b711-1e23-5e29-ad79-e24bda5d56b7', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Mustahkamlik — takrorlash va qo‘llash.
A) Bu tizimlilik.
C) Bu ko‘rgazmalilik.
D) Takrorlash yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('5f38b711-1e23-5e29-ad79-e24bda5d56b7', 'uz', '«Mustahkamlik» tamoyiliga ko‘ra o‘qituvchi nimaga e’tibor beradi?', '[{"text": "Mavzularni ketma-ketlikda berishga"}, {"text": "Bilimni takrorlash va qo‘llash orqali uzoq muddat esda saqlashga"}, {"text": "Faqat ko‘rgazmali vositalarga"}, {"text": "Faqat yangi mavzuni bayon qilishga"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('5f38b711-1e23-5e29-ad79-e24bda5d56b7', '{"type": "single", "correct_index": 1, "correct_text": "Bilimni takrorlash va qo‘llash orqali uzoq muddat esda saqlashga"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('455c8fb4-f824-5b2b-b52b-86930c142cbc', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', '«?» — qo‘shimcha tushuntirish talab qiladigan joy.
A) Bu «−» belgisi.
B) Bu «✓» belgisi.
C) Bu «+» belgisi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('455c8fb4-f824-5b2b-b52b-86930c142cbc', 'uz', 'Insert metodida «?» belgisi nimani bildiradi?', '[{"text": "Avvalgi fikrga zid ma’lumot"}, {"text": "Avvaldan ma’lum ma’lumot"}, {"text": "Yangi ma’lumot"}, {"text": "Tushunarsiz yoki savol tug‘dirgan ma’lumot"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('455c8fb4-f824-5b2b-b52b-86930c142cbc', '{"type": "single", "correct_index": 3, "correct_text": "Tushunarsiz yoki savol tug‘dirgan ma’lumot"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2d9abab0-554f-5bc9-a67c-a0d81e2fc352', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Jamoani uyushtirish — tashkilotchilik.
A) O‘quvchi holatini sezish.
B) Fanni bilish.
D) Fikrni ifodalash.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2d9abab0-554f-5bc9-a67c-a0d81e2fc352', 'uz', 'Sinf rahbari yangi o‘quv yilida sinf faollarini saylash, navbatchilik va to‘garaklarni qisqa vaqtda yo‘lga qo‘ydi. Bu qaysi qobiliyat namoyoni?', '[{"text": "Perseptiv qobiliyat"}, {"text": "Akademik qobiliyat"}, {"text": "Tashkilotchilik qobiliyati"}, {"text": "Nutq qobiliyati"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2d9abab0-554f-5bc9-a67c-a0d81e2fc352', '{"type": "single", "correct_index": 2, "correct_text": "Tashkilotchilik qobiliyati"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('970b5702-6043-5560-8711-61c111262bd8', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Muammo → reja → ijro → taqdimot.
A) Reja ma’lumot to‘plashdan oldin.
C) Avval muammo va maqsad.
D) Taqdimot mahsulot yaratilgandan keyin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('970b5702-6043-5560-8711-61c111262bd8', 'uz', 'Loyiha ta’limi bosqichlarini tartiblang.
1) natijani taqdim etish va baholash  2) muammo va loyiha maqsadini aniqlash  3) ma’lumot to‘plash va mahsulot yaratish  4) reja va vazifalarni taqsimlash', '[{"text": "2, 3, 4, 1"}, {"text": "2, 4, 3, 1"}, {"text": "4, 2, 3, 1"}, {"text": "2, 4, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('970b5702-6043-5560-8711-61c111262bd8', '{"type": "single", "correct_index": 1, "correct_text": "2, 4, 3, 1"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('989c2638-691d-55ec-9e4e-aa229f0f0e03', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'O‘smirlarda tengdoshlar fikri muhim — xavfsiz kichik guruh muhiti samarali.
A) Boshqalar passiv qoladi.
B) Faollik yo‘qoladi.
C) Qo‘rquvni kuchaytiradi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('989c2638-691d-55ec-9e4e-aa229f0f0e03', 'uz', '9-sinf o‘quvchilari darsda tengdoshlari oldida xato qilishdan qo‘rqib, kam gapiradi. Qaysi yondashuv o‘smirlik yoshiga eng mos?', '[{"text": "Faqat a’lochilarga so‘z berish"}, {"text": "O‘quvchilarni umuman so‘ramaslik"}, {"text": "Har bir javobni sinf oldida qattiq tanqid qilish"}, {"text": "Kichik guruh yoki juftlikda ishlash, xatoni o‘rganish imkoniyati sifatida qabul qilish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('989c2638-691d-55ec-9e4e-aa229f0f0e03', '{"type": "single", "correct_index": 3, "correct_text": "Kichik guruh yoki juftlikda ishlash, xatoni o‘rganish imkoniyati sifatida qabul qilish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('88fa95d4-34e6-53c7-86a5-3e548e5f49c8', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'O‘quvchi ma’lumotlari maxfiy.
A) Muloqot madaniyatiga zid.
B) Qat’iyan noetik.
D) Maxfiylik buziladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('88fa95d4-34e6-53c7-86a5-3e548e5f49c8', 'uz', 'Ota-ona o‘qituvchidan boshqa o‘quvchining baholari va oilaviy ahvoli haqida so‘radi. Etikaga mos javob?', '[{"text": "Ota-onani qo‘pol rad etish"}, {"text": "Ma’lumotni ijtimoiy tarmoqda e’lon qilish"}, {"text": "Boshqa o‘quvchi haqidagi shaxsiy ma’lumotni oshkor qilmaslik, faqat o‘z farzandi haqida gaplashish"}, {"text": "Barcha ma’lumotni aytib berish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('88fa95d4-34e6-53c7-86a5-3e548e5f49c8', '{"type": "single", "correct_index": 2, "correct_text": "Boshqa o‘quvchi haqidagi shaxsiy ma’lumotni oshkor qilmaslik, faqat o‘z farzandi haqida gaplashish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2b5f4f12-62ee-5796-b07e-e568b4f42757', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'hard', 'mulohaza', 'Grafik tashkilotchilar sabab–oqibat bog‘lanishlarini ko‘rsatadi.
B) Matnni o‘qish uchun, sabab–oqibat tarmog‘i uchun emas.
C) Tizimlashtirish ko‘nikmasi rivojlanmaydi.
D) Test bilimni tekshiradi, tizimlashtirmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2b5f4f12-62ee-5796-b07e-e568b4f42757', 'uz', 'Dars maqsadi: «O‘quvchilar Orol muammosining sabab va oqibatlarini tizimlashtiradi». Qaysi metod maqsadga eng mos va nima uchun?', '[{"text": "Klaster yoki «baliq skeleti» sxemasi — sabab–oqibatlarni ko‘rgazmali bog‘laydi"}, {"text": "Insert — matnni belgilash"}, {"text": "Dikta — o‘quvchi passiv yozadi"}, {"text": "Faqat test — tizimlashtirishni talab qilmaydi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2b5f4f12-62ee-5796-b07e-e568b4f42757', '{"type": "single", "correct_index": 0, "correct_text": "Klaster yoki «baliq skeleti» sxemasi — sabab–oqibatlarni ko‘rgazmali bog‘laydi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('99d9d826-e6b0-5ee7-8a5b-7439a498fe87', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Joyda amaliy mashg‘ulot — nazariya va amaliyot birligi.
A) Dastur mazmuni.
C) Yangi ko‘nikma o‘qituvchi rahbarligida shakllanadi.
D) Amaliy ko‘nikma shakllanmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('99d9d826-e6b0-5ee7-8a5b-7439a498fe87', 'uz', '6-sinfda «Ufq tomonlari va kompas» mavzusi uchun eng samarali metodik qaror qaysi?', '[{"text": "Mavzuni o‘tkazib yuborish"}, {"text": "Maktab hovlisida kompas bilan yo‘nalish va azimutni amaliy aniqlash"}, {"text": "Faqat uyga vazifa berish"}, {"text": "Faqat rasmni ko‘rsatib, ta’rifni yozdirish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('99d9d826-e6b0-5ee7-8a5b-7439a498fe87', '{"type": "single", "correct_index": 1, "correct_text": "Maktab hovlisida kompas bilan yo‘nalish va azimutni amaliy aniqlash"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1677e2eb-04a3-5046-8eb3-d47815ad2469', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Mahalla → viloyat → respublika → dunyo.
B) Dunyo daryolari eng oxirida.
C) Eng yaqin ob’yekt — maktab yonidagi soy.
D) Viloyat daryosi respublika daryolaridan oldin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1677e2eb-04a3-5046-8eb3-d47815ad2469', 'uz', 'O‘lkashunoslik tamoyili asosida «Daryolar» mavzusini o‘rganish tartibini tuzing (yaqindan uzoqqa).
1) Amudaryo va Sirdaryo  2) maktab yonidagi kanal yoki soy  3) dunyoning yirik daryolari  4) viloyatdagi asosiy daryo', '[{"text": "2, 4, 1, 3"}, {"text": "2, 4, 3, 1"}, {"text": "4, 2, 1, 3"}, {"text": "2, 1, 4, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1677e2eb-04a3-5046-8eb3-d47815ad2469', '{"type": "single", "correct_index": 0, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e4314b57-4dcd-550e-a432-9494df0b1803', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Kuzatish ma’lumoti grafik va tahlilga aylantirilgan.
A) O‘yin elementi yo‘q.
C) Xarita ishlatilmagan.
D) O‘quvchilar faol izlangan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e4314b57-4dcd-550e-a432-9494df0b1803', 'uz', 'O‘qituvchi ob-havo kundaligini bir oy yuritishni topshirdi va oxirida o‘quvchilar o‘z ma’lumotlari asosida grafik tuzib, xulosa chiqarishdi. Qaysi metodlar birlashtirilgan?', '[{"text": "Faqat o‘yinli ta’lim"}, {"text": "Kuzatish va statistik metod"}, {"text": "Faqat kartografik metod"}, {"text": "Faqat ma’ruza"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e4314b57-4dcd-550e-a432-9494df0b1803', '{"type": "single", "correct_index": 1, "correct_text": "Kuzatish va statistik metod"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2ae77df0-0051-51f3-b681-d66e6e50d4c8', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'easy', 'bilish', 'GAT — joylashuvga bog‘liq ma’lumotlarni yig‘ish, saqlash va tahlil qilish tizimi.
B) Bu meteorologiya vazifasi.
C) GAT ma’lumotlardan foydalanadi, ro‘yxat o‘tkazmaydi.
D) GAT raqamli tahlil vositasi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2ae77df0-0051-51f3-b681-d66e6e50d4c8', 'uz', 'Geografik axborot tizimlarining (GAT) asosiy xususiyati qaysi?', '[{"text": "Raqamli xarita qatlamlarini ustma-ust qo‘yib, hududiy tahlil qilish imkoniyati"}, {"text": "Faqat ob-havoni bashorat qilish"}, {"text": "Faqat aholini ro‘yxatga olish"}, {"text": "Faqat qog‘oz xaritalarni chop etish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2ae77df0-0051-51f3-b681-d66e6e50d4c8', '{"type": "single", "correct_index": 0, "correct_text": "Raqamli xarita qatlamlarini ustma-ust qo‘yib, hududiy tahlil qilish imkoniyati"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8bb5edcb-96e5-575d-96e8-08203f331b3b', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Kun-tun tengligida h = 90 − φ → φ = 90 − 48 = 42°.
A) 22-dekabr uchun formula ishlatilgan.
B) 22-iyun uchun formula ishlatilgan.
C) Balandlik kenglik bilan adashtirilgan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8bb5edcb-96e5-575d-96e8-08203f331b3b', 'uz', 'Qaysi kenglikda 21-martda tush paytida Quyosh balandligi 48° bo‘ladi?', '[{"text": "65,5° sh.k."}, {"text": "18,5° sh.k."}, {"text": "48° sh.k."}, {"text": "42° sh.k. (yoki j.k.)"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8bb5edcb-96e5-575d-96e8-08203f331b3b', '{"type": "single", "correct_index": 3, "correct_text": "42° sh.k. (yoki j.k.)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('6a35d0f2-3022-5196-88bb-28b36dc2cddc', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Ko‘ndalang to‘lqinlar suyuqlikda tarqalmaydi — tashqi yadro suyuq.
A) Yadro zich moddadan iborat.
B) S-to‘lqinlar qattiq jismlarda tarqaladi.
C) Granit yer po‘stiga xos.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('6a35d0f2-3022-5196-88bb-28b36dc2cddc', 'uz', 'Seysmik to‘lqinlar tahlili ko‘rsatadiki, ko‘ndalang (S) to‘lqinlar Yerning tashqi yadrosidan o‘tmaydi. Bu nimani bildiradi?', '[{"text": "Tashqi yadro bo‘shliq"}, {"text": "Tashqi yadro qattiq va sovuq"}, {"text": "Tashqi yadro granitdan iborat"}, {"text": "Tashqi yadro suyuq holatda"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('6a35d0f2-3022-5196-88bb-28b36dc2cddc', '{"type": "single", "correct_index": 3, "correct_text": "Tashqi yadro suyuq holatda"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('cc056dd1-e27e-5e23-9c22-325d50af5e82', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'medium', 'qo‘llash', 'Daryo, muzlik, yer osti suvi, botqoq.
B) Yer osti suvi g‘ovaklarda.
C) Muzlik — muz massasi; jinslardagi suv — yer osti suvi.
D) Daryo — o‘zandagi oqim; botqoq — namlangan yer.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('cc056dd1-e27e-5e23-9c22-325d50af5e82', 'uz', 'Suv ob’yektini uning tavsifi bilan moslashtiring.
1) daryo  2) muzlik  3) yer osti suvi  4) botqoq
a) ortiqcha namlangan, torf to‘planadigan yer  b) o‘zan bo‘ylab doimiy oqadigan suv  c) tog‘ jinslari g‘ovaklaridagi suv  d) qor to‘planib zichlashgan, sekin harakatlanuvchi muz massasi', '[{"text": "1–b, 2–d, 3–c, 4–a"}, {"text": "1–b, 2–d, 3–a, 4–c"}, {"text": "1–b, 2–c, 3–d, 4–a"}, {"text": "1–a, 2–d, 3–c, 4–b"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('cc056dd1-e27e-5e23-9c22-325d50af5e82', '{"type": "single", "correct_index": 0, "correct_text": "1–b, 2–d, 3–c, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1ede25a4-0bf2-59ce-8108-84c8b6ee9894', '0c7e57a7-0000-4000-8000-000000000003', 'S1', 'M1', 'multiple_choice', 'hard', 'mulohaza', 'Issiqlik va namlik kenglik bo‘yicha o‘zgarib, zonalarni belgilaydi.
A) Tabiat zonalari tabiiy omillarga bog‘liq.
B) Oqimlar zonallikni buzadi (azonal omil).
D) Bu balandlik mintaqalanishi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1ede25a4-0bf2-59ce-8108-84c8b6ee9894', 'uz', 'Ekvatordan qutbga qarab tabiat zonalari almashinuvining asosiy sababi nima?', '[{"text": "Aholi zichligi"}, {"text": "Okean oqimlarining yo‘nalishi"}, {"text": "Quyosh radiatsiyasi (issiqlik) va namlik nisbatining kenglik bo‘yicha o‘zgarishi"}, {"text": "Tog‘larning balandligi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1ede25a4-0bf2-59ce-8108-84c8b6ee9894', '{"type": "single", "correct_index": 2, "correct_text": "Quyosh radiatsiyasi (issiqlik) va namlik nisbatining kenglik bo‘yicha o‘zgarishi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b1e069f8-94c5-5aa0-b610-14acfc655db4', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'easy', 'bilish', 'R-05 da 3 — Afrika, Osiyo va Avstraliya orasidagi Hind okeani.
A) 4 raqami.
C) 1 raqami.
D) 2 raqami.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b1e069f8-94c5-5aa0-b610-14acfc655db4', 'uz', 'R-05 kontur xaritada 3 raqami bilan belgilangan okean qaysi?', '[{"text": "Shimoliy Muz okeani"}, {"text": "Hind okeani"}, {"text": "Tinch okeani"}, {"text": "Atlantika okeani"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b1e069f8-94c5-5aa0-b610-14acfc655db4', '{"type": "single", "correct_index": 1, "correct_text": "Hind okeani"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('0d1bea15-546d-57d0-83f2-164a480f00d6', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Oqimlar qirg‘oq suvlari haroratini belgilaydi.
A) Chuqurlik yuza haroratini asosan belgilamaydi.
B) Vulqonlar okean haroratini belgilamaydi.
C) Bir kenglikda radiatsiya bir xil.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('0d1bea15-546d-57d0-83f2-164a480f00d6', 'uz', 'Bir xil kenglikda Afrikaning g‘arbiy qirg‘og‘idagi suv harorati sharqiy qirg‘oqqa qaraganda past. Sababi nima?', '[{"text": "G‘arbiy qirg‘oq chuqurroq"}, {"text": "Sharqiy qirg‘oqda vulqonlar ko‘p"}, {"text": "G‘arbiy qirg‘oqqa Quyosh kam tushadi"}, {"text": "G‘arbiy qirg‘oq bo‘ylab sovuq (Bengela, Kanar), sharqiy qirg‘oq bo‘ylab iliq oqimlar o‘tadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('0d1bea15-546d-57d0-83f2-164a480f00d6', '{"type": "single", "correct_index": 3, "correct_text": "G‘arbiy qirg‘oq bo‘ylab sovuq (Bengela, Kanar), sharqiy qirg‘oq bo‘ylab iliq oqimlar o‘tadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4f1d4184-c487-5696-b328-1c96fe86c098', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Quruq iqlim — vaqtinchalik daryolar.
A) Avstraliya tropik va subtropik kengliklarda.
B) Artezian havzalari bor.
D) Daryolar okeanga quyiladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4f1d4184-c487-5696-b328-1c96fe86c098', 'uz', 'Avstraliyaning ichki qismida daryolar yilning katta qismida qurib qoladi (kriklar). Buning sababi nima?', '[{"text": "Materik qutb doirasida"}, {"text": "Yer osti suvlari umuman yo‘q"}, {"text": "Yog‘in kam va notekis, bug‘lanish juda yuqori"}, {"text": "Daryolar okeandan to‘yinadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4f1d4184-c487-5696-b328-1c96fe86c098', '{"type": "single", "correct_index": 2, "correct_text": "Yog‘in kam va notekis, bug‘lanish juda yuqori"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('4fb3a85d-aefd-5b51-b26a-31eb488d6f46', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Tayga — Sibir/Kanada; savanna — Sharqiy Afrika; selva — Amazonka; tundra — Arktika.
B) Tayga — Sibir va Kanada, tundra — Arktika qirg‘oqlari.
C) Savanna — Sharqiy Afrika, nam o‘rmon — Amazonka.
D) Ekvatorial o‘rmon Arktikada bo‘lmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('4fb3a85d-aefd-5b51-b26a-31eb488d6f46', 'uz', 'Tabiat zonasini uning tipik misoli bilan moslashtiring.
1) tayga  2) savanna  3) ekvatorial nam o‘rmon  4) tundra
a) Amazonka pasttekisligi  b) Sharqiy Afrika yassitog‘ligi  c) Sibir va Kanada  d) Arktika qirg‘oqlari', '[{"text": "1–c, 2–b, 3–a, 4–d"}, {"text": "1–d, 2–b, 3–a, 4–c"}, {"text": "1–c, 2–a, 3–b, 4–d"}, {"text": "1–c, 2–b, 3–d, 4–a"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('4fb3a85d-aefd-5b51-b26a-31eb488d6f46', '{"type": "single", "correct_index": 0, "correct_text": "1–c, 2–b, 3–a, 4–d"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('8daf29fd-d622-5281-9fbd-6fb10fa8e7c8', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'medium', 'qo‘llash', 'Himolay — sovuq havoga to‘siq va musson yog‘inlarini kuchaytiruvchi omil.
B) Himolay aksincha, sovuqdan himoya qiladi.
C) Tog‘lar okean oqimlariga ta’sir qilmaydi.
D) Himolay — kuchli iqlim to‘sig‘i.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('8daf29fd-d622-5281-9fbd-6fb10fa8e7c8', 'uz', 'Hindiston yarimorolining shimolidagi Himolay tog‘lari mamlakat iqlimiga qanday ta’sir qiladi?', '[{"text": "Qishda shimoldan keladigan sovuq havoni to‘sadi va yozgi musson namini ushlab qoladi"}, {"text": "Iqlimni sovuqlashtiradi va qurg‘oqchil qiladi"}, {"text": "Okean oqimlarini o‘zgartiradi"}, {"text": "Ta’sir qilmaydi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('8daf29fd-d622-5281-9fbd-6fb10fa8e7c8', '{"type": "single", "correct_index": 0, "correct_text": "Qishda shimoldan keladigan sovuq havoni to‘sadi va yozgi musson namini ushlab qoladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('ee6e0d4e-716b-5023-8abb-35cb23ab3bc7', '0c7e57a7-0000-4000-8000-000000000003', 'S2', 'M2', 'multiple_choice', 'hard', 'mulohaza', 'Qirg‘oqlar va geologik tuzilmalar mosligi — materiklar siljishi (plitalar tektonikasi) dalili.
A) Qirg‘oqlar mosligi va qazilmalar bunga zid.
C) Iqlim o‘xshashligi qirg‘oq shaklini tushuntirmaydi.
D) Bu qirg‘oqlar mosligini tushuntirmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('ee6e0d4e-716b-5023-8abb-35cb23ab3bc7', 'uz', 'Afrika va Janubiy Amerika qirg‘oq chiziqlarining shakli bir-biriga mos kelishi qaysi g‘oyani qo‘llab-quvvatlaydi?', '[{"text": "Materiklar har doim hozirgi joyida bo‘lgan"}, {"text": "Materiklar bir vaqtlar yagona (Gondvana) bo‘lib, keyin plitalar harakati bilan ajralgan"}, {"text": "Ikkalasi bir xil iqlimda"}, {"text": "Okean sathi o‘zgarmagan"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('ee6e0d4e-716b-5023-8abb-35cb23ab3bc7', '{"type": "single", "correct_index": 1, "correct_text": "Materiklar bir vaqtlar yagona (Gondvana) bo‘lib, keyin plitalar harakati bilan ajralgan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('40e2bfde-e881-5726-8acd-77a4b7ed906a', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'easy', 'bilish', 'Mingbuloq botig‘i (≈ −12 m) — Qizilqumda, Navoiy viloyati hududida.
A) Ustyurtda ham pastqamliklar bor, lekin Mingbuloq Qizilqumda.
B) Bu janubiy vodiy.
C) Vodiy dengiz sathidan ancha baland.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('40e2bfde-e881-5726-8acd-77a4b7ed906a', 'uz', 'O‘zbekistonning eng past nuqtasi — Mingbuloq botig‘i qaysi hududda joylashgan?', '[{"text": "Ustyurt platosida"}, {"text": "Surxondaryo vodiysida"}, {"text": "Farg‘ona vodiysida"}, {"text": "Qizilqum cho‘lida"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('40e2bfde-e881-5726-8acd-77a4b7ed906a', '{"type": "single", "correct_index": 3, "correct_text": "Qizilqum cho‘lida"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1d9a6f43-898c-542e-b2f7-458c3baa92f1', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Tog‘lar oldida havo ko‘tarilishi yog‘inni oshiradi.
A) Nukus shimolroqda joylashgan.
C) Ikkala shahar ham okeandan juda uzoq.
D) Musson O‘zbekistonga xos emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1d9a6f43-898c-542e-b2f7-458c3baa92f1', 'uz', 'Nima uchun Toshkentda yillik yog‘in (≈ 458 mm) Nukusdagidan (≈ 104 mm) to‘rt baravarcha ko‘p?', '[{"text": "Toshkent shimolroqda"}, {"text": "Toshkent tog‘oldi hududida — g‘arbiy nam havo tog‘larga yaqinlashib ko‘tariladi va yog‘in beradi"}, {"text": "Toshkent okeanga yaqin"}, {"text": "Nukusda doim musson esadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1d9a6f43-898c-542e-b2f7-458c3baa92f1', '{"type": "single", "correct_index": 1, "correct_text": "Toshkent tog‘oldi hududida — g‘arbiy nam havo tog‘larga yaqinlashib ko‘tariladi va yog‘in beradi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('9d35f8d8-ec80-5bff-a91a-d3fea4e5f0b7', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Norin+Qoradaryo → Farg‘ona vodiysi → Chordara → Kichik Orol.
A) Chordara Orolga yetmasdan oldin.
B) Farg‘ona vodiysi Chordaradan oldin.
C) Daryo Norin va Qoradaryo qo‘shilishidan boshlanadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('9d35f8d8-ec80-5bff-a91a-d3fea4e5f0b7', 'uz', 'Sirdaryo suvining manbadan quyilish joyiga tomon yo‘lini tartiblang.
1) Chordara suv ombori  2) Norin va Qoradaryoning qo‘shilishi  3) Farg‘ona vodiysi  4) Orol dengizining shimoliy qismi', '[{"text": "2, 3, 4, 1"}, {"text": "2, 1, 3, 4"}, {"text": "3, 2, 1, 4"}, {"text": "2, 3, 1, 4"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('9d35f8d8-ec80-5bff-a91a-d3fea4e5f0b7', '{"type": "single", "correct_index": 3, "correct_text": "2, 3, 1, 4"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('264fc2ef-1011-5efe-975c-7357ddef467d', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'medium', 'qo‘llash', 'Delta, to‘qay, sho‘rlanish va Orol ta’siri — Quyi Amudaryo.
B) Tog‘lararo botiq, Orolga uzoq.
C) Tog‘oldi hududi.
D) Janubiy vodiy.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('264fc2ef-1011-5efe-975c-7357ddef467d', 'uz', 'Tavsif: «Amudaryoning quyi oqimidagi delta tekisligi; to‘qaylar, sholi va paxta; yer osti suvi yaqin, tuproq sho‘rlanishga moyil; Orol dengizi qurishining ta’siri kuchli». Bu qaysi okrug?', '[{"text": "Quyi Amudaryo"}, {"text": "Farg‘ona"}, {"text": "Toshkent"}, {"text": "Surxondaryo"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('264fc2ef-1011-5efe-975c-7357ddef467d', '{"type": "single", "correct_index": 0, "correct_text": "Quyi Amudaryo"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d2568b2b-b080-5af7-b8f1-fadd00b3dcef', '0c7e57a7-0000-4000-8000-000000000003', 'S3', 'M3', 'multiple_choice', 'hard', 'mulohaza', 'Suvni tejash — quyi oqim ekotizimlari uchun asosiy zaxira.
A) Sug‘orish muzliklarga ta’sir qilmaydi.
B) Tejash suvni ko‘paytiradi.
D) Iqlim tez o‘zgarmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d2568b2b-b080-5af7-b8f1-fadd00b3dcef', 'uz', 'Agar Sirdaryo va Amudaryo havzasida suvni tejovchi sug‘orish keng joriy etilsa, eng ehtimolli ijobiy oqibat qaysi?', '[{"text": "Tog‘ muzliklari tez o‘sadi"}, {"text": "Daryolarning suvi butunlay yo‘qoladi"}, {"text": "Daryolarning quyi oqimiga va Orolbo‘yiga ko‘proq suv yetadi, sho‘rlanish kamayadi"}, {"text": "Yog‘in miqdori darhol 2 baravar oshadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d2568b2b-b080-5af7-b8f1-fadd00b3dcef', '{"type": "single", "correct_index": 2, "correct_text": "Daryolarning quyi oqimiga va Orolbo‘yiga ko‘proq suv yetadi, sho‘rlanish kamayadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7633ae2b-741b-5302-b9e7-e546653327e3', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'easy', 'bilish', 'R-04 da 12 — Farg‘ona vodiysining shimolidagi Namangan viloyati.
A) 13 raqami.
B) 10 raqami.
D) 14 raqami.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7633ae2b-741b-5302-b9e7-e546653327e3', 'uz', 'R-04 kontur xaritada 12 raqami bilan belgilangan viloyat qaysi?', '[{"text": "Andijon viloyati"}, {"text": "Toshkent viloyati"}, {"text": "Namangan viloyati"}, {"text": "Farg‘ona viloyati"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7633ae2b-741b-5302-b9e7-e546653327e3', '{"type": "single", "correct_index": 2, "correct_text": "Namangan viloyati"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('f4d0fa3e-a2e1-56c7-b6fc-67b19857174e', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Rangli metallurgiya ruda konlari yonida joylashadi.
A) Metallurgiyaga aloqasi yo‘q.
C) Port yo‘q.
D) Joylashuv omili emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('f4d0fa3e-a2e1-56c7-b6fc-67b19857174e', 'uz', 'Olmaliq kon-metallurgiya kombinati qaysi omil tufayli aynan Olmaliq shahri yonida qurilgan?', '[{"text": "Paxta xomashyosiga yaqinlik"}, {"text": "Qalmoqqir, Qo‘rg‘oshinkon kabi mis va polimetall ruda konlariga yaqinlik"}, {"text": "Dengiz portiga yaqinlik"}, {"text": "Turistik markazga yaqinlik"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('f4d0fa3e-a2e1-56c7-b6fc-67b19857174e', '{"type": "single", "correct_index": 1, "correct_text": "Qalmoqqir, Qo‘rg‘oshinkon kabi mis va polimetall ruda konlariga yaqinlik"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('0d86710e-d58c-5b30-b7f2-eb695d47a597', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Adirlarda bahorgi yog‘in lalmikor ekinlarga yetarli.
A) Sholi ko‘p sug‘orishni talab qiladi.
C) O‘zbekistonda yo‘q.
D) Adirlar eng issiq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('0d86710e-d58c-5b30-b7f2-eb695d47a597', 'uz', 'Adirlarda (tog‘oldi qirlari) qaysi dehqonchilik turi keng tarqalgan va nima sababdan?', '[{"text": "Sholikorlik — suv ko‘p"}, {"text": "Lalmikor g‘allachilik — yog‘in tekislikka nisbatan ko‘p, sug‘orish imkoni cheklangan"}, {"text": "Bug‘u chorvachiligi"}, {"text": "Subtropik ekinlar — eng issiq hudud"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('0d86710e-d58c-5b30-b7f2-eb695d47a597', '{"type": "single", "correct_index": 1, "correct_text": "Lalmikor g‘allachilik — yog‘in tekislikka nisbatan ko‘p, sug‘orish imkoni cheklangan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('47091f29-5ce8-58ca-b075-916c494850c9', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'medium', 'qo‘llash', 'Har bir rayonning tabiiy-xo‘jalik xususiyatidan kelib chiqqan muammo.
A) Orol muammosi — Quyi Amudaryo; Mirzacho‘lda sho‘rlanish.
B) Farg‘ona — yer tanqisligi; Toshkent — sanoat ifloslanishi.
D) Mirzacho‘l — sho‘rlanish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('47091f29-5ce8-58ca-b075-916c494850c9', 'uz', 'Iqtisodiy rayonni uning asosiy muammosi bilan moslashtiring.
1) Quyi Amudaryo  2) Farg‘ona  3) Mirzacho‘l  4) Toshkent
a) sanoat va transportdan havo ifloslanishi, shahar o‘sishi  b) Orol bo‘yi ekologik vaziyati, suv taqchilligi  c) yer resurslari tanqisligi va aholi zichligining juda yuqoriligi  d) sug‘oriladigan yerlarda sho‘rlanish', '[{"text": "1–d, 2–c, 3–b, 4–a"}, {"text": "1–b, 2–a, 3–d, 4–c"}, {"text": "1–b, 2–c, 3–d, 4–a"}, {"text": "1–b, 2–c, 3–a, 4–d"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('47091f29-5ce8-58ca-b075-916c494850c9', '{"type": "single", "correct_index": 2, "correct_text": "1–b, 2–c, 3–d, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('181a4c84-aa7d-55c0-9572-9ea4a11c6a3b', '0c7e57a7-0000-4000-8000-000000000003', 'S4', 'M4', 'multiple_choice', 'hard', 'mulohaza', 'Katta hajmli xomashyo bilan ishlovchi korxonalar kon yonida quriladi.
B) Juda quruq.
C) Aholi siyrak.
D) Iste’molchi asosan boshqa hududlarda va eksportda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('181a4c84-aa7d-55c0-9572-9ea4a11c6a3b', 'uz', 'Nima uchun Ustyurt gaz-kimyo majmuasi Qoraqalpog‘istonning olis cho‘l hududida qurilgan?', '[{"text": "Surgil gaz koniga (xomashyo manbaiga) yaqinlik muhim, chunki xomashyo hajmi katta"}, {"text": "Hududda sernam iqlim"}, {"text": "Qoraqalpog‘istonda aholi zichligi eng yuqori"}, {"text": "Hududda iste’molchi bozori eng katta"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('181a4c84-aa7d-55c0-9572-9ea4a11c6a3b', '{"type": "single", "correct_index": 0, "correct_text": "Surgil gaz koniga (xomashyo manbaiga) yaqinlik muhim, chunki xomashyo hajmi katta"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3997ad8a-2b2b-5b69-808e-c852815a06fa', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'easy', 'bilish', 'Ummonda monarx hokimiyati konstitutsiya bilan sezilarli cheklanmagan.
A) Konstitutsion monarxiya.
B) Konstitutsion monarxiya.
C) Konstitutsion monarxiya.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3997ad8a-2b2b-5b69-808e-c852815a06fa', 'uz', 'Qaysi davlat mutlaq monarxiya hisoblanadi?', '[{"text": "Shvetsiya"}, {"text": "Buyuk Britaniya"}, {"text": "Ispaniya"}, {"text": "Ummon"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3997ad8a-2b2b-5b69-808e-c852815a06fa', '{"type": "single", "correct_index": 3, "correct_text": "Ummon"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b7253bc9-6683-5fb1-b45d-23e6b4643ffd', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Yoqilg‘i konlari cho‘kindi qatlamlarda to‘planadi.
A) Qalqonlarda rudali konlar.
C) Bog‘liq emas.
D) Vulkanizm neft hosil bo‘lishining sababi emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b7253bc9-6683-5fb1-b45d-23e6b4643ffd', 'uz', 'Nima uchun Fors qo‘ltig‘i hududi neft va gazga juda boy?', '[{"text": "Qadimgi kristall qalqon hududi"}, {"text": "Qalin cho‘kindi jinslar qatlami bo‘lgan platforma va shelf hududi"}, {"text": "Muzliklar to‘plangan hudud"}, {"text": "Faol vulqonlar zonasi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b7253bc9-6683-5fb1-b45d-23e6b4643ffd', '{"type": "single", "correct_index": 1, "correct_text": "Qalin cho‘kindi jinslar qatlami bo‘lgan platforma va shelf hududi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('18c9f58e-522c-5bc7-b957-b6d851d38792', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Hindiston, Xitoy, AQSH, Misr tavsiflari.
A) 2023-yildan aholi bo‘yicha birinchi — Hindiston.
B) Xitoy — po‘lat va elektronika yetakchisi.
D) Misr aholisi Nil bo‘yida, Silikon vodiysi — AQSH.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('18c9f58e-522c-5bc7-b957-b6d851d38792', 'uz', 'Davlatni tavsifi bilan moslashtiring.
1) Hindiston  2) Xitoy  3) AQSH  4) Misr
a) aholisi asosan Nil vodiysi va deltasida  b) dunyoning eng ko‘p aholili davlati (2023-yildan), «yashil inqilob» o‘tkazgan  c) po‘lat va elektronika ishlab chiqarishda yetakchi, aholi bo‘yicha ikkinchi  d) federativ respublika, Silikon vodiysi, megalopolislar', '[{"text": "1–c, 2–b, 3–d, 4–a"}, {"text": "1–b, 2–d, 3–c, 4–a"}, {"text": "1–b, 2–c, 3–d, 4–a"}, {"text": "1–b, 2–c, 3–a, 4–d"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('18c9f58e-522c-5bc7-b957-b6d851d38792', '{"type": "single", "correct_index": 2, "correct_text": "1–b, 2–c, 3–d, 4–a"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('df7cd8f9-9c69-566b-9af1-db4701060e05', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', '(9 − 11) × 60 000 000 : 1000 = −120 000.
A) ‰ o‘rniga % ishlatilgan.
C) Tug‘ilish o‘limdan kam — tabiiy kamayish.
D) 1000 o‘rniga 100 000 ga bo‘lingan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('df7cd8f9-9c69-566b-9af1-db4701060e05', 'uz', 'Aholi soni 60 mln, tug‘ilish 9 ‰, o‘lim 11 ‰. Agar migratsiya bo‘lmasa, 1 yilda aholi qanday o‘zgaradi?', '[{"text": "1,2 mln kishiga kamayadi"}, {"text": "120 ming kishiga kamayadi"}, {"text": "120 ming kishiga ko‘payadi"}, {"text": "1,2 ming kishiga kamayadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('df7cd8f9-9c69-566b-9af1-db4701060e05', '{"type": "single", "correct_index": 1, "correct_text": "120 ming kishiga kamayadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('f32241a5-510b-5184-b7cb-d8527c6d1909', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Suvayshsiz yo‘l Afrika atrofidan o‘tadi — masofa va vaqt keskin oshadi.
A) Panama Amerika qit’asida, Yevropa–Osiyo uchun qisqa emas.
B) Kaspiy okeanga tutashmagan.
D) Juda uzoq va muzli.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('f32241a5-510b-5184-b7cb-d8527c6d1909', 'uz', 'Suvaysh kanali yopilsa, Yevropa va Janubiy Osiyo o‘rtasidagi dengiz yuklari qanday yo‘l bilan tashilishi kerak bo‘ladi?', '[{"text": "Panama kanali orqali"}, {"text": "Kaspiy dengizi orqali"}, {"text": "Afrika atrofidan, Yaxshi Umid burni orqali"}, {"text": "Bering bo‘g‘ozi orqali"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('f32241a5-510b-5184-b7cb-d8527c6d1909', '{"type": "single", "correct_index": 2, "correct_text": "Afrika atrofidan, Yaxshi Umid burni orqali"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('351ce065-eb5d-5c0e-8343-9a4d298e5a7e', '0c7e57a7-0000-4000-8000-000000000003', 'S5', 'M5', 'multiple_choice', 'hard', 'mulohaza', 'Qarish — mehnat resurslari tanqisligi va ijtimoiy xarajatlar o‘sishi.
A) Qarish va past tug‘ilish o‘sishni to‘xtatadi.
C) Ishchi kuchi aksincha, yetishmaydi.
D) Bolalar soni kamaymoqda.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('351ce065-eb5d-5c0e-8343-9a4d298e5a7e', 'uz', 'Yaponiyada aholining qarishi davom etmoqda. Qaysi oqibat iqtisodiy jihatdan eng ehtimolli?', '[{"text": "Aholi soni tez o‘sadi"}, {"text": "Mehnatga layoqatli aholi kamayib, pensiya va sog‘liqni saqlash xarajatlari oshadi"}, {"text": "Ishsizlik keskin oshadi"}, {"text": "Maktablarga ehtiyoj keskin oshadi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('351ce065-eb5d-5c0e-8343-9a4d298e5a7e', '{"type": "single", "correct_index": 1, "correct_text": "Mehnatga layoqatli aholi kamayib, pensiya va sog‘liqni saqlash xarajatlari oshadi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('69920ca5-d1e8-5439-92b9-a47aa2d9c81e', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Ekologik ekspertiza — loyihaning atrof-muhitga ta’sirini baholash.
A) Ekspertiza mavzusi emas.
B) Iqtisodiy hisob alohida.
D) Asosiy maqsad emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('69920ca5-d1e8-5439-92b9-a47aa2d9c81e', 'uz', 'Viloyatda yangi sanoat zonasi uchun joy tanlashda ekologik ekspertiza nimani baholaydi?', '[{"text": "Faqat ishchilar maoshini"}, {"text": "Faqat korxona foydasini"}, {"text": "Korxonaning havo, suv, tuproq va aholi salomatligiga ta’sirini"}, {"text": "Faqat binoning arxitekturasini"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('69920ca5-d1e8-5439-92b9-a47aa2d9c81e', '{"type": "single", "correct_index": 2, "correct_text": "Korxonaning havo, suv, tuproq va aholi salomatligiga ta’sirini"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d3decc27-19eb-5993-9f80-20f69e3b5898', '0c7e57a7-0000-4000-8000-000000000003', 'S6', 'M5', 'multiple_choice', 'medium', 'qo‘llash', 'Ortiqcha foydalanish → qoplam siyraklashishi → eroziya → cho‘llanish.
B) Cho‘l kengayishi — zanjir oxiri.
C) Eroziya qoplam siyraklashgandan keyin.
D) Sabab — inson faoliyati, keyin qoplam siyraklashadi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d3decc27-19eb-5993-9f80-20f69e3b5898', 'uz', 'Cho‘llanish jarayonining zanjirini tartiblang.
1) shamol va suv eroziyasi kuchayadi  2) yaylov va o‘rmonlardan haddan ortiq foydalanish  3) unumdor qatlam yo‘qolib, cho‘l kengayadi  4) o‘simlik qoplami siyraklashadi', '[{"text": "2, 4, 1, 3"}, {"text": "2, 4, 3, 1"}, {"text": "2, 1, 4, 3"}, {"text": "4, 2, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d3decc27-19eb-5993-9f80-20f69e3b5898', '{"type": "single", "correct_index": 0, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('1e3701ec-b708-5e76-bec3-46add073a857', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '5 × 0,5 = 2,5 km; 240 − 180 = 60°.
B) 360 dan ayirilgan.
C) 1 sm = 0,5 km.
D) 360° dan oshgan — 180 ayiriladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('1e3701ec-b708-5e76-bec3-46add073a857', 'uz', 'R-14 sxemada (masshtab 1 : 50 000) O dan C nuqtagacha 5 sm, azimut 240°. Joydagi masofa va C dan O ga azimut qancha?', '[{"text": "2,5 km; 60°"}, {"text": "2,5 km; 120°"}, {"text": "25 km; 60°"}, {"text": "2,5 km; 420°"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('1e3701ec-b708-5e76-bec3-46add073a857', '{"type": "single", "correct_index": 0, "correct_text": "2,5 km; 60°"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('65fea4a2-baf8-5253-81b4-b9048438deaf', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '(2400 − 1800) : 120 = 5 m/km = 500 sm/km.
A) Bir xona kam.
B) Balandliklar qo‘shilgan.
C) m ni sm ga aylantirish unutilgan (5 m/km = 500 sm/km).', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('65fea4a2-baf8-5253-81b4-b9048438deaf', 'uz', 'Daryo 2400 m balandlikdan boshlanib, 1800 m balandlikda boshqa daryoga quyiladi; uzunligi 120 km. Nishablik necha sm/km?', '[{"text": "50 sm/km"}, {"text": "3500 sm/km"}, {"text": "5 sm/km"}, {"text": "500 sm/km"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('65fea4a2-baf8-5253-81b4-b9048438deaf', '{"type": "single", "correct_index": 3, "correct_text": "500 sm/km"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7d3689ca-c0c3-5a01-baa6-1a4f22e8d45e', '0c7e57a7-0000-4000-8000-000000000003', 'S7', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'A: 300, B: 150 kishi/km² → 2 marta.
A) Nisbat teskari.
C) Zichliklar ayirilgan.
D) Faqat aholi soni solishtirilgan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7d3689ca-c0c3-5a01-baa6-1a4f22e8d45e', 'uz', 'Ikki tumanni taqqoslang: A — 180 000 kishi, 600 km²; B — 210 000 kishi, 1 400 km². A tumanning zichligi B nikidan necha marta katta?', '[{"text": "0,5 marta"}, {"text": "2 marta"}, {"text": "150 marta"}, {"text": "1,17 marta"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7d3689ca-c0c3-5a01-baa6-1a4f22e8d45e', '{"type": "single", "correct_index": 1, "correct_text": "2 marta"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('3183efa9-48e6-5d9d-9a9d-d5da0a3d8eb0', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', 'Yanvar −3,7, fevral −1,4, dekabr −2,0 °C.
B) Fevral (−1,4 °C) va dekabr (−2,0 °C) ham manfiy.
C) Yanvar −3,7 °C.
D) Noyabr (+3,6 °C) va mart (+6,4 °C) musbat.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('3183efa9-48e6-5d9d-9a9d-d5da0a3d8eb0', 'uz', 'R-02 klimatogrammasi (Nukus) bo‘yicha qaysi oylarda o‘rtacha harorat 0 °C dan past?', '[{"text": "Yanvar, fevral, dekabr"}, {"text": "Faqat yanvar"}, {"text": "Hech qaysi oyda"}, {"text": "Noyabr–mart"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('3183efa9-48e6-5d9d-9a9d-d5da0a3d8eb0', '{"type": "single", "correct_index": 0, "correct_text": "Yanvar, fevral, dekabr"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('55668094-11ad-5d80-ac29-12446d8b9574', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'medium', 'qo‘llash', '23,4 − 12,6 = 10,8 ‰.
A) Farq ikkiga bo‘lingan.
B) Qiymatlar qo‘shilgan.
C) Toshkent shahri (+14,2 ‰) bilan adashtirilgan.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('55668094-11ad-5d80-ac29-12446d8b9574', 'uz', 'R-11 diagrammasi (2022, stat.uz) bo‘yicha Surxondaryo va Toshkent viloyati tabiiy o‘sish koeffitsiyentlari farqi qancha?', '[{"text": "5,4 ‰"}, {"text": "36,0 ‰"}, {"text": "9,2 ‰"}, {"text": "10,8 ‰"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('55668094-11ad-5d80-ac29-12446d8b9574', '{"type": "single", "correct_index": 3, "correct_text": "10,8 ‰"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('31fd62a8-a4ea-5853-a4ee-7fb172112cea', '0c7e57a7-0000-4000-8000-000000000003', 'S8', 'M6', 'multiple_choice', 'hard', 'mulohaza', '(34,6 − 28,6) : 10 ≈ 0,6 mln/yil.
A) 10 yilda 6 mln, yiliga ≈ 0,6 mln.
B) Grafik o‘sishni ko‘rsatmoqda.
C) Grafik o‘sish manbaini ko‘rsatmaydi; asosiy manba — tabiiy o‘sish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('31fd62a8-a4ea-5853-a4ee-7fb172112cea', 'uz', 'R-12 grafigi bo‘yicha O‘zbekiston aholisi 2010-yilda ≈ 28,6 mln, 2020-yilda ≈ 34,6 mln. Bu sur’at saqlansa, qaysi xulosa asosli?', '[{"text": "Yillik o‘sish ≈ 6 mln kishi"}, {"text": "Aholi kamaya boshlaydi"}, {"text": "O‘sish faqat migratsiya hisobiga"}, {"text": "Aholining yillik o‘sishi o‘rtacha ≈ 600 ming kishi; maktab, ish o‘rni va uy-joyga talab yuqoriligicha qoladi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('31fd62a8-a4ea-5853-a4ee-7fb172112cea', '{"type": "single", "correct_index": 3, "correct_text": "Aholining yillik o‘sishi o‘rtacha ≈ 600 ming kishi; maktab, ish o‘rni va uy-joyga talab yuqoriligicha qoladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2c92b653-052b-53a1-be67-dc74c6e9ed49', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'easy', 'bilish', 'O‘qish va yangi tajribani sinash — kasbiy o‘sish.
A) Tashkiliy ish.
C) Hamkorlik.
D) Hujjat yuritish.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2c92b653-052b-53a1-be67-dc74c6e9ed49', 'uz', 'Kasb standartida «o‘z-o‘zini rivojlantirish va kasbiy o‘sish» yo‘nalishiga qaysi harakat mos?', '[{"text": "Navbatchilik jadvalini tuzish"}, {"text": "Malaka oshirish kursida o‘qib, yangi metodni darsda sinab ko‘rish"}, {"text": "Ota-onalar majlisini o‘tkazish"}, {"text": "Faqat sinf jurnalini to‘ldirish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2c92b653-052b-53a1-be67-dc74c6e9ed49', '{"type": "single", "correct_index": 1, "correct_text": "Malaka oshirish kursida o‘qib, yangi metodni darsda sinab ko‘rish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('fcdaaa1d-4981-583d-ba19-85db603433fd', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Oldindan ma’lum mezonlar — shaffof va rivojlantiruvchi baholash.
B) Aksincha, xolisroq bo‘ladi.
C) Rubrika baholashni bekor qilmaydi.
D) Rubrika darajalarni farqlaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('fcdaaa1d-4981-583d-ba19-85db603433fd', 'uz', 'O‘qituvchi o‘quvchilarga loyiha boshlanishidan oldin baholash rubrikasini tarqatdi. Bu qarorning asosiy afzalligi nima?', '[{"text": "O‘quvchilar talablarni oldindan bilib, ishini mezonlarga moslay oladi"}, {"text": "Baholash sub’ektiv bo‘ladi"}, {"text": "O‘qituvchi ishni o‘qimasdan baho qo‘yadi"}, {"text": "Barcha o‘quvchi a’lo baho oladi"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('fcdaaa1d-4981-583d-ba19-85db603433fd', '{"type": "single", "correct_index": 0, "correct_text": "O‘quvchilar talablarni oldindan bilib, ishini mezonlarga moslay oladi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('b5e766a7-52bf-581c-bfd0-77801e2b1cf8', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Har bir muammoga mos kasbiy javob.
A) Charchoq sababi sog‘liq yoki oila bilan bog‘liq bo‘lishi mumkin.
B) Kamsitish — zudlik bilan aralashuv; charchoq — ota-ona va shifokor.
D) Yangi dastur — rejalashtirish; uy vazifasi — differensiatsiya.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('b5e766a7-52bf-581c-bfd0-77801e2b1cf8', 'uz', 'Muammoni kasb standartiga mos yechim bilan moslashtiring.
1) o‘quvchi darsda tez-tez charchoq ko‘rsatadi  2) sinfda bir o‘quvchi kamsitilmoqda  3) yangi o‘quv dasturi joriy etildi  4) ko‘p o‘quvchi uy vazifasini tushunmayapti
a) metodik birlashmada dasturni o‘rganib, rejani yangilash  b) uy vazifasini differensiatsiya qilib, namunaviy yechim berish  c) ota-ona va maktab shifokori bilan muloqot  d) zudlik bilan aralashib, xavfsiz muhit choralarini ko‘rish', '[{"text": "1–a, 2–d, 3–c, 4–b"}, {"text": "1–d, 2–c, 3–a, 4–b"}, {"text": "1–c, 2–d, 3–a, 4–b"}, {"text": "1–c, 2–d, 3–b, 4–a"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('b5e766a7-52bf-581c-bfd0-77801e2b1cf8', '{"type": "single", "correct_index": 2, "correct_text": "1–c, 2–d, 3–a, 4–b"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('2a6e6615-e261-51d6-b4d4-62c7a6b0c30d', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Qadriyatlarni shakllantiruvchi faoliyat — tarbiyaviy ish.
A) O‘qituvchining kasbiy o‘sishi emas.
B) Natijani qayd etish emas.
C) Hujjat bilan bog‘liq emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('2a6e6615-e261-51d6-b4d4-62c7a6b0c30d', 'uz', 'Sinf soatida o‘qituvchi «Suvni tejaylik» mavzusida o‘quvchilar bilan uy xo‘jaligidagi suv sarfini hisoblab, tejash rejasini tuzdi. Bu kasb standartining qaysi yo‘nalishi?', '[{"text": "O‘z-o‘zini rivojlantirish"}, {"text": "Summativ baholash"}, {"text": "Sinf hujjatlarini yuritish"}, {"text": "Tarbiyaviy faoliyatni tashkil etish (ekologik tarbiya)"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('2a6e6615-e261-51d6-b4d4-62c7a6b0c30d', '{"type": "single", "correct_index": 3, "correct_text": "Tarbiyaviy faoliyatni tashkil etish (ekologik tarbiya)"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('303104fb-0c67-5ea3-ac73-16598c1e0ec4', '0c7e57a7-0000-4000-8000-000000000003', 'S9', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Aniq xato va keyingi qadamni ko‘rsatuvchi izoh.
A) Nima qilish kerakligi ko‘rsatilmagan.
B) Rivojlantiruvchi emas.
C) Qayta aloqa yo‘q.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('303104fb-0c67-5ea3-ac73-16598c1e0ec4', 'uz', 'O‘quvchi kontur xaritada 10 ta ob’yektdan 6 tasini to‘g‘ri belgiladi. Qaysi qayta aloqa eng samarali?', '[{"text": "«6 ball, keyingi safar yaxshiroq bo‘lsin»"}, {"text": "«Yomon natija»"}, {"text": "Hech qanday izoh bermaslik"}, {"text": "«6 ta ob’yekt to‘g‘ri; daryolarni belgilashda irmoq va asosiy daryoni adashtirgansan — atlasdagi Amudaryo havzasini yana bir bor ko‘rib chiq»"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('303104fb-0c67-5ea3-ac73-16598c1e0ec4', '{"type": "single", "correct_index": 3, "correct_text": "«6 ta ob’yekt to‘g‘ri; daryolarni belgilashda irmoq va asosiy daryoni adashtirgansan — atlasdagi Amudaryo havzasini yana bir bor ko‘rib chiq»"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('0bcb0177-ad53-579b-a502-777880a4d7b5', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Nazorat darsi — bilimni tekshirish.
B) Noan’anaviy shakl.
C) Bir necha vazifani birlashtiradi.
D) Asosiy maqsad yangi mavzu.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('0bcb0177-ad53-579b-a502-777880a4d7b5', 'uz', 'Bilim va ko‘nikmalarni tekshirish va baholashga bag‘ishlangan dars qanday ataladi?', '[{"text": "Nazorat darsi"}, {"text": "Dars-sayohat"}, {"text": "Aralash dars"}, {"text": "Yangi bilim beruvchi dars"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('0bcb0177-ad53-579b-a502-777880a4d7b5', '{"type": "single", "correct_index": 0, "correct_text": "Nazorat darsi"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('d8986152-2857-5310-942a-775eb92cb6db', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'easy', 'bilish', 'Takt — muloqotdagi nazokat va me’yor.
A) Bu bilim.
B) Takt mutanosib munosabat.
D) Bu temp.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('d8986152-2857-5310-942a-775eb92cb6db', 'uz', 'Pedagogik takt nima?', '[{"text": "Darslikni yod bilish"}, {"text": "Faqat qattiqqo‘llik"}, {"text": "O‘quvchiga munosabatda vaziyatga mos me’yor, odob va hurmatni saqlash mahorati"}, {"text": "Darsni tez o‘tish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('d8986152-2857-5310-942a-775eb92cb6db', '{"type": "single", "correct_index": 2, "correct_text": "O‘quvchiga munosabatda vaziyatga mos me’yor, odob va hurmatni saqlash mahorati"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('991bedef-9c20-57f2-806d-d02142701fe7', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'O‘yin elementlari bilan takrorlash — o‘yinli ta’lim.
A) Mahsulot yaratilmaydi.
B) Muammoli vaziyat yo‘q.
C) Gap maxsus ehtiyojlar haqida emas.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('991bedef-9c20-57f2-806d-d02142701fe7', 'uz', 'O‘qituvchi «Kim tezroq?» viktorinasi orqali materiklar mavzusini takrorlatdi. Bu qaysi texnologiya?', '[{"text": "Loyiha ta’limi"}, {"text": "Muammoli ta’lim"}, {"text": "Inklyuziv ta’lim"}, {"text": "O‘yinli ta’lim"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('991bedef-9c20-57f2-806d-d02142701fe7', '{"type": "single", "correct_index": 3, "correct_text": "O‘yinli ta’lim"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('289fa925-01ce-55ef-8662-b8fcda5d7a44', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Muammo → gipoteza → tekshirish → xulosa.
A) Tekshiruvdan oldin gipoteza kerak.
C) Xulosa tekshiruvdan keyin.
D) Avval muammo qo‘yiladi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('289fa925-01ce-55ef-8662-b8fcda5d7a44', 'uz', 'Muammoli ta’lim bosqichlarini tartiblang.
1) gipotezalarni tekshirish  2) muammoli vaziyat yaratish  3) xulosa chiqarish  4) gipotezalar ilgari surish', '[{"text": "2, 1, 4, 3"}, {"text": "2, 4, 1, 3"}, {"text": "2, 4, 3, 1"}, {"text": "4, 2, 1, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('289fa925-01ce-55ef-8662-b8fcda5d7a44', '{"type": "single", "correct_index": 1, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('408ee383-5a5c-5fda-8bb4-217f58afec8f', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Ijobiy xulqni e’tirof etish — rag‘batlantirish.
B) Pedagogik jihatdan noto‘g‘ri.
C) So‘z orqali ta’sir.
D) Salbiy ta’sir.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('408ee383-5a5c-5fda-8bb4-217f58afec8f', 'uz', 'O‘qituvchi ekologik aksiyada eng faol qatnashgan o‘quvchilarni maktab yig‘ilishida taqdirladi. Bu qaysi tarbiya metodi?', '[{"text": "Rag‘batlantirish"}, {"text": "Majburlash"}, {"text": "Ishontirish"}, {"text": "Jazolash"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('408ee383-5a5c-5fda-8bb4-217f58afec8f', '{"type": "single", "correct_index": 0, "correct_text": "Rag‘batlantirish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('cdd79b3d-10ad-506e-833f-2ba46017180d', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Umumiy maqsad jamoani birlashtiradi.
A) Sinf muhiti yomonlashadi.
B) Ziddiyat kuchayadi.
D) Muammoni hal qilmaydi.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('cdd79b3d-10ad-506e-833f-2ba46017180d', 'uz', 'Sinfda ikki guruh o‘rtasida doimiy ziddiyat bor. Sinf rahbarining eng samarali strategiyasi qaysi?', '[{"text": "Ziddiyatni e’tiborsiz qoldirish"}, {"text": "Faqat bir guruhni qo‘llab-quvvatlash"}, {"text": "Ikkala guruh vakillarini umumiy maqsadli loyihaga birlashtirib, hamkorlikni shakllantirish"}, {"text": "Guruhlarni turli sinflarga ajratish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('cdd79b3d-10ad-506e-833f-2ba46017180d', '{"type": "single", "correct_index": 2, "correct_text": "Ikkala guruh vakillarini umumiy maqsadli loyihaga birlashtirib, hamkorlikni shakllantirish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('dd98ed7d-09f3-5fa7-af85-6b7f8f575e36', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'hard', 'mulohaza', 'Moslashtirish orqali teng ishtirok — inklyuziv ta’lim mohiyati.
A) Ishtirok imkoniyati oshadi.
B) Inklyuziv yondashuvga zid.
D) Yozma ko‘rsatma hammaga foydali.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('dd98ed7d-09f3-5fa7-af85-6b7f8f575e36', 'uz', 'O‘qituvchi inklyuziv sinfda eshitish qobiliyati past o‘quvchi uchun barcha ko‘rsatmalarni yozma ravishda va slaydlarda takrorladi, uni old partaga o‘tqazdi. Bu qarorni qanday baholash mumkin?', '[{"text": "Ahamiyatsiz — hech narsa o‘zgarmaydi"}, {"text": "Noto‘g‘ri — o‘quvchini alohida xonada o‘qitish kerak edi"}, {"text": "To‘g‘ri — o‘quvchi umumiy jarayonda qatnashishi uchun axborotni qulay shaklda taqdim etgan"}, {"text": "Noto‘g‘ri — boshqa o‘quvchilarga zarar"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('dd98ed7d-09f3-5fa7-af85-6b7f8f575e36', '{"type": "single", "correct_index": 2, "correct_text": "To‘g‘ri — o‘quvchi umumiy jarayonda qatnashishi uchun axborotni qulay shaklda taqdim etgan"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('7fda28ab-cbfd-5665-a73b-3c5d361238fa', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Kartografik va statistik ma’lumot bilan guruhli tadqiqot.
A) Faol o‘rganish yo‘q.
C) Tahlil ko‘nikmasi rivojlanmaydi.
D) O‘quvchilar passiv.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('7fda28ab-cbfd-5665-a73b-3c5d361238fa', 'uz', '«O‘zbekiston iqtisodiy rayonlari» mavzusi uchun eng samarali metodik qaror qaysi?', '[{"text": "Mavzuni o‘qituvchi ma’ruzasi bilan tugatish"}, {"text": "Guruhlarga bitta rayonni berib, xarita va statistik jadval asosida tavsif tuzdirish va taqdimot qildirish"}, {"text": "Rayonlar ro‘yxatini yozdirib, uyda yodlatish"}, {"text": "Faqat video ko‘rsatish"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('7fda28ab-cbfd-5665-a73b-3c5d361238fa', '{"type": "single", "correct_index": 1, "correct_text": "Guruhlarga bitta rayonni berib, xarita va statistik jadval asosida tavsif tuzdirish va taqdimot qildirish"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('13b9aa78-a88d-5af0-8e9a-a0f77cc6b504', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Namuna → guruhda → mustaqil → umumlashtirish.
B) Taqqoslash tahlillardan keyin.
C) Avval namuna ko‘rsatiladi.
D) Birgalikda ishlash mustaqil ishdan oldin.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('13b9aa78-a88d-5af0-8e9a-a0f77cc6b504', 'uz', 'Klimatogramma tahlilini o‘rgatish darsining tuzilishini tartiblang.
1) o‘quvchilar o‘z shahri klimatogrammasini mustaqil tahlil qiladi  2) o‘qituvchi Toshkent klimatogrammasini o‘qish algoritmini namoyish etadi  3) natijalar asosida iqlim tiplarini taqqoslash  4) guruhlarda boshqa shahar klimatogrammasini birgalikda tahlil qilish', '[{"text": "2, 4, 1, 3"}, {"text": "2, 4, 3, 1"}, {"text": "4, 2, 1, 3"}, {"text": "2, 1, 4, 3"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('13b9aa78-a88d-5af0-8e9a-a0f77cc6b504', '{"type": "single", "correct_index": 0, "correct_text": "2, 4, 1, 3"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
INSERT INTO public.question_bank (id, course_id, domain, subdomain, question_type, difficulty, cognitive_level, explanation_uz, status)
  VALUES ('e2fe8ec9-733c-5eb0-9c6b-93c92d1d80c6', '0c7e57a7-0000-4000-8000-000000000003', 'S10', 'M7', 'multiple_choice', 'medium', 'qo‘llash', 'Xarita bilimini o‘z hududida amaliy qo‘llash.
A) Ketma-ketlik emas, amaliyot.
C) Asosiy g‘oya — amaliy qo‘llash.
D) Yangi vaziyatda qo‘llash muhim.', 'published')
  ON CONFLICT (id) DO UPDATE SET explanation_uz = EXCLUDED.explanation_uz, domain = EXCLUDED.domain, status = 'published';
INSERT INTO public.question_bank_translations (question_id, locale, question_text, options)
  VALUES ('e2fe8ec9-733c-5eb0-9c6b-93c92d1d80c6', 'uz', 'O‘qituvchi topografik xarita bo‘yicha darsni maktab atrofida joy rejasini (ko‘z bilan chamalab syomka) tuzish bilan yakunladi. Bu qaror qaysi metodik tamoyilni amalga oshiradi?', '[{"text": "Faqat tizimlilik"}, {"text": "Nazariya va amaliyot birligi hamda o‘lkashunoslik"}, {"text": "Faqat ko‘rgazmalilik"}, {"text": "Faqat mustahkamlik"}]'::jsonb)
  ON CONFLICT (question_id, locale) DO UPDATE SET question_text = EXCLUDED.question_text, options = EXCLUDED.options;
INSERT INTO public.question_keys (question_id, key)
  VALUES ('e2fe8ec9-733c-5eb0-9c6b-93c92d1d80c6', '{"type": "single", "correct_index": 1, "correct_text": "Nazariya va amaliyot birligi hamda o‘lkashunoslik"}'::jsonb)
  ON CONFLICT (question_id) DO UPDATE SET key = EXCLUDED.key, updated_at = now();
COMMIT;
