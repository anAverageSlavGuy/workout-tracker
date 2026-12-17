-- Attivazioni muscolari mancanti per gli esercizi aggiunti di recente.
-- Max 3 gruppi per esercizio. Valori EURISTICI (stime per analogia con esercizi simili già mappati),
-- non misure EMG: da validare. Idempotente: non duplica righe esistenti.
-- Eseguire nel SQL Editor di Supabase.

insert into public.exercise_muscles (exercise_id, muscle_group_id, activation_percentage)
select v.exercise_id::uuid, v.muscle_group_id::uuid, v.activation::numeric
from (values
  -- Face pulls (cavi): come rear delt + trapezi  [analogo: Reverse fly]
  ('11fd2c41-07d6-4714-bb27-72f8ea0c1580', '13b8f372-6501-4539-951b-284fef927bc1', 60.00), -- Spalle
  ('11fd2c41-07d6-4714-bb27-72f8ea0c1580', '86e49537-548a-4c0c-bc7c-69dd28e72b41', 50.00), -- Dorso

  -- Pulley presa larga (lat cavi): [analogo: Lat machine]
  ('2081a094-c4a4-4da2-bb21-de0612cced59', '86e49537-548a-4c0c-bc7c-69dd28e72b41', 85.00), -- Dorso
  ('2081a094-c4a4-4da2-bb21-de0612cced59', '89a58787-8d20-4398-a57e-a219ef1c470f', 35.00), -- Bicipiti
  ('2081a094-c4a4-4da2-bb21-de0612cced59', 'c02ce640-3a3b-4e5a-9b5c-e6b228885d80', 15.00), -- Avambracci

  -- Lateral deltoids: [analogo: Alzate laterali]
  ('377ce20a-fc58-45c5-af47-33bf900889d5', '13b8f372-6501-4539-951b-284fef927bc1', 88.00), -- Spalle
  ('377ce20a-fc58-45c5-af47-33bf900889d5', '6451139b-1a47-4650-8ea3-927d5a06628c', 10.00), -- Core

  -- Lat row (rematore alla macchina): [analogo: Low row 2]
  ('44c4ebca-1539-4641-886a-d07285b476ed', '86e49537-548a-4c0c-bc7c-69dd28e72b41', 85.00), -- Dorso
  ('44c4ebca-1539-4641-886a-d07285b476ed', '89a58787-8d20-4398-a57e-a219ef1c470f', 35.00), -- Bicipiti
  ('44c4ebca-1539-4641-886a-d07285b476ed', 'c02ce640-3a3b-4e5a-9b5c-e6b228885d80', 15.00), -- Avambracci

  -- Rear delts (posteriori): [analogo: Reverse fly]
  ('5650a5fc-4b8a-43e0-be56-2f927dc44718', '13b8f372-6501-4539-951b-284fef927bc1', 75.00), -- Spalle
  ('5650a5fc-4b8a-43e0-be56-2f927dc44718', '86e49537-548a-4c0c-bc7c-69dd28e72b41', 55.00), -- Dorso
  ('5650a5fc-4b8a-43e0-be56-2f927dc44718', 'c02ce640-3a3b-4e5a-9b5c-e6b228885d80', 10.00), -- Avambracci

  -- Curl panca 60 (curl su panca): [analogo: Arm Curl]
  ('593153f3-f1ce-446f-8d58-658db4b64bfb', '89a58787-8d20-4398-a57e-a219ef1c470f', 95.00), -- Bicipiti
  ('593153f3-f1ce-446f-8d58-658db4b64bfb', 'c02ce640-3a3b-4e5a-9b5c-e6b228885d80', 15.00), -- Avambracci

  -- Pectoral (pec deck): [analogo: Croci]
  ('9ceeb86b-435a-415b-8eae-bfba8f64a836', '7001d01a-10f4-4cfc-aacb-a35d99bbaa0a', 95.00), -- Petto
  ('9ceeb86b-435a-415b-8eae-bfba8f64a836', '13b8f372-6501-4539-951b-284fef927bc1', 20.00), -- Spalle
  ('9ceeb86b-435a-415b-8eae-bfba8f64a836', '80fdafca-2fd6-4485-a63a-a99bb3ca73de', 15.00), -- Tricipiti

  -- Crunch: [analogo: Abdominal machine]
  ('b0579e0f-068d-43a2-a6b1-fb03fdc2c9a8', '6451139b-1a47-4650-8ea3-927d5a06628c', 90.00), -- Core

  -- Lateral raise (alzate laterali): [analogo: Alzate laterali]
  ('b3f29d02-106f-486a-b035-16419ff06e8b', '13b8f372-6501-4539-951b-284fef927bc1', 88.00), -- Spalle
  ('b3f29d02-106f-486a-b035-16419ff06e8b', '6451139b-1a47-4650-8ea3-927d5a06628c', 10.00), -- Core

  -- Spider curl: [analogo: Arm Curl]
  ('bff3701d-8571-46b9-af76-02be35b0698a', '89a58787-8d20-4398-a57e-a219ef1c470f', 95.00), -- Bicipiti
  ('bff3701d-8571-46b9-af76-02be35b0698a', 'c02ce640-3a3b-4e5a-9b5c-e6b228885d80', 15.00), -- Avambracci

  -- Hammer curl: presa neutra, più avambracci
  ('d144c5e9-63f4-4888-af56-f93203849563', '89a58787-8d20-4398-a57e-a219ef1c470f', 70.00), -- Bicipiti
  ('d144c5e9-63f4-4888-af56-f93203849563', 'c02ce640-3a3b-4e5a-9b5c-e6b228885d80', 45.00), -- Avambracci

  -- Panca piana (duplicato): [analogo: Panca piana esistente]
  ('da22ca85-3aed-4a1d-9352-1de521d68a6a', '7001d01a-10f4-4cfc-aacb-a35d99bbaa0a', 95.00), -- Petto
  ('da22ca85-3aed-4a1d-9352-1de521d68a6a', '13b8f372-6501-4539-951b-284fef927bc1', 25.00), -- Spalle
  ('da22ca85-3aed-4a1d-9352-1de521d68a6a', '80fdafca-2fd6-4485-a63a-a99bb3ca73de', 35.00), -- Tricipiti

  -- Overhead press: [analogo: Military press]
  ('dc3311cd-7a26-456f-860b-b076efc98771', '13b8f372-6501-4539-951b-284fef927bc1', 80.00), -- Spalle
  ('dc3311cd-7a26-456f-860b-b076efc98771', '80fdafca-2fd6-4485-a63a-a99bb3ca73de', 35.00), -- Tricipiti
  ('dc3311cd-7a26-456f-860b-b076efc98771', '6451139b-1a47-4650-8ea3-927d5a06628c', 20.00), -- Core

  -- Calf raises (macchina): [analogo: Polpacci]
  ('e178b4c1-caf8-49e3-9010-d419df8d5868', '29d8f01c-3ab0-4d96-8001-95b308955a64', 95.00), -- Polpacci

  -- Chest fly (duplicato): [analogo: Chest Fly]
  ('ec68ff34-218d-4b03-bf5a-afeeb5158129', '7001d01a-10f4-4cfc-aacb-a35d99bbaa0a', 95.00), -- Petto
  ('ec68ff34-218d-4b03-bf5a-afeeb5158129', '13b8f372-6501-4539-951b-284fef927bc1', 25.00), -- Spalle
  ('ec68ff34-218d-4b03-bf5a-afeeb5158129', '80fdafca-2fd6-4485-a63a-a99bb3ca73de', 10.00)  -- Tricipiti
) as v(exercise_id, muscle_group_id, activation)
where exists (select 1 from public.exercises e where e.id = v.exercise_id::uuid)
  and not exists (
    select 1 from public.exercise_muscles em
    where em.exercise_id = v.exercise_id::uuid
      and em.muscle_group_id = v.muscle_group_id::uuid
  );

-- Verifica: esercizi ancora senza attivazioni (dovrebbe restituire 0 righe).
-- select e.id, e.name from public.exercises e
-- where not exists (select 1 from public.exercise_muscles em where em.exercise_id = e.id);
