import { LookupDefinition } from '../types/novel';

// Built-in dictionary for literary and archaic terms frequently found in novels
const BUILT_IN_DICTIONARY: Record<string, LookupDefinition> = {
  // English Literary Terms
  astrolabe: {
    word: 'Astrolabe',
    language: 'en',
    phonetic: '/ˈæstrəleɪb/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An elaborate historical astronomical instrument formerly used by navigators and astronomers to determine latitude, time, and celestial positions.',
        example: 'He calibrated the brass astrolabe against the rising solstice star.',
        synonyms: ['sextant', 'quadrant', 'armillary sphere']
      }
    ]
  },
  cartographer: {
    word: 'Cartographer',
    language: 'en',
    phonetic: '/kɑːrˈtɒɡrəfər/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A person who draws, designs, or produces geographical and celestial maps.',
        example: 'The cartographer measured the coastline using brass dividers.',
        synonyms: ['mapmaker', 'chartist']
      }
    ]
  },
  carnelian: {
    word: 'Carnelian',
    language: 'en',
    phonetic: '/kɑːrˈniːliən/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A brownish-red semi-precious variety of the silica mineral chalcedony, prized in antiquity for seals and signet rings.',
        example: 'A carnelian intaglio seal was pressed into the hot beeswax.'
      }
    ]
  },
  saffron: {
    word: 'Saffron',
    language: 'en',
    phonetic: '/ˈsæfrən/',
    meanings: [
      {
        partOfSpeech: 'noun / adjective',
        definition: 'An orange-yellow flavoring, dye, and illuminated manuscript ink made from the dried stigmas of a crocus flower.',
        example: 'The manuscript borders glowed with pure saffron pigment.'
      }
    ]
  },
  parchment: {
    word: 'Parchment',
    language: 'en',
    phonetic: '/ˈpɑːrtʃmənt/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A stiff, flat, thin material made from the prepared skin of an animal and used as a durable writing surface.',
        example: 'The ancient treaties were inscribed on gazelle parchment.'
      }
    ]
  },
  synopsis: {
    word: 'Synopsis',
    language: 'en',
    phonetic: '/sɪˈnɒpsɪs/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A brief summary or general survey of something, particularly the plot of a novel or play.',
        synonyms: ['summary', 'precis', 'outline', 'digest']
      }
    ]
  },
  epilogue: {
    word: 'Epilogue',
    language: 'en',
    phonetic: '/ˈɛpɪlɒɡ/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A section or speech at the end of a book or play that serves as a comment on or conclusion to what has happened.',
        synonyms: ['postscript', 'afterword', 'coda']
      }
    ]
  },
  prologue: {
    word: 'Prologue',
    language: 'en',
    phonetic: '/ˈproʊlɒɡ/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A separate introductory section of a literary or musical work.',
        synonyms: ['preface', 'introduction', 'foreword', 'preamble']
      }
    ]
  },
  solstice: {
    word: 'Solstice',
    language: 'en',
    phonetic: '/ˈsɒlstɪs/',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Either of the two times in the year (summer and winter) when the sun reaches its highest or lowest point in the sky at noon.',
        example: 'At the winter solstice, shadows stretched across the bazaar stones.'
      }
    ]
  },

  // Farsi Literary Terms
  اسطرلاب: {
    word: 'اسطرلاب (Astrolabe)',
    language: 'fa',
    phonetic: 'Ostorlāb',
    meanings: [
      {
        partOfSpeech: 'اسم (Noun)',
        definition: 'دستگاهی نجومی و کهن که برای رصد ستارگان، تعیین ارتفاع اجرام آسمانی، جهت‌یابی و تعیین وقت به کار می‌رفت.',
        example: 'منجم کهنسال اسطرلاب برنجی را به سوی ستاره قطبی نشانه رفت.',
        synonyms: ['زاویه‌سنج', 'ستاره‌یاب']
      }
    ]
  },
  دیباچه: {
    word: 'دیباچه (Dibacheh)',
    language: 'fa',
    phonetic: 'Dibācheh',
    meanings: [
      {
        partOfSpeech: 'اسم (Noun)',
        definition: 'مقدمه و سرآغاز کتاب یا رساله که پیش از متن اصلی نوشته می‌شود.',
        example: 'نویسنده در دیباچه کتاب از انگیزه نگارش داستان سخن رانده بود.',
        synonyms: ['پیش‌گفتار', 'مقدمه', 'سرآغاز']
      }
    ]
  },
  زعفران: {
    word: 'زعفران (Saffron)',
    language: 'fa',
    phonetic: 'Za’farān',
    meanings: [
      {
        partOfSpeech: 'اسم (Noun)',
        definition: 'گیاهی گران‌بها با کلاله‌های سرخ‌رنگ که در رنگ‌رزی، طب سنتی و تهیه جوهر مرکب زرین به کار می‌رود.',
        example: 'مرکب زعفران خطوط تذهیب را چون طلای ناب درخشان می‌کرد.'
      }
    ]
  },
  عقیق: {
    word: 'عقیق (Carnelian / Agate)',
    language: 'fa',
    phonetic: 'Aqiq',
    meanings: [
      {
        partOfSpeech: 'اسم (Noun)',
        definition: 'سنگ نیمه‌قیمتی سرخ‌رنگ یا زرد که به عنوان نگین انگشتری یا مهر سلطنتی استفاده می‌شد.',
        example: 'مهر عقیق بر موم سرخ‌فام نامه فشرده شد.'
      }
    ]
  },
  خاتمه: {
    word: 'خاتمه (Khatemeh)',
    language: 'fa',
    phonetic: 'Khātemeh',
    meanings: [
      {
        partOfSpeech: 'اسم (Noun)',
        definition: 'پایان، نتیجه‌گیری یا پس‌گفتار کتاب که سرنوشت نهایی شخصیت‌ها را روایت می‌کند.',
        synonyms: ['پایان‌بخش', 'پی‌نوشت', 'فرجام']
      }
    ]
  },
  پیرنگ: {
    word: 'پیرنگ (Plot)',
    language: 'fa',
    phonetic: 'Peyrang',
    meanings: [
      {
        partOfSpeech: 'اصطلاح ادبی (Literary Term)',
        definition: 'طرح و نقشه کلی رخدادها در یک داستان یا رمان بر مبنای علیت و روابط علت و معلولی.',
        example: 'پیرنگ رمان کشش داستانی بالایی برای خواننده ایجاد می‌کند.'
      }
    ]
  }
};

export async function lookupWordDefinition(word: string, lang: 'en' | 'fa'): Promise<LookupDefinition | null> {
  const cleanWord = word.trim().toLowerCase().replace(/[.,!?;:()[\]{}"'“”‘’]/g, '');
  if (!cleanWord) return null;

  // 1. Check local literary dictionary first
  if (BUILT_IN_DICTIONARY[cleanWord]) {
    return BUILT_IN_DICTIONARY[cleanWord];
  }

  // Also check direct match in original case/script
  if (BUILT_IN_DICTIONARY[word.trim()]) {
    return BUILT_IN_DICTIONARY[word.trim()];
  }

  // 2. Fallback to free public dictionary API for English
  if (lang === 'en' || /^[a-zA-Z]+$/.test(cleanWord)) {
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]) {
          const entry = data[0];
          return {
            word: entry.word,
            language: 'en',
            phonetic: entry.phonetic || (entry.phonetics?.[0]?.text ?? ''),
            meanings: (entry.meanings || []).slice(0, 3).map((m: any) => ({
              partOfSpeech: m.partOfSpeech,
              definition: m.definitions?.[0]?.definition || '',
              example: m.definitions?.[0]?.example,
              synonyms: m.synonyms?.slice(0, 4)
            }))
          };
        }
      }
    } catch {
      // Ignore network errors, fall back to generative description
    }
  }

  // 3. Fallback generic card
  return {
    word: word.trim(),
    language: lang,
    meanings: [
      {
        partOfSpeech: lang === 'fa' ? 'واژه / اصطلاح' : 'term / phrase',
        definition: lang === 'fa' 
          ? `واژه «${word.trim()}» در بافت داستانی یا نگارشی به عنوان عنصر توصیفی یا روایی کاربرد دارد.`
          : `The term "${word.trim()}" selected in the manuscript editor. Use the research card or quick web search to explore etymology.`
      }
    ]
  };
}
