

import { Voice } from './types';

export const VOICES: Voice[] = [
  // Narration & Documentary (National Geographic Style) - Moved to Top
  { 
    id: 'Charon', 
    name: 'EHAP (Nat Geo)', 
    name_ar: 'إيهاب (وثائقي)',
    gender: 'Male', 
    style: 'Deep, Documentary, Epic', 
    style_ar: 'عميق، وثائقي، ملحمي',
    category: 'Narration' 
  },
  { 
    id: 'Charon', 
    name: 'Maged [EG] (Cinematic)', 
    name_ar: 'ماجد [مصر] (سينمائي)',
    gender: 'Male', 
    style: 'Warm, Deep, Human 99%', 
    style_ar: 'دافئ، عميق، بشري 99%',
    category: 'Narration' 
  },
  { 
    id: 'Puck', 
    name: 'Amir [EG] (Masri)', 
    name_ar: 'أمير [مصر] (عامية)',
    gender: 'Male', 
    style: 'Warm, Emotional, Egyptian Pro', 
    style_ar: 'دافئ، عاطفي، مصري احترافي',
    category: 'Narration' 
  },
  { 
    id: 'Charon', 
    name: 'Faisal [SA] (Khaleeji)', 
    name_ar: 'فيصل [السعودية] (خليجي)',
    gender: 'Male', 
    style: 'Deep, Resonant, Saudi Pro', 
    style_ar: 'عميق، رزين، سعودي احترافي',
    category: 'Narration' 
  },
  { 
    id: 'Charon', 
    name: 'Sami (Wildlife)', 
    name_ar: 'سامي (حياة برية)',
    gender: 'Male', 
    style: 'Gravelly, Intense, Nature', 
    style_ar: 'خشن، قوي، طبيعة',
    category: 'Narration' 
  },
  { 
    id: 'Puck', 
    name: 'Adam (Storyteller)', 
    name_ar: 'آدم (راوي)',
    gender: 'Male', 
    style: 'Audiobook, Warm, Calm', 
    style_ar: 'قصصي، دافئ، هادئ',
    category: 'Narration' 
  },
  { 
    id: 'Kore', 
    name: 'Layla (Soft)', 
    name_ar: 'ليلى (هادئ)',
    gender: 'Female', 
    style: 'Poetry, Gentle, Emotional', 
    style_ar: 'شاعري، لطيف، عاطفي',
    category: 'Narration' 
  },

  // Explainer & Voice Over (Tutorials)
  { 
    id: 'Aoede', 
    name: 'MARAM (Voice Over)', 
    name_ar: 'مرام (فويس أوفر)',
    gender: 'Female', 
    style: 'Signature, Professional, Warm', 
    style_ar: 'بصمة صوتية، احترافي، دافئ',
    category: 'Explainer' 
  },
  { 
    id: 'Leda', 
    name: 'RATIL (Pro VO)', 
    name_ar: 'رتيل (احترافي)',
    gender: 'Female', 
    style: 'Professional, News, Corporate', 
    style_ar: 'احترافي، إخباري، رسمي',
    category: 'Explainer' 
  },
  { 
    id: 'Zephyr', 
    name: 'Nour (Tech)', 
    name_ar: 'نور (تقني)',
    gender: 'Male', 
    style: 'Modern, Technical, Precise', 
    style_ar: 'عصري، تقني، دقيق',
    category: 'Explainer' 
  },
  { 
    id: 'Orus', 
    name: 'Rahim (YouTuber)', 
    name_ar: 'رحيم (يوتيوبر)',
    gender: 'Male', 
    style: 'Conversational, Podcast, Friendly', 
    style_ar: 'حواري، بودكاست، ودود',
    category: 'Explainer' 
  },
  { 
    id: 'Aoede', 
    name: 'Sarah (Instructor)', 
    name_ar: 'سارة (شروحات)',
    gender: 'Female', 
    style: 'Tutorials, Educational, Clear', 
    style_ar: 'شروحات، تعليمي، واضح',
    category: 'Explainer' 
  },

  // Marketing & Commercials
  { 
    id: 'Fenrir', 
    name: 'Khaled (Promo)', 
    name_ar: 'خالد (برومو)',
    gender: 'Male', 
    style: 'Energetic, Hard Sell, Fast', 
    style_ar: 'حماسي، بيع مباشر، سريع',
    category: 'Marketing' 
  },
  { 
    id: 'Fenrir', 
    name: 'Ziad (Hype)', 
    name_ar: 'زياد (أكشن)',
    gender: 'Male', 
    style: 'Explosive, Trailer, Action', 
    style_ar: 'قوي، تريلر، أكشن',
    category: 'Marketing' 
  },
  { 
    id: 'Leda', 
    name: 'Salma (Elegant)', 
    name_ar: 'سلمى (أنيق)',
    gender: 'Female', 
    style: 'Luxury, Soft Sell, Classy', 
    style_ar: 'فخم، راقي، هادئ',
    category: 'Marketing' 
  },
  { 
    id: 'Kore', 
    name: 'Judy (Lifestyle)', 
    name_ar: 'جودي (لايف ستايل)',
    gender: 'Female', 
    style: 'Cheerful, Bright, Social Media', 
    style_ar: 'مرح، مشرق، سوشيال ميديا',
    category: 'Marketing' 
  },
];

export const PASSKEY = 'SKYLINESN22';

export const TRANSLATIONS = {
  ar: {
    app_title: 'التعليق',
    app_subtitle: 'الصوتي',
    created_by: 'استوديو التعليق الصوتي الاحترافي',
    tutorials: 'شروحات',
    online: 'النظام متصل',
    select_voice_title: 'اختر نمط الصوت',
    cat_explainer: 'تعليق صوتي احترافي وشروحات',
    cat_natgeo: 'وثائقي و ناشيونال جيوغرافيك',
    cat_marketing: 'تسويق وإعلانات',
    magic_writer: 'تحسين النص الذكي',
    placeholder: 'اكتب النص هنا لتحويله إلى صوت احترافي...',
    supports_hint: 'يدعم العربية والإنجليزية',
    processing: 'جاري المعالجة...',
    generate_btn: 'إنتاج الصوت الآن',
    history_title: 'الأرشيف الصوتي',
    no_history: 'لم يتم إنتاج صوت بعد',
    no_history_sub: 'المقاطع الصوتية ستظهر هنا.',
    download: 'تحميل',
    delete: 'حذف',
    language_content_label: 'لغة النص',
    switch_to_arabic: 'العربية',
    switch_to_english: 'English',
    dialect_label: 'اللهجة',
    dialect_msa: 'الفصحى (MSA)',
    dialect_egypt: 'اللهجة المصرية (عامية)',
    dialect_saudi: 'اللهجة السعودية (خليجي)',
    import_srt: 'استيراد SRT',
    srt_segments: 'فقرات النص',
    generate_all: 'إنتاج الكل',
    clear_srt: 'مسح الملف',
    segment: 'فقرة',
  },
  en: {
    app_title: 'VOICE',
    app_subtitle: 'OVER',
    created_by: 'Professional Voice AI Studio',
    tutorials: 'Tutorials',
    online: 'System Online',
    select_voice_title: 'Select Voice Style',
    cat_explainer: 'Professional Voice Over & Tutorials',
    cat_natgeo: 'Documentary & National Geographic',
    cat_marketing: 'Marketing & Promo',
    magic_writer: 'Smart Enhance',
    placeholder: 'Type your script here to convert it into professional audio...',
    supports_hint: 'Supports Arabic & English',
    processing: 'Processing...',
    generate_btn: 'Generate Audio Now',
    history_title: 'Audio Archive',
    no_history: 'No audio generated',
    no_history_sub: 'Your generated clips will appear here.',
    download: 'Download',
    delete: 'Delete',
    language_content_label: 'Script Language',
    switch_to_arabic: 'العربية',
    switch_to_english: 'English',
    dialect_label: 'Dialect',
    dialect_msa: 'Standard Arabic (MSA)',
    dialect_egypt: 'Egyptian Dialect (Masri)',
    dialect_saudi: 'Saudi Dialect (Khaleeji)',
    import_srt: 'Import SRT',
    srt_segments: 'Script Segments',
    generate_all: 'Generate All',
    clear_srt: 'Clear SRT',
    segment: 'Segment',
  }
};