import { NovelProject, CustomFont, OutlineChapterItem } from '../types/novel';

export const BUILT_IN_FONTS: CustomFont[] = [
  { name: 'Lora (Classic Serif)', fontFamily: "'Lora', serif", isCustom: false },
  { name: 'Libre Baskerville (Literary)', fontFamily: "'Libre Baskerville', serif", isCustom: false },
  { name: 'Arial (Clean Sans)', fontFamily: "Arial, Helvetica, sans-serif", isCustom: false },
  { name: 'Calibri (Modern Sans)', fontFamily: "Calibri, Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif", isCustom: false },
  { name: 'Times New Roman (Academic)', fontFamily: "'Times New Roman', Times, serif", isCustom: false },
  { name: 'Georgia (Standard Serif)', fontFamily: "Georgia, serif", isCustom: false },
  { name: 'Garamond (Book Antiqua)', fontFamily: "Garamond, 'Baskerville', serif", isCustom: false },
  { name: 'IBM Plex Mono (Manuscript Typewriter)', fontFamily: "'IBM Plex Mono', monospace", isCustom: false },
  { name: 'Vazirmatn (Farsi Modern)', fontFamily: "'Vazirmatn', sans-serif", isCustom: false },
  { name: 'Amiri (Farsi Classic Naskh)', fontFamily: "'Amiri', serif", isCustom: false },
  { name: 'Courier New (Draft Typewriter)', fontFamily: "'Courier New', Courier, monospace", isCustom: false },
];

export const INITIAL_OUTLINE_HIERARCHY: OutlineChapterItem[] = [
  {
    id: 'out-chap-1',
    chapterId: 'chap-1',
    title: 'Chapter 1: The Scent of Saffron Ink',
    synopsis: 'Arman discovers the altered astrolabe and the folded gazelle parchment warning.',
    status: 'complete',
    targetWordCount: 1500,
    notes: 'Establish the sensory atmosphere of Safavid Isfahan and the celestial theme immediately.',
    order: 1,
    scenes: [
      {
        id: 'scene-1-1',
        title: 'Scene 1: Dawn at Chahar Bagh Workshop',
        summary: 'Arman arrives to find the latch opened and the scent of saffron ink.',
        status: 'complete',
        povCharacterId: 'char-1',
        locationId: 'loc-1',
        notes: 'Pacing should start tranquil, then shift into quiet dread.',
        order: 1,
        plotPoints: [
          {
            id: 'pt-1-1-1',
            title: 'Unlocking the workshop',
            description: 'Noticing the lingering warmth and smell of freshly dissolved gallnuts.',
            status: 'complete',
            order: 1
          },
          {
            id: 'pt-1-1-2',
            title: 'Astrolabe misalignment',
            description: 'The brass index has been intentionally pivoted 3 degrees towards Zagros.',
            status: 'complete',
            order: 2
          },
          {
            id: 'pt-1-1-3',
            title: 'The Carnelian Seal',
            description: 'Discovering the folded parchment held by the red stone.',
            status: 'complete',
            order: 3
          }
        ]
      },
      {
        id: 'scene-1-2',
        title: 'Scene 2: Deciphering the Coded Chart',
        summary: 'Examining the cryptic verse written with forbidden saffron coordinates.',
        status: 'in progress',
        povCharacterId: 'char-1',
        locationId: 'loc-1',
        notes: 'Highlight Arman’s obsessive cartographic calculations.',
        order: 2,
        plotPoints: [
          {
            id: 'pt-1-2-1',
            title: 'Reading the cipher',
            description: 'Recognizing Soraya’s calligraphy hidden beneath astronomical notations.',
            status: 'in progress',
            order: 1
          }
        ]
      }
    ]
  },
  {
    id: 'out-chap-2',
    chapterId: 'chap-2',
    title: 'Chapter 2: Whispers in the Bazaar',
    synopsis: 'Meeting Soraya under the arches of Qeysarieh bazaar. She reveals a royal decree seeking the lost charts.',
    status: 'in progress',
    targetWordCount: 2200,
    notes: 'Tension increases as royal informants appear in the crowd.',
    order: 2,
    scenes: [
      {
        id: 'scene-2-1',
        title: 'Scene 1: The Spice Quarter Meeting',
        summary: 'Arman confronts Soraya over the carnelian stone.',
        status: 'in progress',
        povCharacterId: 'char-1',
        locationId: 'loc-2',
        order: 1,
        plotPoints: [
          {
            id: 'pt-2-1-1',
            title: 'The exchange of tea and glances',
            description: 'Guards patrolling nearby force them to speak in celestial riddles.',
            status: 'in progress',
            order: 1
          },
          {
            id: 'pt-2-1-2',
            title: 'The Vizier’s order',
            description: 'Soraya warns that the inquisitors search for Khayyam’s banned tables tonight.',
            status: 'to-do',
            order: 2
          }
        ]
      }
    ]
  },
  {
    id: 'out-chap-3',
    title: 'Chapter 3: Night Over the Zayandeh River',
    synopsis: 'Arman must smuggle his quadrant and scrolls out of the city across the Khaju Bridge.',
    status: 'to-do',
    targetWordCount: 2500,
    order: 3,
    scenes: [
      {
        id: 'scene-3-1',
        title: 'Scene 1: Ambush at the Water Sluices',
        summary: 'Royal riders block the main gate, forcing an escape by river barge.',
        status: 'to-do',
        order: 1,
        plotPoints: [
          {
            id: 'pt-3-1-1',
            title: 'Bridge confrontation',
            description: 'Soraya’s brother appears leading the inquisitors.',
            status: 'to-do',
            order: 1
          }
        ]
      }
    ]
  }
];

export const INITIAL_NOVEL: NovelProject = {
  id: 'novel-demo-1',
  title: 'The Cartographer of Isfahan',
  subtitle: 'A Chronicle of Stolen Horizons',
  author: 'Hoseyn Shushi',
  language: 'en',
  genre: 'Historical Literary Fiction',
  logline: 'In 17th-century Persia, an astronomer-cartographer discovers a coded celestial map that shifts according to the gazer’s secret memories.',
  dailyGoal: 1000,
  customFonts: [],
  activeFont: "'Lora', serif",
  fontSize: 18,
  lineSpacing: 1.85,
  paragraphIndent: true,
  pageNumbering: true,
  pageNumberPosition: 'bottom-center',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  chapters: [
    {
      id: 'chap-1',
      title: 'Chapter 1: The Scent of Saffron Ink',
      order: 1,
      synopsis: 'Arman returns to the Chahar Bagh workshop at dawn to find the celestial astrolabe misaligned by three degrees. A scent of saffron ink lingers on the copper plates.',
      status: 'revised',
      wordCount: 312,
      targetWordCount: 1500,
      updatedAt: new Date().toISOString(),
      content: `<p>The morning light in Isfahan arrived not in sudden clarity, but as a deliberate washing of saffron dust over the domes of the Royal Square.</p>
<p>Arman paused with the brass key half-turned in the iron latch. Even before the cedar door creaked inward, he recognized the scent. Saffron, freshly steeped with gum arabic and crushed gallnuts—an archivist's ink, heavy and warm in the dry desert air. But he had sealed his jars three nights prior, before riding south toward Shiraz.</p>
<p>Inside the workshop, the shadows held their breath. Rows of parchment rolls lay quiet beneath lead weights, yet upon his central workbench, the great astrolabe of Shah Abbas stood inclined at thirty-four degrees. Not thirty-two, as true north demanded, but shifted just enough to face the Zagros peaks.</p>
<p>Between the compass points lay a folded square of gazelle parchment, unaddressed, held down by a smooth river carnelian.</p>`
    },
    {
      id: 'chap-2',
      title: 'Chapter 2: Whispers in the Bazaar',
      order: 2,
      synopsis: 'Meeting Soraya under the arches of Qeysarieh bazaar. She reveals a royal decree seeking the lost charts of Khayyam.',
      status: 'draft',
      wordCount: 185,
      targetWordCount: 2000,
      updatedAt: new Date().toISOString(),
      content: `<p>Under the high vaulted arches of the Qeysarieh bazaar, the clatter of coppersmiths was loud enough to disguise any secret. Arman found Soraya seated near the spice sellers, adjusting the silk wrap around her shoulders.</p>
<p>"You received it then," she murmured without looking up from her copper tea saucer. "The carnelian stone."</p>
<p>"Who placed it on my table, Soraya?"</p>
<p>She took a sip of hot tea, her gaze flickering toward two guards lingering by the Persian blue tilework. "Someone who knows the stars do not lie, even when the vizier commands them to."</p>`
    }
  ],
  characters: [
    {
      id: 'char-1',
      name: 'Arman Rezaei',
      age: '34',
      role: 'protagonist',
      archetype: 'The Obsessive Scholar / Truthseeker',
      summary: 'Master mapmaker and celestial observer to the royal court in Isfahan. Possesses an eidetic memory for celestial coordinates.',
      appearance: 'Tall, lean, ink-stained fingertips, dark contemplative eyes with squint wrinkles from decades of looking through brass quadrants.',
      personality: 'Methodical, quiet, deeply patient until someone tampers with scientific truth; suppresses emotional trauma under geometrical rigor.',
      backstory: 'Orphaned during the border wars; raised in the Madrasah of Chahar Bagh by astronomer Mir Damad who left him the unfinished Zagros survey.',
      motivation: 'To map the uncharted southern sea route and vindicate his late master’s forbidden celestial hypothesis.',
      conflict: 'Caught between court loyalty and an outlawed truth that could upend the dynasty.',
      notes: 'Frequently rubs a polished lapis lazuli prayer bead when calculating stellar declinations.',
      tags: ['Cartographer', 'Scholar', 'Protagonist'],
      relationships: [
        {
          id: 'rel-1',
          targetCharacterId: 'char-2',
          relationshipType: 'Intellectual Ally & Mutual Confidante',
          description: 'Share a secret correspondence through encoded astronomy charts; unspoken romantic tension bound by danger.'
        }
      ]
    },
    {
      id: 'char-2',
      name: 'Soraya Bakhtiari',
      age: '29',
      role: 'deuteragonist',
      archetype: 'The Shadow Envoy',
      summary: 'Keeper of manuscripts and confidante within the Safavid court harem, working covertly to preserve rare pre-Islamic astronomical treatises.',
      appearance: 'Poised, observant, wears silk robes in subtle desert-clay shades, subtle scar beneath left collarbone from an old caravanserai skirmish.',
      personality: 'Fiercely perceptive, multilingual, adept in court intrigue; rarely reveals her cards but harbors unyielding loyalty to scholarship.',
      backstory: 'Descended from nomadic chieftains of the Zagros mountains, educated in secret libraries before entering royal court service.',
      motivation: 'Safeguard intellectual freedom and ancient navigational charts from the royal religious inquisitors.',
      conflict: 'Her brother has been appointed inquisitor, putting them on opposite sides of the coming storm.',
      notes: 'Fluent in Persian, Arabic, and Venetian Italian. Can decipher ciphers within seconds.',
      tags: ['Ally', 'Courtier', 'Zagros'],
      relationships: [
        {
          id: 'rel-2',
          targetCharacterId: 'char-1',
          relationshipType: 'Intellectual Ally & Protector',
          description: 'Warns Arman of imperial plots and supplies him with restricted astronomical parchment.'
        }
      ]
    }
  ],
  locations: [
    {
      id: 'loc-1',
      name: 'The Chahar Bagh Astrolabe Workshop',
      type: 'Observatory & Workshop',
      description: 'A vaulted brick pavilion nestled behind cedar trees along the grand boulevard of Isfahan. Filled with brass gears, quadrant dividers, drying parchment, and celestial globes.',
      sensoryDetails: 'Scent of polished copper, cedar sawdust, and steeping saffron ink; shadows dancing on stucco muqarnas vaulting.',
      historicalSignificance: 'Commissioned under the patronage of Shah Abbas to chart celestial navigation for Safavid trade caravans.',
      tags: ['Isfahan', 'Astronomy', 'Workshop']
    },
    {
      id: 'loc-2',
      name: 'Qeysarieh Grand Bazaar',
      type: 'Market & Arcades',
      description: 'The monumental vaulted market connecting the Royal Square (Naqsh-e Jahan) to the old Friday Mosque, teeming with silk merchants, spices, and coppersmiths.',
      sensoryDetails: 'Clatter of hammers shaping copper trays, smell of roasted cumin and cardamom, cool air beneath soaring tile arches.',
      historicalSignificance: 'The beating economic heart of 17th-century Persia where merchants from Venice, China, and India barter.',
      tags: ['Bazaar', 'Trade', 'Isfahan']
    },
    {
      id: 'loc-3',
      name: 'The Khaju Bridge Sluices',
      type: 'River Monument & Weir',
      description: 'A double-tiered bridge and dam over the Zayandeh River with twenty-three stone arches and pavilion rooms designed for royal poetry and secret meetings.',
      sensoryDetails: 'Echo of roaring river water below, cool stone terraces illuminated by amber oil lamps.',
      historicalSignificance: 'Serves both as a roadway and an aquatic sluice to regulate irrigation of the royal orchards.',
      tags: ['River', 'Bridge', 'Secret Meetings']
    }
  ],
  timeline: [
    {
      id: 'time-1',
      dateOrEra: '1632 CE (1042 AH)',
      title: 'The Passing of Astronomer Mir Damad',
      description: 'Arman’s mentor dies under mysterious circumstances after refusing to surrender his southern constellation maps.',
      impactOnStory: 'Instills Arman’s distrust of the royal council and sparks his quest to finish the chart.',
      category: 'backstory'
    },
    {
      id: 'time-2',
      dateOrEra: '1650 CE - Spring Equinox',
      title: 'The Astrolabe Tampering (Story Opening)',
      description: 'The royal astrolabe in Arman’s workshop is adjusted to 34 degrees north with the carnelian cipher.',
      impactOnStory: 'Inciting incident: Arman realizes he is being tracked and recruited for a forbidden mission.',
      category: 'present_story'
    },
    {
      id: 'time-3',
      dateOrEra: '1650 CE - The Night of New Moon',
      title: 'The Vizier’s Royal Inquest',
      description: 'Decree issued ordering confiscation of all private astronomical maps across Isfahan.',
      impactOnStory: 'Forces Arman and Soraya to flee the capital towards the Zagros ruins.',
      category: 'present_story'
    }
  ],
  lore: [
    {
      id: 'lore-1',
      title: 'The Coded Charts of Omar Khayyam',
      category: 'magic_system',
      content: 'Legend holds that the 11th-century polymath encoded coordinates of magnetic anomalies into the geometric margins of his Jalali calendar treatises. Only when illuminated by saffron ink under the solstice star do the true routes emerge.',
      secretReveal: 'The charts are not celestial predictions, but an underground hydrological map of qanats leading to ancient pre-Islamic water sanctuaries.'
    },
    {
      id: 'lore-2',
      title: 'The Order of the Sun-Gazers (Fath-e Khorshid)',
      category: 'factions',
      content: 'A clandestine guild of court astrologers and Sufi scholars sworn to protect natural philosophy from royal dogma and political purges.',
      secretReveal: 'Soraya is an initiated scribe of the second circle of the guild.'
    }
  ],
  outlineActs: [
    {
      id: 'act-1',
      title: 'Act I: The Misaligned Sky',
      summary: 'Discovery of the altered astrolabe, the mysterious visitor, and the warning that sets Arman on the run.',
      targetWordCount: 20000,
      chapters: ['chap-1', 'chap-2'],
      color: '#a67c52',
      status: 'in progress'
    },
    {
      id: 'act-2',
      title: 'Act II: Across the Salt Desert',
      summary: 'Journey across the Dasht-e Kavir with Soraya, deciphering coordinates written into ancient caravanserai arches.',
      targetWordCount: 45000,
      chapters: [],
      color: '#8d6e4c',
      status: 'to-do'
    },
    {
      id: 'act-3',
      title: 'Act III: The Mirror of Persepolis',
      summary: 'Climax at the ancient ruins under the solstice alignment, revealing the true nature of the celestial projection.',
      targetWordCount: 25000,
      chapters: [],
      color: '#b3906f',
      status: 'to-do'
    }
  ],
  outlineHierarchy: INITIAL_OUTLINE_HIERARCHY,
  researchNotes: [
    {
      id: 'res-1',
      title: '17th-Century Persian Astrolabe Calibration',
      category: 'history',
      tags: ['Isfahan', 'Astronomy', 'Safavid'],
      content: 'Astrolabes made by Muhammad Mahdi al-Yazdi in 1650 used silver inlays for stars and stereographic projection for latitude 32°N (Isfahan). Retes had pointers shaped like birds or leaves.',
      sourceUrl: 'https://en.wikipedia.org/wiki/Astrolabe',
      createdAt: new Date().toISOString()
    },
    {
      id: 'res-2',
      title: 'Saffron Ink Preparation (Murakkab-e Za’faran)',
      category: 'worldbuilding',
      tags: ['Manuscripts', 'Alchemy', 'Writing'],
      content: 'True saffron ink required steeped stigmas of Crocus sativus in rosewater, bound with acacia gum and a touch of camphor to preserve color vibrancy on gazelle parchment (vellum).',
      createdAt: new Date().toISOString()
    },
    {
      id: 'res-3',
      title: 'Persian Literary Terms for Chapter & Epilogue',
      category: 'dialogue',
      tags: ['Farsi', 'Terminology'],
      content: 'Fasl (فصل - Chapter), Bakhsh (بخش - Part), Dibacheh (دیباچه - Preface), Khatemeh (خاتمه - Epilogue / Postscript).',
      createdAt: new Date().toISOString()
    }
  ]
};
