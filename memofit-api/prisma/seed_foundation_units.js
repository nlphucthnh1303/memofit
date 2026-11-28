const fs = require('fs');
const path = require('path');

const UPLOADS_VOCAB_DIR = path.join(__dirname, '../uploads/vocab');

const MOTIF_SVGS = {
  office: '<rect x="16" y="20" width="64" height="52" rx="8" fill="#137A75"/><rect x="24" y="28" width="48" height="30" rx="4" fill="#E3F3F2"/><path d="M32 38h20M32 46h30" stroke="#137A75" stroke-width="3.5" stroke-linecap="round"/><circle cx="70" cy="64" r="12" fill="#FFC800"/><path d="M65 64l3 3 7-7" stroke="#6E4800" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  travel: '<circle cx="48" cy="48" r="32" fill="#E3F3F2"/><path d="M22 52l52-18-16 20 8 16-14-10-16 8z" fill="#137A75"/><circle cx="72" cy="28" r="8" fill="#FFC800"/>',
  daily: '<circle cx="48" cy="48" r="30" fill="#FFF7D6" stroke="#FFC800" stroke-width="4"/><path d="M48 30v18l12 8" stroke="#137A75" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="48" cy="48" r="4" fill="#137A75"/>',
  contract: '<rect x="20" y="14" width="52" height="66" rx="8" fill="#FFFFFF" stroke="#137A75" stroke-width="3.5"/><path d="M32 30h28M32 42h24M32 54h18" stroke="#137A75" stroke-width="3.5" stroke-linecap="round"/><circle cx="66" cy="66" r="14" fill="#FFC800"/><path d="M60 66l4 4 8-8" stroke="#6E4800" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  finance: '<rect x="16" y="18" width="64" height="60" rx="10" fill="#E3F3F2"/><path d="M28 62V48M44 62V36M60 62V28" stroke="#137A75" stroke-width="7" stroke-linecap="round"/><circle cx="68" cy="24" r="9" fill="#FFC800"/>',
  meeting: '<rect x="14" y="24" width="68" height="44" rx="10" fill="#E3F3F2"/><circle cx="34" cy="42" r="9" fill="#137A75"/><circle cx="62" cy="42" r="9" fill="#17968F"/><path d="M20 66c3-9 25-9 28 0M48 66c3-9 25-9 28 0" stroke="#137A75" stroke-width="4" stroke-linecap="round" fill="none"/>',
  luggage: '<rect x="24" y="28" width="48" height="46" rx="8" fill="#137A75"/><path d="M36 28v-8h24v8" stroke="#0A4C48" stroke-width="4" fill="none"/><rect x="34" y="42" width="28" height="6" rx="3" fill="#FFC800"/><rect x="34" y="54" width="20" height="6" rx="3" fill="#E3F3F2"/>',
  strategy: '<circle cx="48" cy="48" r="28" fill="#E3F3F2" stroke="#137A75" stroke-width="3.5"/><circle cx="48" cy="48" r="16" fill="#FFFFFF" stroke="#17968F" stroke-width="3.5"/><circle cx="48" cy="48" r="6" fill="#FFC800"/><path d="M64 32l12-12" stroke="#137A75" stroke-width="4" stroke-linecap="round"/>',
  warehouse: '<path d="M16 40l32-20 32 20v36H16z" fill="#E3F3F2" stroke="#137A75" stroke-width="3.5" stroke-linejoin="round"/><rect x="28" y="48" width="16" height="24" rx="2" fill="#137A75"/><rect x="50" y="56" width="16" height="16" rx="2" fill="#FFC800"/>',
  home: '<path d="M18 46L48 20l30 26v30H18z" fill="#E3F3F2" stroke="#137A75" stroke-width="3.5" stroke-linejoin="round"/><rect x="38" y="50" width="20" height="26" rx="3" fill="#137A75"/><circle cx="53" cy="63" r="2.5" fill="#FFC800"/>'
};

function writeSvgAsset(fileName, motifKey, bgHex, accentLabel) {
  fs.mkdirSync(UPLOADS_VOCAB_DIR, { recursive: true });
  const body = MOTIF_SVGS[motifKey] || MOTIF_SVGS.office;
  const labelSvg = accentLabel
    ? `<text x="48" y="90" text-anchor="middle" font-family="Nunito, sans-serif" font-size="10" font-weight="800" fill="#0D5753">${accentLabel.replace(/[<>&]/g, '')}</text>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><rect width="96" height="96" rx="20" fill="${bgHex}"/>${body}${labelSvg}</svg>`;
  fs.writeFileSync(path.join(UPLOADS_VOCAB_DIR, fileName), svg, 'utf8');
  return `/uploads/vocab/${fileName}`;
}

const UNIT_BLUEPRINTS = [
  {
    unit_number: 1,
    collectionTitle: 'Office & Workplace Essentials',
    title: 'Unit 1 · Giao tiếp & Vận hành Công sở',
    description: 'Làm chủ từ vựng phòng họp, báo cáo nội bộ, cộng tác nhóm và nâng cao hiệu suất làm việc.',
    cefr_level: 'A2',
    access_tier: 'FREE',
    motif: 'office',
    bgHex: '#F0F9F8',
    lessons: [
      {
        lesson_number: 1,
        title: 'Lesson 1.1 · Cuộc họp & Thông báo Nội bộ',
        topic_summary: 'Lên chương trình họp, ban hành biên bản và phối hợp thuyết trình cùng đồng nghiệp.',
        access_tier: 'FREE',
        motif: 'meeting',
        words: ['agenda', 'memorandum', 'colleague', 'presentation', 'feedback']
      },
      {
        lesson_number: 2,
        title: 'Lesson 1.2 · Báo cáo, Hạn chót & Hiệu suất',
        topic_summary: 'Nộp báo cáo đúng deadline, giám sát tiến độ và tối ưu quy trình xử lý công việc.',
        access_tier: 'FREE',
        motif: 'office',
        words: ['submit', 'supervise', 'efficient', 'deadline', 'efficiency']
      },
      {
        lesson_number: 3,
        title: 'Lesson 1.3 · Hợp tác & Chiến lược Dự án',
        topic_summary: 'Hoàn thành mục tiêu chung, trao đổi góc nhìn và đề xuất sáng kiến cải tiến.',
        access_tier: 'FREE',
        motif: 'strategy',
        words: ['accomplish', 'collaborate', 'perspective', 'initiative', 'strategy']
      }
    ]
  },
  {
    unit_number: 2,
    collectionTitle: 'Business Travel & Transit',
    title: 'Unit 2 · Công tác, Di chuyển & Lưu trú',
    description: 'Từ vựng thực tế cho lịch trình bay, thủ tục sân bay, đặt phòng khách sạn và di chuyển.',
    cefr_level: 'A2',
    access_tier: 'FREE',
    motif: 'travel',
    bgHex: '#EFF8F7',
    lessons: [
      {
        lesson_number: 1,
        title: 'Lesson 2.1 · Lịch trình & Thủ tục Chuyến bay',
        topic_summary: 'Đọc hiểu lịch bay, giờ khởi hành, thẻ lên tàu bay và điều phối hành khách.',
        access_tier: 'FREE',
        motif: 'travel',
        words: ['itinerary', 'boarding', 'departure', 'schedule', 'passenger']
      },
      {
        lesson_number: 2,
        title: 'Lesson 2.2 · Đặt phòng, Hành lý & Chỉ dẫn',
        topic_summary: 'Xác nhận đặt chỗ, quản lý hành lý và hỏi chỉ đường tại khu vực hội nghị.',
        access_tier: 'FREE',
        motif: 'luggage',
        words: ['reservation', 'confirm', 'accommodate', 'luggage', 'direction']
      },
      {
        lesson_number: 3,
        title: 'Lesson 2.3 · Chuyến đi Thực tế & Đề xuất',
        topic_summary: 'Hành trình công tác tiện lợi, khám phá địa phương và gợi ý dịch vụ tin cậy.',
        access_tier: 'FREE',
        motif: 'travel',
        words: ['journey', 'convenient', 'traditional', 'explore', 'souvenir', 'recommend']
      }
    ]
  },
  {
    unit_number: 3,
    collectionTitle: 'A1 Beginner Foundation Vocabulary',
    title: 'Unit 3 · Sinh hoạt & Giao tiếp Nền tảng',
    description: 'Củng cố vốn từ căn bản về nhịp sống hằng ngày, gia đình, mua sắm và hoạt động cuối tuần.',
    cefr_level: 'A1',
    access_tier: 'FREE',
    motif: 'home',
    bgHex: '#F4FAF9',
    lessons: [
      {
        lesson_number: 1,
        title: 'Lesson 3.1 · Nhịp sống Buổi sáng & Gia đình',
        topic_summary: 'Thói quen mỗi ngày, bữa sáng lành mạnh và sinh hoạt ấm cúng trong gia đình.',
        access_tier: 'FREE',
        motif: 'home',
        words: ['routine', 'breakfast', 'family', 'kitchen', 'healthy']
      },
      {
        lesson_number: 2,
        title: 'Lesson 3.2 · Cuối tuần, Mua sắm & Thời tiết',
        topic_summary: 'Sở thích cá nhân, mua sắm ở chợ địa phương và trò chuyện với hàng xóm.',
        access_tier: 'FREE',
        motif: 'daily',
        words: ['hobby', 'market', 'neighbor', 'weather', 'weekend']
      }
    ]
  },
  {
    unit_number: 4,
    collectionTitle: 'Contracts & Negotiations',
    title: 'Unit 4 · Hợp đồng, Đàm phán & Pháp lý',
    description: 'Hệ thống từ vựng chuyên sâu về điều khoản pháp lý, nghĩa vụ hợp đồng và gia hạn đối tác.',
    cefr_level: 'B1',
    access_tier: 'PRO',
    motif: 'contract',
    bgHex: '#FFFBEB',
    lessons: [
      {
        lesson_number: 1,
        title: 'Lesson 4.1 · Điều khoản & Nghĩa vụ Hợp đồng',
        topic_summary: 'Thỏa thuận thương mại, điều khoản bảo mật và yêu cầu tuân thủ quy chuẩn.',
        access_tier: 'PRO',
        motif: 'contract',
        words: ['agreement', 'clause', 'obligation', 'comply']
      },
      {
        lesson_number: 2,
        title: 'Lesson 4.2 · Thương thảo, Đề xuất & Gia hạn',
        topic_summary: 'Kỹ năng đàm phán điều kiện, trình bản đề xuất ngân sách và ký gia hạn.',
        access_tier: 'PRO',
        motif: 'meeting',
        words: ['negotiate', 'proposal', 'renew']
      }
    ]
  },
  {
    unit_number: 5,
    collectionTitle: 'Finance & Logistics',
    title: 'Unit 5 · Tài chính, Kho vận & Chiến lược B2',
    description: 'Từ vựng hóa đơn, kiểm kê kho bãi, chuỗi cung ứng và quản trị đổi mới doanh nghiệp.',
    cefr_level: 'B2',
    access_tier: 'PRO',
    motif: 'finance',
    bgHex: '#FFF8E1',
    lessons: [
      {
        lesson_number: 1,
        title: 'Lesson 5.1 · Hóa đơn, Hoàn tiền & Thu mua',
        topic_summary: 'Đối soát hóa đơn, hoàn trả công tác phí, dự báo doanh số và thu mua sỉ.',
        access_tier: 'PRO',
        motif: 'finance',
        words: ['invoice', 'reimburse', 'forecast', 'procurement']
      },
      {
        lesson_number: 2,
        title: 'Lesson 5.2 · Kho bãi, Lô hàng & Hạ tầng',
        topic_summary: 'Kiểm kê hàng tồn kho, điều phối lô hàng và nâng cao sức bật chuỗi cung ứng.',
        access_tier: 'PRO',
        motif: 'warehouse',
        words: ['inventory', 'shipment', 'infrastructure', 'resilience']
      },
      {
        lesson_number: 3,
        title: 'Lesson 5.3 · Đổi mới & Quản trị Bền vững',
        topic_summary: 'Phân tích dữ liệu toàn diện, triển khai giải pháp mới và đánh giá hiệu quả dài hạn.',
        access_tier: 'PRO',
        motif: 'strategy',
        words: ['sustainable', 'comprehensive', 'implement', 'subsequent', 'analytical', 'demonstrate', 'innovation', 'evaluate']
      }
    ]
  }
];

async function seedFoundationUnits(prisma) {
  for (const unitBp of UNIT_BLUEPRINTS) {
    const col = await prisma.collections.findFirst({
      where: { title: unitBp.collectionTitle, is_delete: '0' }
    });
    const unitImage = writeSvgAsset(`unit-${unitBp.unit_number}.svg`, unitBp.motif, unitBp.bgHex, `UNIT ${unitBp.unit_number}`);

    let unit = await prisma.foundation_units.findFirst({
      where: { unit_number: unitBp.unit_number, is_delete: '0' }
    });

    const unitPayload = {
      collection_id: col ? col.id : null,
      unit_number: unitBp.unit_number,
      title: unitBp.title,
      description: unitBp.description,
      cefr_level: unitBp.cefr_level,
      access_tier: unitBp.access_tier,
      image_url: unitImage,
      order_index: unitBp.unit_number,
      is_delete: '0'
    };

    if (!unit) {
      unit = await prisma.foundation_units.create({ data: unitPayload });
    } else {
      unit = await prisma.foundation_units.update({ where: { id: unit.id }, data: unitPayload });
    }

    for (const lessonBp of unitBp.lessons) {
      const lessonFile = `lesson-${unitBp.unit_number}-${lessonBp.lesson_number}.svg`;
      const lessonImage = writeSvgAsset(
        lessonFile,
        lessonBp.motif,
        unitBp.bgHex,
        `L${unitBp.unit_number}.${lessonBp.lesson_number}`
      );

      let lesson = await prisma.foundation_lessons.findFirst({
        where: {
          unit_id: unit.id,
          lesson_number: lessonBp.lesson_number,
          is_delete: '0'
        }
      });

      const lessonPayload = {
        unit_id: unit.id,
        lesson_number: lessonBp.lesson_number,
        title: lessonBp.title,
        topic_summary: lessonBp.topic_summary,
        image_url: lessonImage,
        order_index: lessonBp.lesson_number,
        access_tier: lessonBp.access_tier,
        is_delete: '0'
      };

      if (!lesson) {
        lesson = await prisma.foundation_lessons.create({ data: lessonPayload });
      } else {
        lesson = await prisma.foundation_lessons.update({ where: { id: lesson.id }, data: lessonPayload });
      }

      for (const word of lessonBp.words) {
        const wordSlug = word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const wordImage = writeSvgAsset(`word-${wordSlug}.svg`, lessonBp.motif, '#F4FAF9', word.toUpperCase());
        await prisma.vocabularies.updateMany({
          where: { word, is_delete: '0' },
          data: {
            lesson_id: lesson.id,
            image_url: wordImage
          }
        });
      }
    }
  }
}

module.exports = { seedFoundationUnits, writeSvgAsset };

if (require.main === module) {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  seedFoundationUnits(prisma)
    .then(() => prisma.$disconnect())
    .catch(async (err) => {
      console.error(err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
