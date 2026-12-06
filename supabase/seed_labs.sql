-- MalwareAtlas: Sütun Güvenliği ve 7 Alıştırma Seed Scripti
-- Bu betiği Supabase Dashboard -> SQL Editor üzerinde çalıştırın.

create extension if not exists pgcrypto with schema extensions;

-- 1. public.labs sütun bazlı erişim güvenliği
revoke select on public.labs from anon, authenticated;
revoke select (flag_salt, flag_sha256) on public.labs from anon, authenticated;

grant select (
  id,
  slug,
  title,
  category,
  difficulty,
  points,
  summary,
  artifact_url,
  is_published,
  created_at
) on public.labs to anon, authenticated;

-- Leaderboard view okuma izni
grant select on public.leaderboard to anon, authenticated;

-- 2. Mevcut 7 Analiz Laboratuvarı Alıştırması (Seed)
-- Not: public.labs CHECK kısıtlarına uygun olarak:
--   category IN ('Malware Analysis', 'Reverse Engineering', 'Threat Intel')
--   difficulty IN ('Easy', 'Medium', 'Hard')
with seed_data (slug, title, category, difficulty, points, summary, artifact_url, flag_salt, plain_flag) as (
  values
    (
      'dridex',
      'Dridex dosya kayıtlarını karşılaştır',
      'Threat Intel',
      'Medium',
      150,
      'CERT-FR Dridex vakasındaki dosya boyutlarını ve SHA-256 öneklerini karşılaştırarak tekrarlanan dosya boyutunu (bayt cinsinden) bulun. Format: ATLAS{boyut}',
      './samples/cert-fr-dridex.csv',
      'ma_salt_dridex_2026_01',
      'ATLAS{163328}'
    ),
    (
      'pe-basligi',
      'PE başlığını tanı',
      'Malware Analysis',
      'Easy',
      100,
      'Sentetik hex dökümünden 0x3C ofsetindeki PE imzasını takip ederek Machine kodu (hex) ve NumberOfSections değerini bulun. Format: ATLAS{0xXXXX_N}',
      './samples/pe-basligi.txt',
      'ma_salt_pe_2026_02',
      'ATLAS{0x8664_3}'
    ),
    (
      'wineloader',
      'İki WINELOADER raporunu karşılaştır',
      'Threat Intel',
      'Medium',
      150,
      'İki CERT-FR raporundaki benzersiz kimlik sayıları ile ortak SHA-256 sayısını çıkarın (28 Şubat benzersiz _ 4 Haziran benzersiz _ ortak). Format: ATLAS{X_Y_Z}',
      './samples/cert-fr-wineloader.csv',
      'ma_salt_wineloader_2026_03',
      'ATLAS{9_5_0}'
    ),
    (
      'olay-izi',
      'Bir dosya okumasını olay izinden doğrula',
      'Malware Analysis',
      'Hard',
      250,
      'Sentetik süreç izinde 4100 numaralı sürecin başarılı olarak okuduğu dosya adını ve bayt miktarını tespit edin. Format: ATLAS{dosya_bayt}',
      './samples/olay-izi.json',
      'ma_salt_olayizi_2026_04',
      'ATLAS{settings.json_128}'
    ),
    (
      'metin-dizileri',
      'Metin dizilerinden iz sür',
      'Malware Analysis',
      'Easy',
      100,
      'Dizgi dökümünden yapılandırılmış sunucu adını ve bağlantı noktasını çıkarın. Format: ATLAS{sunucu:port}',
      './samples/dizgiler.txt',
      'ma_salt_dizgiler_2026_05',
      'ATLAS{collector.example.invalid:8443}'
    ),
    (
      'ikili-kayit-bicimi',
      'İkili kayıt biçimini çöz',
      'Reverse Engineering',
      'Medium',
      150,
      'İkili dosyadaki 4 baytlık sihirli değeri, en büyük sayıya sahip etiketi ve değerini çözün. Format: ATLAS{MAGIC_etiket_deger}',
      './samples/kayitlar.bin',
      'ma_salt_kayitlar_2026_06',
      'ATLAS{ATLS_orbit_300}'
    ),
    (
      'dallanma',
      'Bir dallanmayı takip et',
      'Reverse Engineering',
      'Hard',
      250,
      'Ham x86-64 işlevini çözümleyip EDI=9 ve EDI=10 girdileri için EAX dönüş değerlerini hesaplayın. Format: ATLAS{sonuc9_sonuc10}',
      './samples/dallanma.bin',
      'ma_salt_dallanma_2026_07',
      'ATLAS{19_7}'
    )
)
insert into public.labs (
  slug,
  title,
  category,
  difficulty,
  points,
  summary,
  artifact_url,
  flag_salt,
  flag_sha256,
  is_published
)
select
  s.slug,
  s.title,
  s.category,
  s.difficulty,
  s.points,
  s.summary,
  s.artifact_url,
  s.flag_salt,
  encode(extensions.digest(s.flag_salt || ':' || trim(s.plain_flag), 'sha256'), 'hex'),
  true
from seed_data s
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  difficulty = excluded.difficulty,
  points = excluded.points,
  summary = excluded.summary,
  artifact_url = excluded.artifact_url,
  flag_salt = excluded.flag_salt,
  flag_sha256 = excluded.flag_sha256,
  is_published = excluded.is_published;
