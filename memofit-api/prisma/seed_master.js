const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { seedToeicFourSkills } = require('./seed_toeic_4skills');
const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);
  const learnerPasswordHash = await bcrypt.hash('Learner@123456', 10);

  const adminRoles = [
    { role_code: 'SUPER_ADMIN', name: 'Super Admin', description: 'System Administrator with full access', is_system: true },
    { role_code: 'ADMIN', name: 'Administrator', description: 'Operations Administrator', is_system: true },
    { role_code: 'CONTENT_CREATOR', name: 'Content Creator', description: 'Curriculum & Question Studio', is_system: true },
    { role_code: 'FINANCE_ADMIN', name: 'Finance Administrator', description: 'Order & PayOS Reconciliation', is_system: true },
    { role_code: 'CUSTOMER_SUPPORT', name: 'Customer Support', description: 'Learner CRM & Support', is_system: true }
  ];

  for (const role of adminRoles) {
    await prisma.admin_roles.upsert({
      where: { role_code: role.role_code },
      update: { name: role.name, description: role.description, is_system: role.is_system },
      create: role
    });
  }

  const systemConfigs = [
    { config_key: 'GEMINI_MODEL_DEFAULT', config_value: 'gemini-2.5-flash', data_type: 'STRING', is_public: true },
    { config_key: 'PRISMA_POOL_SIZE', config_value: '20', data_type: 'INTEGER', is_public: false },
    { config_key: 'DAILY_STUDY_TARGET_MINUTES', config_value: '15', data_type: 'INTEGER', is_public: true },
    { config_key: 'SRS_MAX_INTERVAL_DAYS', config_value: '365', data_type: 'INTEGER', is_public: false, description: 'Khoảng cách ôn tập SM-2 tối đa (ngày)' },
    { config_key: 'SM2_MASTERED_INTERVAL_DAYS', config_value: '21', data_type: 'INTEGER', is_public: false, description: 'Khoảng cách để coi một từ là đã thuộc (ngày)' }
  ];

  for (const cfg of systemConfigs) {
    await prisma.system_configurations.upsert({
      where: { config_key: cfg.config_key },
      update: {
        config_value: cfg.config_value,
        data_type: cfg.data_type,
        is_public: cfg.is_public,
        ...(cfg.description !== undefined && { description: cfg.description })
      },
      create: cfg
    });
  }

  const admin = await prisma.users.upsert({
    where: { email: 'admin@memofit.vn' },
    update: {
      username: 'admin',
      role: 'ADMIN',
      status: 'ACTIVE'
    },
    create: {
      email: 'admin@memofit.vn',
      username: 'admin',
      password_hash: adminPasswordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      current_streak: 15,
      longest_streak: 20
    }
  });

  const learner = await prisma.users.upsert({
    where: { email: 'learner@memofit.vn' },
    update: {
      username: 'learner',
      role: 'USER',
      status: 'ACTIVE'
    },
    create: {
      email: 'learner@memofit.vn',
      username: 'learner',
      password_hash: learnerPasswordHash,
      role: 'USER',
      status: 'ACTIVE',
      current_streak: 5,
      longest_streak: 12
    }
  });

  await prisma.user_study_goals.upsert({
    where: { user_id: learner.id },
    update: {
      daily_target_minutes: 15,
      daily_words_target: 10,
      target_band: 'B1'
    },
    create: {
      user: { connect: { id: learner.id } },
      daily_target_minutes: 15,
      daily_words_target: 10,
      target_band: 'B1'
    }
  });

  const plans = [
    {
      plan_code: 'PRO_1M',
      name: 'Gói 1 Tháng',
      description: 'Trải nghiệm toàn diện các tính năng nâng cao',
      price: 79000,
      duration_days: 30,
      is_active: true
    },
    {
      plan_code: 'PRO_6M',
      name: 'Gói 6 Tháng',
      description: 'Lựa chọn phổ biến nhất cho người học nghiêm túc',
      price: 399000,
      discount_price: 299000,
      duration_days: 180,
      is_active: true
    },
    {
      plan_code: 'PRO_1Y',
      name: 'Gói 1 Năm',
      description: 'Tiết kiệm tối đa và cam kết lộ trình dài hạn',
      price: 699000,
      discount_price: 499000,
      duration_days: 365,
      is_active: true
    }
  ];

  for (const p of plans) {
    await prisma.subscription_plans.upsert({
      where: { plan_code: p.plan_code },
      update: {
        name: p.name,
        description: p.description,
        price: p.price,
        discount_price: p.discount_price,
        duration_days: p.duration_days,
        is_active: p.is_active
      },
      create: p
    });
  }

  const collectionsData = [
    {
      band: 'A1',
      title: 'A1 Beginner Foundation Vocabulary',
      description: 'Từ vựng tiếng Anh giao tiếp cơ bản trình độ sơ cấp A1',
      vocabularies: [
        { word: 'routine', pos: 'noun', ipa: '/ruːˈtiːn/', meaning: 'thói quen hàng ngày', example_sentence: 'A healthy morning routine gives you energy.', example_meaning: 'Một thói quen buổi sáng lành mạnh mang lại cho bạn năng lượng.' },
        { word: 'breakfast', pos: 'noun', ipa: '/ˈbrek.fəst/', meaning: 'bữa ăn sáng', example_sentence: 'I always eat a warm breakfast before work.', example_meaning: 'Tôi luôn ăn bữa sáng nóng trước khi đi làm.' },
        { word: 'family', pos: 'noun', ipa: '/ˈfæm.əl.i/', meaning: 'gia đình', example_sentence: 'My family gathers for dinner every Sunday.', example_meaning: 'Gia đình tôi quây quần ăn tối mỗi Chủ nhật.' },
        { word: 'hobby', pos: 'noun', ipa: '/ˈhɒb.i/', meaning: 'sở thích', example_sentence: 'Reading books is my favorite hobby in my free time.', example_meaning: 'Đọc sách là sở thích yêu thích của tôi trong thời gian rảnh.' },
        { word: 'market', pos: 'noun', ipa: '/ˈmɑː.kɪt/', meaning: 'chợ, siêu thị', example_sentence: 'She buys fresh vegetables at the local market.', example_meaning: 'Cô ấy mua rau tươi ở chợ địa phương.' },
        { word: 'kitchen', pos: 'noun', ipa: '/ˈkɪtʃ.ən/', meaning: 'nhà bếp', example_sentence: 'They cook delicious meals in the modern kitchen.', example_meaning: 'Họ nấu những bữa ăn ngon trong căn bếp hiện đại.' },
        { word: 'neighbor', pos: 'noun', ipa: '/ˈneɪ.bər/', meaning: 'người hàng xóm', example_sentence: 'Our friendly neighbor often waters our plants.', example_meaning: 'Người hàng xóm thân thiện thường tưới cây cho chúng tôi.' },
        { word: 'weather', pos: 'noun', ipa: '/ˈweð.ər/', meaning: 'thời tiết', example_sentence: 'The weather is sunny and pleasant today.', example_meaning: 'Thời tiết hôm nay nắng ráo và dễ chịu.' },
        { word: 'weekend', pos: 'noun', ipa: '/ˈwiːk.end/', meaning: 'cuối tuần', example_sentence: 'We plan a short trip to the beach this weekend.', example_meaning: 'Chúng tôi lên kế hoạch một chuyến đi ngắn đến bãi biển cuối tuần này.' },
        { word: 'healthy', pos: 'adjective', ipa: '/ˈhel.θi/', meaning: 'khỏe mạnh, lành mạnh', example_sentence: 'Drinking water is good for a healthy body.', example_meaning: 'Uống nước rất tốt cho một cơ thể khỏe mạnh.' }
      ]
    },
    {
      band: 'A2',
      title: 'A2 Elementary Practical English',
      description: 'Từ vựng và ngữ cảnh giao tiếp thực tế trình độ sơ trung cấp A2',
      vocabularies: [
        { word: 'journey', pos: 'noun', ipa: '/ˈdʒɜː.ni/', meaning: 'hành trình, chuyến đi', example_sentence: 'The train journey through the mountains was scenic.', example_meaning: 'Chuyến hành trình bằng tàu hỏa qua những ngọn núi rất đẹp.' },
        { word: 'luggage', pos: 'noun', ipa: '/ˈlʌɡ.ɪdʒ/', meaning: 'hành lý', example_sentence: 'Passengers must keep their luggage with them at all times.', example_meaning: 'Hành khách phải luôn giữ hành lý bên mình.' },
        { word: 'passenger', pos: 'noun', ipa: '/ˈpæs.ən.dʒər/', meaning: 'hành khách', example_sentence: 'Each passenger received a bottle of water before departure.', example_meaning: 'Mỗi hành khách nhận được một chai nước trước khi khởi hành.' },
        { word: 'schedule', pos: 'noun', ipa: '/ˈʃedʒ.uːl/', meaning: 'lịch trình, thời gian biểu', example_sentence: 'The bus schedule changed for the summer season.', example_meaning: 'Lịch trình xe buýt đã thay đổi cho mùa hè.' },
        { word: 'direction', pos: 'noun', ipa: '/daɪˈrek.ʃən/', meaning: 'phương hướng, chỉ dẫn', example_sentence: 'The tourist asked for directions to the national museum.', example_meaning: 'Người khách du lịch đã hỏi đường đến bảo tàng quốc gia.' },
        { word: 'convenient', pos: 'adjective', ipa: '/kənˈviː.ni.ənt/', meaning: 'tiện lợi, thuận tiện', example_sentence: 'Living near the metro station is very convenient.', example_meaning: 'Sống gần ga tàu điện ngầm rất thuận tiện.' },
        { word: 'traditional', pos: 'adjective', ipa: '/trəˈdɪʃ.ən.əl/', meaning: 'truyền thống', example_sentence: 'They served traditional Vietnamese food at the festival.', example_meaning: 'Họ đã phục vụ món ăn truyền thống Việt Nam tại lễ hội.' },
        { word: 'explore', pos: 'verb', ipa: '/ɪkˈsplɔːr/', meaning: 'khám phá, thám hiểm', example_sentence: 'We want to explore the historic town on foot.', example_meaning: 'Chúng tôi muốn đi bộ khám phá thị trấn lịch sử.' },
        { word: 'souvenir', pos: 'noun', ipa: '/ˌsuː.vənˈɪər/', meaning: 'quà lưu niệm', example_sentence: 'She bought a silk scarf as a souvenir from her trip.', example_meaning: 'Cô ấy đã mua một chiếc khăn lụa làm quà lưu niệm từ chuyến đi.' },
        { word: 'recommend', pos: 'verb', ipa: '/ˌrek.əˈmend/', meaning: 'giới thiệu, gợi ý', example_sentence: 'The hotel receptionist recommended a quiet café nearby.', example_meaning: 'Lễ tân khách sạn đã gợi ý một quán cà phê yên tĩnh gần đó.' }
      ]
    },
    {
      band: 'B1',
      title: 'B1 Intermediate Workplace Communication',
      description: 'Từ vựng chuyên nghiệp cho môi trường làm việc và học tập độc lập B1',
      vocabularies: [
        { word: 'accomplish', pos: 'verb', ipa: '/əˈkʌm.plɪʃ/', meaning: 'hoàn thành, đạt được', example_sentence: 'With clear planning, the team accomplished the project ahead of schedule.', example_meaning: 'Nhờ kế hoạch rõ ràng, cả nhóm đã hoàn thành dự án trước thời hạn.' },
        { word: 'negotiate', pos: 'verb', ipa: '/nəˈɡoʊ.ʃi.eɪt/', meaning: 'đàm phán, thương lượng', example_sentence: 'The manager negotiated flexible working hours for the staff.', example_meaning: 'Người quản lý đã đàm phán giờ làm việc linh hoạt cho nhân viên.' },
        { word: 'collaborate', pos: 'verb', ipa: '/kəˈlæb.ə.reɪt/', meaning: 'hợp tác, cộng tác', example_sentence: 'Engineers and designers collaborate closely to improve user experience.', example_meaning: 'Các kỹ sư và nhà thiết kế cộng tác chặt chẽ để cải thiện trải nghiệm người dùng.' },
        { word: 'perspective', pos: 'noun', ipa: '/pɚˈspek.tɪv/', meaning: 'góc nhìn, quan điểm', example_sentence: 'Listening to customer feedback provides a valuable business perspective.', example_meaning: 'Lắng nghe phản hồi của khách hàng mang lại một góc nhìn kinh doanh quý giá.' },
        { word: 'deadline', pos: 'noun', ipa: '/ˈded.laɪn/', meaning: 'hạn chót', example_sentence: 'All team members must respect the project deadline.', example_meaning: 'Mọi thành viên trong nhóm phải tôn trọng hạn chót của dự án.' },
        { word: 'efficiency', pos: 'noun', ipa: '/ɪˈfɪʃ.ən.si/', meaning: 'hiệu suất, tính hiệu quả', example_sentence: 'Modern software tools increase office efficiency and reduce errors.', example_meaning: 'Các công cụ phần mềm hiện đại tăng hiệu suất văn phòng và giảm thiểu sai sót.' },
        { word: 'presentation', pos: 'noun', ipa: '/ˌprez.ənˈteɪ.ʃən/', meaning: 'bài thuyết trình', example_sentence: 'Her marketing presentation impressed the international investors.', example_meaning: 'Bài thuyết trình tiếp thị của cô ấy đã gây ấn tượng với các nhà đầu tư quốc tế.' },
        { word: 'feedback', pos: 'noun', ipa: '/ˈfiːd.bæk/', meaning: 'phản hồi, ý kiến đánh giá', example_sentence: 'Constructive feedback helps employees develop professional skills.', example_meaning: 'Phản hồi mang tính xây dựng giúp nhân viên phát triển kỹ năng chuyên môn.' },
        { word: 'initiative', pos: 'noun', ipa: '/ɪˈnɪʃ.ə.tɪv/', meaning: 'sáng kiến, tính chủ động', example_sentence: 'Taking initiative in problem solving shows leadership potential.', example_meaning: 'Chủ động trong việc giải quyết vấn đề thể hiện tiềm năng lãnh đạo.' },
        { word: 'strategy', pos: 'noun', ipa: '/ˈstræt.ə.dʒi/', meaning: 'chiến lược', example_sentence: 'The company adopted a digital marketing strategy to reach young consumers.', example_meaning: 'Công ty đã áp dụng chiến lược tiếp thị kỹ thuật số để tiếp cận người tiêu dùng trẻ.' }
      ]
    },
    {
      band: 'B2',
      title: 'B2 Upper-Intermediate Academic & Leadership',
      description: 'Từ vựng học thuật, phân tích chiến lược và tư duy phản biện B2',
      vocabularies: [
        { word: 'sustainable', pos: 'adjective', ipa: '/səˈsteɪ.nə.bəl/', meaning: 'bền vững', example_sentence: 'Corporations must invest in sustainable renewable energy solutions.', example_meaning: 'Các tập đoàn phải đầu tư vào các giải pháp năng lượng tái tạo bền vững.' },
        { word: 'comprehensive', pos: 'adjective', ipa: '/ˌkɑːm.prəˈhen.sɪv/ ', meaning: 'toàn diện, bao quát', example_sentence: 'The university conducted a comprehensive study on climate change.', example_meaning: 'Trường đại học đã tiến hành một nghiên cứu toàn diện về biến đổi khí hậu.' },
        { word: 'implement', pos: 'verb', ipa: '/ˈɪm.plə.ment/', meaning: 'triển khai, thực thi', example_sentence: 'The government implemented new policies to stimulate economic growth.', example_meaning: 'Chính phủ đã triển khai các chính sách mới để kích thích tăng trưởng kinh tế.' },
        { word: 'subsequent', pos: 'adjective', ipa: '/ˈsʌb.sɪ.kwənt/', meaning: 'tiếp theo sau, xảy ra sau đó', example_sentence: 'The initial trial succeeded, and subsequent tests confirmed the safety.', example_meaning: 'Thử nghiệm ban đầu thành công và các thử nghiệm sau đó đã xác nhận tính an toàn.' },
        { word: 'analytical', pos: 'adjective', ipa: '/ˌæn.əˈlɪt.ɪ.kəl/', meaning: 'thuộc về phân tích', example_sentence: 'Data scientists require rigorous analytical skills to interpret trends.', example_meaning: 'Các nhà khoa học dữ liệu cần kỹ năng phân tích nghiêm ngặt để giải thích xu hướng.' },
        { word: 'demonstrate', pos: 'verb', ipa: '/ˈdem.ən.streɪt/', meaning: 'chứng minh, thể hiện', example_sentence: 'The experiment demonstrated a significant decrease in carbon emissions.', example_meaning: 'Thí nghiệm đã chứng minh sự sụt giảm đáng kể về lượng khí thải carbon.' },
        { word: 'infrastructure', pos: 'noun', ipa: '/ˈɪn.frəˌstrʌk.tʃɚ/', meaning: 'cơ sở hạ tầng', example_sentence: 'Investment in public transport infrastructure drives economic productivity.', example_meaning: 'Đầu tư vào cơ sở hạ tầng giao thông công cộng thúc đẩy năng suất kinh tế.' },
        { word: 'innovation', pos: 'noun', ipa: '/ˌɪn.əˈveɪ.ʃən/', meaning: 'sự đổi mới, sáng tạo', example_sentence: 'Technological innovation transforms traditional healthcare delivery.', example_meaning: 'Đổi mới công nghệ chuyển đổi việc cung cấp dịch vụ y tế truyền thống.' },
        { word: 'evaluate', pos: 'verb', ipa: '/ɪˈvæl.ju.eɪt/', meaning: 'đánh giá, định lượng', example_sentence: 'Researchers evaluate clinical outcomes using standardized metrics.', example_meaning: 'Các nhà nghiên cứu đánh giá kết quả lâm sàng bằng các chỉ số chuẩn hóa.' },
        { word: 'resilience', pos: 'noun', ipa: '/rɪˈzɪl.jəns/', meaning: 'khả năng phục hồi, kiên cường', example_sentence: 'Supply chain resilience protects businesses against global disruptions.', example_meaning: 'Khả năng phục hồi của chuỗi cung ứng bảo vệ doanh nghiệp trước các gián đoạn toàn cầu.' }
      ]
    }
  ];

  const collectionMap = {};
  const allCreatedVocabs = [];

  for (const c of collectionsData) {
    let col = await prisma.collections.findFirst({
      where: { title: c.title, is_delete: '0' }
    });

    if (!col) {
      col = await prisma.collections.create({
        data: {
          title: c.title,
          description: c.description,
          is_public: true,
          is_system: true
        }
      });
    } else {
      col = await prisma.collections.update({
        where: { id: col.id },
        data: {
          description: c.description,
          is_public: true,
          is_system: true
        }
      });
    }

    collectionMap[c.band] = col;

    for (const v of c.vocabularies) {
      const vocab = await prisma.vocabularies.upsert({
        where: {
          word_pos_collection_id: {
            word: v.word,
            pos: v.pos,
            collection_id: col.id
          }
        },
        update: {
          ipa: v.ipa,
          meaning: v.meaning,
          example_sentence: v.example_sentence,
          example_meaning: v.example_meaning,
          is_delete: '0'
        },
        create: {
          collection_id: col.id,
          word: v.word,
          pos: v.pos,
          ipa: v.ipa,
          meaning: v.meaning,
          example_sentence: v.example_sentence,
          example_meaning: v.example_meaning,
          is_delete: '0'
        }
      });
      allCreatedVocabs.push(vocab);
    }
  }

  const dueVocabs = allCreatedVocabs.slice(0, 6);
  for (const v of dueVocabs) {
    const existingProgress = await prisma.user_vocabulary_progress.findFirst({
      where: {
        user_id: learner.id,
        vocabulary_id: v.id
      }
    });

    if (!existingProgress) {
      await prisma.user_vocabulary_progress.create({
        data: {
          users: { connect: { id: learner.id } },
          vocabularies: { connect: { id: v.id } },
          repetitions: 1,
          ease_factor: 2.5,
          interval_days: 1,
          next_review_date: new Date(Date.now() - 3600000),
          status: 'learning',
          is_delete: '0'
        }
      });
    }
  }

  const pathsData = [
    {
      target_band: 'A1',
      title: 'Lộ Trình A1 - Sơ Cấp Nền Tảng',
      description: 'Nền tảng phát âm và từ vựng cơ bản',
      order_index: 1,
      stages: [
        {
          order_index: 1,
          title: 'Ải 1: Thói Quen Buổi Sáng Lành Mạnh',
          passage: {
            title: 'Daily Morning Habits',
            level: 'A1',
            content: "Every morning, Anna starts her day early at six o'clock. She believes that a healthy morning routine sets a positive mood for the entire day. First, she drinks a glass of warm water. Next, she walks into the bright kitchen to prepare breakfast. She likes making eggs, fresh toast, and green tea. While eating, she reads the morning news on her phone. Starting the morning calmly helps her feel energized and ready for school or work without rushing. Finally, she packs her bag and puts on a comfortable jacket before opening the front door."
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What time does Anna start her day?',
              options: ["At six o'clock", "At seven o'clock", "At eight o'clock", "At five o'clock"],
              correct_answer: "At six o'clock",
              explanation: "The passage explicitly states that Anna starts her day early at six o'clock."
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Where does Anna prepare her breakfast?',
              options: ['In the kitchen', 'In the bedroom', 'In the garden', 'At a restaurant'],
              correct_answer: 'In the kitchen',
              explanation: 'Anna walks into the bright kitchen to prepare breakfast.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What does Anna like making for breakfast?',
              options: ['Eggs, toast, and green tea', 'Pizza and soda', 'Soup and rice', 'Cereal and coffee'],
              correct_answer: 'Eggs, toast, and green tea',
              explanation: 'She likes making eggs, fresh toast, and green tea.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What does Anna believe about a healthy morning routine?',
              options: ['It sets a positive mood for the entire day', 'It makes her late for school', 'It is very boring', 'It requires three hours'],
              correct_answer: 'It sets a positive mood for the entire day',
              explanation: 'She believes that a healthy morning routine sets a positive mood for the entire day.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'She walks into the bright ___ to prepare breakfast.',
              options: ['kitchen', 'bedroom', 'office', 'bathroom'],
              correct_answer: 'kitchen',
              explanation: 'The passage mentions she walks into the bright kitchen to prepare breakfast.'
            }
          ]
        },
        {
          order_index: 2,
          title: 'Ải 2: Khu Phố & Chợ Địa Phương',
          passage: {
            title: 'Neighborhood and Community',
            level: 'A1',
            content: 'Living in a friendly community makes daily life comfortable and enjoyable. Every weekend, David visits the local farmers market near his apartment. He enjoys buying sweet fruits, fresh vegetables, and handmade bread from local vendors. On the way home, he often meets his kind neighbor, Mrs. Green. They talk about their gardens and the pleasant morning weather. Good neighbors help each other whenever someone is traveling or needs assistance. Having helpful people nearby creates a safe, warm, and welcoming neighborhood for everyone.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Where does David go every weekend?',
              options: ['The local farmers market', 'The cinema', 'The sports club', 'The railway station'],
              correct_answer: 'The local farmers market',
              explanation: 'David visits the local farmers market near his apartment every weekend.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Who does David often meet on his way home?',
              options: ['His neighbor Mrs Green', 'His teacher', 'His doctor', 'His manager'],
              correct_answer: 'His neighbor Mrs Green',
              explanation: 'On the way home he often meets his kind neighbor Mrs. Green.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What do David and Mrs. Green talk about?',
              options: ['Their gardens and the weather', 'Their office jobs', 'Sports matches', 'Car repairs'],
              correct_answer: 'Their gardens and the weather',
              explanation: 'They talk about their gardens and the pleasant morning weather.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What creates a welcoming neighborhood according to the text?',
              options: ['Helpful people nearby', 'Expensive houses', 'Fast traffic', 'Tall apartment buildings'],
              correct_answer: 'Helpful people nearby',
              explanation: 'The text states that having helpful people nearby creates a safe, warm, and welcoming neighborhood.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Every ___ David visits the local farmers market near his apartment.',
              options: ['weekend', 'midnight', 'winter', 'decade'],
              correct_answer: 'weekend',
              explanation: 'The passage explicitly states: Every weekend, David visits the local farmers market.'
            }
          ]
        },
        {
          order_index: 3,
          title: 'Ải 3: Gia Đình & Sở Thích Cuối Tuần',
          passage: {
            title: 'Family and Leisure Hobbies',
            level: 'A1',
            content: 'Spending time with family is important for maintaining happiness and close relationships. On sunny Sundays, when the weather is warm, Lucas and his family spend the afternoon in the central park. Everyone enjoys a different leisure hobby. Lucas likes taking photos of nature, while his sister paints pictures of colorful flowers. Their parents prefer sitting on the green grass and reading books. In the late afternoon, they eat homemade sandwiches together. These relaxing weekend activities help the family connect and create joyful memories.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'When does Lucas spend the afternoon in the central park?',
              options: ['On sunny Sundays', 'On rainy Mondays', 'On cold Friday nights', 'On busy Wednesdays'],
              correct_answer: 'On sunny Sundays',
              explanation: 'The text specifies that they spend the afternoon in the park on sunny Sundays.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: "What is Lucas's favorite leisure hobby mentioned in the passage?",
              options: ['Taking photos of nature', 'Playing guitar', 'Cooking soup', 'Fishing'],
              correct_answer: 'Taking photos of nature',
              explanation: 'Lucas likes taking photos of nature.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: "What does Lucas's sister do in the park?",
              options: ['Paints pictures of flowers', 'Takes photos', 'Plays tennis', 'Rides a bicycle'],
              correct_answer: 'Paints pictures of flowers',
              explanation: 'His sister paints pictures of colorful flowers.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What do their parents prefer doing?',
              options: ['Reading books on the grass', 'Running around the lake', 'Sleeping in the car', 'Selling sandwiches'],
              correct_answer: 'Reading books on the grass',
              explanation: 'Their parents prefer sitting on the green grass and reading books.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Spending time with ___ is important for maintaining happiness.',
              options: ['family', 'enemies', 'strangers', 'machines'],
              correct_answer: 'family',
              explanation: 'The text starts with: Spending time with family is important for maintaining happiness.'
            }
          ]
        }
      ]
    },
    {
      target_band: 'A2',
      title: 'Lộ Trình A2 - Giao Tiếp Cơ Bản',
      description: 'Xây dựng phản xạ đàm thoại hàng ngày',
      order_index: 2,
      stages: [
        {
          order_index: 1,
          title: 'Ải 1: Phương Tiện Giao Thông Công Cộng',
          passage: {
            title: 'Navigating Public Transit',
            level: 'A2',
            content: 'Public transportation in modern cities offers a convenient way to travel without driving. Yesterday, Mark checked the train schedule online before heading to the central railway station. He bought a digital ticket on his smartphone to save time. At the platform, every passenger waited patiently behind the yellow safety line. The train arrived right on time, and Mark found a comfortable window seat. During the one-hour journey, he enjoyed reading his favorite travel novel while watching the green countryside pass by. Taking the train reduced his travel stress significantly.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why did Mark check the train schedule before leaving?',
              options: ['To check departure times and save time', 'To cancel his ticket', 'To buy a car', 'To complain about delays'],
              correct_answer: 'To check departure times and save time',
              explanation: 'Mark checked the schedule online before heading to the station to organize his journey.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Where did passengers wait at the platform?',
              options: ['Behind the yellow safety line', 'Inside the luggage room', 'On the railway tracks', 'Outside in the rain'],
              correct_answer: 'Behind the yellow safety line',
              explanation: 'Every passenger waited patiently behind the yellow safety line.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: "How long was Mark's train journey?",
              options: ['One hour', 'Three hours', 'Ten minutes', 'Five hours'],
              correct_answer: 'One hour',
              explanation: 'The passage mentions the one-hour journey during which he read his novel.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did Mark do during the journey?',
              options: ['Read a travel novel', 'Prepared lunch', 'Slept the entire time', 'Fixed the window'],
              correct_answer: 'Read a travel novel',
              explanation: 'During the one-hour journey, he enjoyed reading his favorite travel novel.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Public transportation in modern cities offers a ___ way to travel without driving.',
              options: ['convenient', 'dangerous', 'hopeless', 'harmful'],
              correct_answer: 'convenient',
              explanation: 'The text begins: Public transportation in modern cities offers a convenient way to travel.'
            }
          ]
        },
        {
          order_index: 2,
          title: 'Ải 2: Thủ Tục Sân Bay & Hành Lý',
          passage: {
            title: 'Airport Procedures and Luggage',
            level: 'A2',
            content: 'Navigating a large international airport can seem confusing at first, but clear signs provide helpful directions throughout the terminal. When Emily arrived at the airport, she immediately walked to the check-in counter to weigh her heavy luggage. The airline staff verified her passport and printed her boarding pass. Next, Emily proceeded through airport security where every passenger places bags onto the conveyor belt. After completing the security check, Emily followed the gate directions to her departure lounge. Knowing the airport procedures beforehand makes air travel much smoother.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why did Emily walk to the check-in counter?',
              options: ['To weigh her luggage and check in', 'To eat dinner', 'To buy new shoes', 'To rent a car'],
              correct_answer: 'To weigh her luggage and check in',
              explanation: 'Emily walked to the counter to weigh her heavy luggage and get her boarding pass.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did airline staff verify?',
              options: ['Her passport', 'Her driver license', 'Her school grades', 'Her hotel receipt'],
              correct_answer: 'Her passport',
              explanation: 'The airline staff verified her passport and printed her boarding pass.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What helps travelers find their way in the terminal?',
              options: ['Clear signs providing directions', 'Loud announcements', 'Colored balloons', 'Taxi drivers'],
              correct_answer: 'Clear signs providing directions',
              explanation: 'The text states clear signs provide helpful directions throughout the terminal.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Where did Emily go after passing security?',
              options: ['To her departure lounge', 'To the taxi stand', 'Back to her home', 'To the baggage claim'],
              correct_answer: 'To her departure lounge',
              explanation: 'Emily followed the gate directions to her departure lounge.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'When Emily arrived at the airport, she weighed her heavy ___.',
              options: ['luggage', 'bicycle', 'piano', 'furniture'],
              correct_answer: 'luggage',
              explanation: 'Emily immediately walked to the check-in counter to weigh her heavy luggage.'
            }
          ]
        },
        {
          order_index: 3,
          title: 'Ải 3: Khám Phá Văn Hóa & Quà Lưu Niệm',
          passage: {
            title: 'Cultural Exploration and Souvenirs',
            level: 'A2',
            content: 'Visiting ancient towns allows travelers to explore unique cultures and historical architecture. During her holiday in Hoi An, Sarah joined a walking tour to discover historic houses and wooden bridges. A local guide recommended visiting the lantern workshop in the evening. There, artisans crafted colorful paper lanterns using traditional techniques passed down through generations. Sarah watched the craftsman carefully bend bamboo sticks and glue bright silk cloth. Before leaving the workshop, she purchased a delicate blue lantern as a souvenir. It was a wonderful reminder of Vietnamese cultural beauty and artistry.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did Sarah join during her holiday in Hoi An?',
              options: ['A walking tour', 'A bicycle race', 'A cooking exam', 'A boat marathon'],
              correct_answer: 'A walking tour',
              explanation: 'Sarah joined a walking tour to discover historic houses and wooden bridges.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did the local guide recommend visiting?',
              options: ['The lantern workshop in the evening', 'The railway museum', 'The modern shopping mall', 'The airport lounge'],
              correct_answer: 'The lantern workshop in the evening',
              explanation: 'A local guide recommended visiting the lantern workshop in the evening.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What materials were used to craft the traditional lanterns?',
              options: ['Bamboo sticks and silk cloth', 'Steel and plastic', 'Glass and ceramic', 'Leather and silver'],
              correct_answer: 'Bamboo sticks and silk cloth',
              explanation: 'The craftsman carefully bent bamboo sticks and glued bright silk cloth.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What souvenir did Sarah purchase?',
              options: ['A delicate blue lantern', 'A wooden sculpture', 'A silver coin', 'A ceramic plate'],
              correct_answer: 'A delicate blue lantern',
              explanation: 'She purchased a delicate blue lantern as a souvenir.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Artisans crafted colorful paper lanterns using ___ techniques passed down through generations.',
              options: ['traditional', 'accidental', 'unusable', 'broken'],
              correct_answer: 'traditional',
              explanation: 'The passage says artisans crafted colorful paper lanterns using traditional techniques.'
            }
          ]
        }
      ]
    },
    {
      target_band: 'B1',
      title: 'Lộ Trình B1 - Độc Lập Ngôn Ngữ',
      description: 'Thành thạo đọc hiểu và giao tiếp công sở',
      order_index: 3,
      stages: [
        {
          order_index: 1,
          title: 'Ải 1: Cộng Tác Đa Chức Năng',
          passage: {
            title: 'Cross-functional Team Collaboration',
            level: 'B1',
            content: 'Effective project management depends heavily on how well multidisciplinary teams collaborate in everyday operations. When software developers, product managers, and UI designers work together, each member brings a distinct professional perspective to product discussions. During the quarterly sprint, our team faced a tight project deadline to launch the mobile application update. By conducting short daily briefings and maintaining transparent communication channels, everyone stayed focused on critical milestones. Consequently, we managed to accomplish all product deliverable targets three days before the scheduled release date. Mutual trust and clear task allocation proved vital to achieving our shared organizational objectives.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What is essential for multidisciplinary teams according to the passage?',
              options: ['Collaborating effectively in everyday operations', 'Working in complete isolation', 'Ignoring project timelines', 'Avoiding team discussions'],
              correct_answer: 'Collaborating effectively in everyday operations',
              explanation: 'The passage emphasizes how well multidisciplinary teams collaborate in everyday operations.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why is having different roles beneficial during sprint meetings?',
              options: ['Each member brings a distinct professional perspective', 'It creates unnecessary debates', 'It delays product releases', 'It eliminates the need for software code'],
              correct_answer: 'Each member brings a distinct professional perspective',
              explanation: 'The text states each member brings a distinct professional perspective to product discussions.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'How much earlier did the team finish their deliverables?',
              options: ['Three days before the release date', 'Two weeks late', 'Exactly on the deadline hour', 'One month early'],
              correct_answer: 'Three days before the release date',
              explanation: 'They accomplished all targets three days before the scheduled release date.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What two factors proved vital to achieving organizational goals?',
              options: ['Mutual trust and clear task allocation', 'Expensive offices and bonuses', 'Strict penalties and overtime', 'Working without design plans'],
              correct_answer: 'Mutual trust and clear task allocation',
              explanation: 'The conclusion points out mutual trust and clear task allocation proved vital.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'The team faced a tight project ___ to launch the mobile application update.',
              options: ['deadline', 'vacation', 'celebration', 'hobby'],
              correct_answer: 'deadline',
              explanation: 'The text explicitly mentions facing a tight project deadline.'
            }
          ]
        },
        {
          order_index: 2,
          title: 'Ải 2: Đàm Phán & Chiến Lược Cung Ứng',
          passage: {
            title: 'Strategic Negotiations and Client Management',
            level: 'B1',
            content: 'Modern businesses must constantly refine their corporate strategy to thrive in competitive global markets. Last month, our commercial director had to negotiate a multi-year supplier partnership under strict financial limitations. Rather than focusing solely on reducing raw material prices, both parties discussed methods to streamline supply chain logistics and improve operational efficiency. By sharing warehouse facilities and coordinating freight schedules, they established a mutually beneficial agreement that minimized delivery risks. This strategic approach demonstrated that successful negotiation requires understanding mutual partner priorities rather than treating business discussions as zero-sum financial competitions.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did the commercial director have to negotiate last month?',
              options: ['A multi-year supplier partnership', 'An office lease cancellation', 'An employment termination', 'A computer hardware refund'],
              correct_answer: 'A multi-year supplier partnership',
              explanation: 'The director had to negotiate a multi-year supplier partnership under strict limitations.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did both parties focus on instead of only reducing prices?',
              options: ['Streamlining logistics and improving efficiency', 'Increasing executive salaries', 'Ending product manufacturing', 'Advertising on television'],
              correct_answer: 'Streamlining logistics and improving efficiency',
              explanation: 'Both parties discussed methods to streamline supply chain logistics and improve operational efficiency.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'How did they minimize delivery risks?',
              options: ['Sharing warehouse facilities and coordinating schedules', 'Hiring more drivers', 'Canceling overseas shipments', 'Storing inventory outdoors'],
              correct_answer: 'Sharing warehouse facilities and coordinating schedules',
              explanation: 'By sharing warehouse facilities and coordinating freight schedules, they minimized delivery risks.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What does successful negotiation require according to the author?',
              options: ['Understanding mutual partner priorities', 'Demanding immediate price cuts', 'Threatening legal lawsuits', 'Refusing compromise'],
              correct_answer: 'Understanding mutual partner priorities',
              explanation: 'The passage argues successful negotiation requires understanding mutual partner priorities.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Modern businesses must constantly refine their corporate ___ to thrive in competitive markets.',
              options: ['strategy', 'accident', 'leisure', 'rumor'],
              correct_answer: 'strategy',
              explanation: 'The text opens with: Modern businesses must constantly refine their corporate strategy.'
            }
          ]
        },
        {
          order_index: 3,
          title: 'Ải 3: Thuyết Trình & Văn Hóa Phản Hồi',
          passage: {
            title: 'Professional Presentations and Feedback Culture',
            level: 'B1',
            content: 'Delivering an engaging presentation is a core capability for aspiring corporate leaders. Yesterday afternoon, Clara presented a comprehensive customer retention initiative to the department executive committee. She structured her slides with clear visual charts, concise case studies, and practical implementation timelines. After concluding her speech, Clara actively solicited critical feedback from senior managers to discover potential blind spots in her analysis. Welcoming constructive input helped her refine the project scope and reinforce implementation safeguards. Cultivating a transparent feedback culture encourages employees to propose innovative workplace solutions without fearing negative evaluation.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: "What was the subject of Clara's presentation?",
              options: ['A customer retention initiative', 'An office renovation plan', 'An annual vacation schedule', 'A tax deduction tutorial'],
              correct_answer: 'A customer retention initiative',
              explanation: 'Clara presented a comprehensive customer retention initiative to the committee.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'How did Clara structure her presentation slides?',
              options: ['With visual charts, case studies, and timelines', 'With long unbroken paragraphs', 'With animated cartoons only', 'Without any factual data'],
              correct_answer: 'With visual charts, case studies, and timelines',
              explanation: 'She structured her slides with clear visual charts, concise case studies, and practical implementation timelines.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why did Clara solicit feedback from senior managers?',
              options: ['To discover potential blind spots in her analysis', 'To ask for an immediate promotion', 'To complain about teammates', 'To avoid finishing the project'],
              correct_answer: 'To discover potential blind spots in her analysis',
              explanation: 'She solicited critical feedback from senior managers to discover potential blind spots.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What benefit does a transparent feedback culture provide?',
              options: ['Encourages innovative workplace solutions', 'Reduces working hours to zero', 'Eliminates all company meetings', 'Forces employees to work alone'],
              correct_answer: 'Encourages innovative workplace solutions',
              explanation: 'The text states cultivating a transparent feedback culture encourages innovative workplace solutions.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Constructive ___ helps employees develop professional skills and identify weaknesses.',
              options: ['feedback', 'gossip', 'silence', 'hesitation'],
              correct_answer: 'feedback',
              explanation: 'Welcoming constructive feedback / input helps employees refine their work.'
            }
          ]
        }
      ]
    },
    {
      target_band: 'B2',
      title: 'Lộ Trình B2 - Tự Tin Chuyên Nghiệp',
      description: 'Luyện đề TOEIC và phản xạ học thuật',
      order_index: 4,
      stages: [
        {
          order_index: 1,
          title: 'Ải 1: Cơ Sở Hạ Tầng Đô Thị Bền Vững',
          passage: {
            title: 'Sustainable Urban Infrastructure',
            level: 'B2',
            content: 'Rapid worldwide urbanization requires municipal authorities to rethink how modern cities develop sustainable infrastructure. Traditional construction models consume enormous resources and generate excessive greenhouse emissions. To address environmental degradation, several metropolitan administrations have resolved to implement green building standards and invest extensively in electrified mass transit systems. Technological innovation in intelligent traffic management has already reduced urban congestion while cutting fuel consumption significantly. Urban planners emphasize that long-term municipal viability depends on balancing economic expansion with ecological preservation. When civic leaders prioritize eco-friendly architecture and renewable power grids, they safeguard the living standards of subsequent generations.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why must municipal authorities rethink urban development?',
              options: ['To build sustainable infrastructure and curb emissions', 'To ban all private vehicle manufacturing', 'To demolish historic downtown landmarks', 'To relocate residents into rural villages'],
              correct_answer: 'To build sustainable infrastructure and curb emissions',
              explanation: 'Urbanization requires authorities to rethink development to establish sustainable infrastructure and mitigate environmental degradation.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What have metropolitan administrations resolved to implement?',
              options: ['Green building standards and electrified mass transit', 'Higher taxes on pedestrian walkways', 'Mandatory overtime for bus drivers', 'Subsidies for fossil fuel refineries'],
              correct_answer: 'Green building standards and electrified mass transit',
              explanation: 'The text states administrations resolved to implement green building standards and electrified mass transit.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'How has technological innovation assisted urban traffic?',
              options: ['Reduced congestion while cutting fuel consumption', 'Doubled commute times for suburban workers', 'Forced all drivers to register daily', 'Caused widespread communication blackouts'],
              correct_answer: 'Reduced congestion while cutting fuel consumption',
              explanation: 'Intelligent traffic management has reduced urban congestion while cutting fuel consumption significantly.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What defines long-term municipal viability according to urban planners?',
              options: ['Balancing economic expansion with ecological preservation', 'Maximizing commercial billboard advertisements', 'Ignoring future generations in fiscal budgets', 'Constructing only luxury private residences'],
              correct_answer: 'Balancing economic expansion with ecological preservation',
              explanation: 'Planners emphasize long-term viability depends on balancing economic expansion with ecological preservation.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Civic leaders must invest in ___ infrastructure to ensure long-term environmental viability.',
              options: ['sustainable', 'fragile', 'hazardous', 'obsolete'],
              correct_answer: 'sustainable',
              explanation: 'The passage focuses on developing sustainable infrastructure.'
            }
          ]
        },
        {
          order_index: 2,
          title: 'Ải 2: Nghiên Cứu Phân Tích & Đánh Giá',
          passage: {
            title: 'Analytical Research and Systematic Evaluation',
            level: 'B2',
            content: 'Academic researchers conducting scientific investigations must employ rigorous analytical methods to guarantee the reliability of their findings. Before publishing experimental results, the research team initiated a comprehensive literature review to understand existing scientific knowledge. They gathered extensive quantitative data from international field surveys and utilized advanced statistical modeling to evaluate causal relationships between social factors. The empirical data demonstrated that community education programs substantially improve regional public health outcomes. Peer reviewers commended the investigation for its methodical documentation and transparent data verification protocols. Adhering to strict academic standards ensures that subsequent empirical research builds upon verified theoretical foundations.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why must researchers employ rigorous analytical methods?',
              options: ['To guarantee the reliability of their findings', 'To finish their paperwork faster', 'To avoid sharing experimental data', 'To replace laboratory equipment'],
              correct_answer: 'To guarantee the reliability of their findings',
              explanation: 'The text states researchers must employ analytical methods to guarantee the reliability of their findings.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What step did the team take before publishing their results?',
              options: ['Initiated a comprehensive literature review', 'Applied for patent trademarks immediately', 'Distributed unverified rumors online', 'Closed down the research facility'],
              correct_answer: 'Initiated a comprehensive literature review',
              explanation: 'Before publishing, the research team initiated a comprehensive literature review.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What did the empirical findings demonstrate?',
              options: ['Community education substantially improves public health', 'Public health programs are ineffective', 'Statistical models cannot interpret surveys', 'Education has no measurable societal impact'],
              correct_answer: 'Community education substantially improves public health',
              explanation: 'The empirical data demonstrated that community education programs substantially improve regional public health outcomes.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'Why did peer reviewers commend the investigation?',
              options: ['For methodical documentation and transparent verification', 'For using handwritten calculations', 'For completing the project in one single afternoon', 'For concealing original data sources'],
              correct_answer: 'For methodical documentation and transparent verification',
              explanation: 'Reviewers commended the study for its methodical documentation and transparent data verification protocols.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Researchers utilize advanced statistical modeling to ___ causal relationships between variables.',
              options: ['evaluate', 'disguise', 'neglect', 'postpone'],
              correct_answer: 'evaluate',
              explanation: 'The passage states researchers utilized advanced statistical modeling to evaluate causal relationships.'
            }
          ]
        },
        {
          order_index: 3,
          title: 'Ải 3: Khả Năng Phục Hồi & Chuyển Đổi Số',
          passage: {
            title: 'Organizational Resilience and Digital Transformation',
            level: 'B2',
            content: 'In an era marked by geopolitical uncertainty and rapid digital transformation, organizational resilience has emerged as an indispensable business trait. Companies that proactively modernize enterprise technology survive severe supply disruptions far better than stagnant competitors. When unexpected market turbulence hit the manufacturing sector, forward-thinking executives moved quickly to implement cloud-based inventory tracking and distributed logistics platforms. Subsequent quarterly performance reviews revealed that automated workflow innovation shielded the corporation from catastrophic operational delays. Business analysts concluded that building robust organizational resilience requires leadership agility, decisive technological investments, and a corporate culture willing to embrace continuous procedural change.'
          },
          questions: [
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What has emerged as an indispensable corporate trait in uncertain markets?',
              options: ['Organizational resilience', 'Extreme cost elimination', 'Manual paper recordkeeping', 'Avoiding digital tools'],
              correct_answer: 'Organizational resilience',
              explanation: 'The passage highlights organizational resilience as an indispensable business trait.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'How do proactive companies perform during supply disruptions?',
              options: ['Survive severe disruptions far better than stagnant peers', 'Go bankrupt faster than competitors', 'Cease all international communications', 'Freeze technological investments permanently'],
              correct_answer: 'Survive severe disruptions far better than stagnant peers',
              explanation: 'Companies that proactively modernize survive severe supply disruptions far better.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What solutions did forward-thinking executives implement?',
              options: ['Cloud-based tracking and distributed logistics', 'Manual filing cabinets and landline phones', 'Strict employee silence policies', 'Canceling all client supply contracts'],
              correct_answer: 'Cloud-based tracking and distributed logistics',
              explanation: 'Executives implemented cloud-based inventory tracking and distributed logistics platforms.'
            },
            {
              question_type: 'MULTIPLE_CHOICE',
              question_text: 'What shielded the corporation from operational delays according to quarterly reviews?',
              options: ['Automated workflow innovation', 'Hiring thousands of temporary staff', 'Borrowing emergency capital at high interest', 'Shutting down production factories'],
              correct_answer: 'Automated workflow innovation',
              explanation: 'Subsequent quarterly performance reviews revealed that automated workflow innovation shielded the corporation.'
            },
            {
              question_type: 'CLOZE_TEST',
              question_text: 'Building robust organizational ___ requires agility and decisive technological investments.',
              options: ['resilience', 'stubbornness', 'hesitation', 'complacency'],
              correct_answer: 'resilience',
              explanation: 'The passage concludes that building robust organizational resilience requires agility and investments.'
            }
          ]
        }
      ]
    }
  ];

  for (const p of pathsData) {
    let path = await prisma.learning_paths.findFirst({
      where: { target_band: p.target_band, is_delete: '0' }
    });

    if (!path) {
      path = await prisma.learning_paths.create({
        data: {
          title: p.title,
          target_band: p.target_band,
          description: p.description,
          order_index: p.order_index,
          is_delete: '0'
        }
      });
    } else {
      path = await prisma.learning_paths.update({
        where: { id: path.id },
        data: {
          title: p.title,
          description: p.description,
          order_index: p.order_index,
          is_delete: '0'
        }
      });
    }

    const col = collectionMap[p.target_band];

    for (const s of p.stages) {
      let passage = await prisma.reading_passages.findFirst({
        where: { title: s.passage.title, is_delete: '0' }
      });

      if (!passage) {
        passage = await prisma.reading_passages.create({
          data: {
            title: s.passage.title,
            level: s.passage.level,
            content: s.passage.content,
            is_delete: '0'
          }
        });
      } else {
        passage = await prisma.reading_passages.update({
          where: { id: passage.id },
          data: {
            level: s.passage.level,
            content: s.passage.content,
            is_delete: '0'
          }
        });
      }

      let stage = await prisma.path_stages.findFirst({
        where: {
          path_id: path.id,
          order_index: s.order_index,
          is_delete: '0'
        }
      });

      if (!stage) {
        stage = await prisma.path_stages.create({
          data: {
            path_id: path.id,
            collection_id: col.id,
            passage_id: passage.id,
            order_index: s.order_index,
            title: s.title,
            is_delete: '0'
          }
        });
      } else {
        stage = await prisma.path_stages.update({
          where: { id: stage.id },
          data: {
            collection_id: col.id,
            passage_id: passage.id,
            title: s.title,
            is_delete: '0'
          }
        });
      }

      const seededQuestionTexts = s.questions.map((q) => q.question_text);

      for (const q of s.questions) {
        const existingQuestion = await prisma.questions.findFirst({
          where: {
            stage_id: stage.id,
            question_text: q.question_text
          }
        });

        if (!existingQuestion) {
          await prisma.questions.create({
            data: {
              stage: { connect: { id: stage.id } },
              passage: { connect: { id: passage.id } },
              question_type: q.question_type,
              question_text: q.question_text,
              options: q.options,
              correct_answer: q.correct_answer,
              explanation: q.explanation,
              is_approved: true,
              is_delete: '0'
            }
          });
        } else {
          await prisma.questions.update({
            where: { id: existingQuestion.id },
            data: {
              passage_id: passage.id,
              question_type: q.question_type,
              options: q.options,
              correct_answer: q.correct_answer,
              explanation: q.explanation,
              is_approved: true,
              is_delete: '0'
            }
          });
        }
      }

      await prisma.questions.updateMany({
        where: {
          stage_id: stage.id,
          question_text: { notIn: seededQuestionTexts }
        },
        data: {
          is_delete: '1'
        }
      });
    }
  }

  const writingPromptsData = [
    {
      band: 'A1',
      stageOrder: 1,
      title: 'My Healthy Morning Routine',
      level: 'A1',
      min_words: 45,
      max_words: 90,
      prompt_text: 'Viết một đoạn văn ngắn mô tả thói quen buổi sáng lành mạnh của bạn và bữa ăn sáng cùng gia đình.',
      target_keywords: ['routine', 'breakfast', 'healthy', 'family'],
      outline_hints: [
        'Mở đầu: Giới thiệu giờ thức dậy và thói quen buổi sáng của bạn.',
        'Thân đoạn: Kể về bữa sáng lành mạnh hoặc hoạt động cùng gia đình.',
        'Kết đoạn: Cảm nhận về năng lượng cho một ngày mới.'
      ],
      model_answer: 'My morning routine starts at six thirty every day. After waking up, I drink a glass of water to keep my body healthy. Then I eat a warm breakfast with my family in the kitchen. We usually talk about our plans before work and school, which gives me positive energy.'
    },
    {
      band: 'A1',
      stageOrder: 2,
      title: 'A Weekend Visit to the Local Market',
      level: 'A1',
      min_words: 45,
      max_words: 90,
      prompt_text: 'Kể về một buổi cuối tuần bạn đi chợ địa phương cùng người thân hoặc hàng xóm và thời tiết hôm đó.',
      target_keywords: ['weekend', 'market', 'weather', 'neighbor', 'kitchen'],
      outline_hints: [
        'Mở đầu: Thời gian cuối tuần và thời tiết hôm đó ra sao.',
        'Thân đoạn: Bạn đi chợ mua những gì và gặp ai.',
        'Kết đoạn: Trở về căn bếp chuẩn bị bữa ăn ấm cúng.'
      ],
      model_answer: 'Last weekend, the weather was sunny and pleasant, so I walked to the local market with our friendly neighbor. We bought fresh vegetables and sweet fruit at reasonable prices. When we came home, we cooked a simple lunch together in our bright kitchen.'
    },
    {
      band: 'A2',
      stageOrder: 1,
      title: 'A Convenient Train Journey',
      level: 'A2',
      min_words: 60,
      max_words: 120,
      prompt_text: 'Viết đoạn văn kể về một chuyến đi bằng phương tiện công cộng hoặc tàu hỏa, nêu rõ lịch trình và lý do chuyến đi thuận tiện.',
      target_keywords: ['journey', 'schedule', 'passenger', 'luggage', 'convenient'],
      outline_hints: [
        'Mở đầu: Điểm đến và lý do bạn chọn chuyến tàu hoặc xe buýt.',
        'Thân đoạn: Trải nghiệm kiểm tra lịch trình, hành lý và không gian hành khách.',
        'Kết đoạn: Đánh giá sự tiện lợi của phương tiện này.'
      ],
      model_answer: 'Last month, I took a morning train journey to a coastal city. I checked the online schedule carefully so I arrived at the station on time with my light luggage. Every passenger had a comfortable seat and clear directions from the staff. Traveling by train is truly convenient because it avoids heavy traffic.'
    },
    {
      band: 'A2',
      stageOrder: 3,
      title: 'Exploring a Traditional Town',
      level: 'A2',
      min_words: 60,
      max_words: 120,
      prompt_text: 'Mô tả trải nghiệm khám phá một thị trấn cổ truyền thống, món ăn hoặc món quà lưu niệm bạn muốn gợi ý cho bạn bè.',
      target_keywords: ['explore', 'traditional', 'souvenir', 'recommend', 'direction'],
      outline_hints: [
        'Mở đầu: Tên địa điểm bạn đã đến khám phá.',
        'Thân đoạn: Nét văn hóa truyền thống và món quà lưu niệm bạn mua.',
        'Kết đoạn: Lời khuyên hoặc gợi ý cho những người đi sau.'
      ],
      model_answer: 'During my summer holiday, I had a chance to explore a quiet historic town by walking through small streets. A local guide gave me helpful directions to an old market full of traditional crafts. I bought a handmade ceramic cup as a souvenir for my sister. I strongly recommend this destination to anyone who loves local culture.'
    },
    {
      band: 'B1',
      stageOrder: 1,
      title: 'Team Collaboration Under a Tight Deadline',
      level: 'B1',
      min_words: 80,
      max_words: 150,
      prompt_text: 'Viết một đoạn văn chia sẻ cách một nhóm làm việc hiệu quả để hoàn thành dự án đúng hạn chót thông qua hợp tác và phản hồi.',
      target_keywords: ['collaborate', 'accomplish', 'deadline', 'efficiency', 'feedback'],
      outline_hints: [
        'Câu chủ đề: Khẳng định vai trò của tinh thần cộng tác khi dự án có thời hạn gấp.',
        'Phát triển ý: Cách phân công công việc để tăng hiệu suất và trao đổi phản hồi xây dựng.',
        'Kết luận: Kết quả đạt được khi cả nhóm cùng chủ động.'
      ],
      model_answer: 'Effective teamwork is essential when a group needs to accomplish an important project under a strict deadline. In our recent assignment, engineers and designers decided to collaborate daily through brief check-in meetings. This habit improved our overall efficiency because problems were identified early. Whenever someone finished a draft, constructive feedback from teammates helped refine the work quickly, allowing us to deliver the final product on time.'
    },
    {
      band: 'B1',
      stageOrder: 2,
      title: 'Taking Initiative in Workplace Strategy',
      level: 'B1',
      min_words: 80,
      max_words: 150,
      prompt_text: 'Trình bày quan điểm của bạn về việc nhân viên chủ động đề xuất sáng kiến và lắng nghe góc nhìn mới trong chiến lược công ty.',
      target_keywords: ['initiative', 'perspective', 'strategy', 'negotiate', 'presentation'],
      outline_hints: [
        'Câu chủ đề: Nêu tầm quan trọng của sự chủ động trong môi trường công sở hiện đại.',
        'Phát triển ý: Lợi ích của việc chuẩn bị bài thuyết trình và lắng nghe góc nhìn đa chiều.',
        'Kết luận: Tác động tích cực tới chiến lược dài hạn.'
      ],
      model_answer: 'Taking initiative at work demonstrates strong leadership potential and helps organizations adapt quickly. When employees share a fresh perspective during a team presentation, leaders can evaluate new ideas before updating the company strategy. Furthermore, learning how to negotiate realistic timelines with clients prevents burnout and keeps everyone aligned toward shared business goals.'
    },
    {
      band: 'B2',
      stageOrder: 1,
      title: 'Investing in Sustainable Urban Infrastructure',
      level: 'B2',
      min_words: 100,
      max_words: 180,
      prompt_text: 'Phân tích lý do các thành phố lớn cần triển khai chiến lược đầu tư cơ sở hạ tầng bền vững và đổi mới công nghệ giao thông.',
      target_keywords: ['sustainable', 'infrastructure', 'implement', 'innovation', 'demonstrate'],
      outline_hints: [
        'Luận điểm chính: Nêu nhu cầu cấp thiết của hạ tầng đô thị bền vững.',
        'Phân tích & minh chứng: Vai trò của đổi mới công nghệ và chính sách thực thi.',
        'Kết luận: Giá trị dài hạn đối với môi trường và chất lượng sống.'
      ],
      model_answer: 'Rapid urbanization compels modern cities to implement long-term plans for sustainable public infrastructure. Recent pilot projects clearly demonstrate that technological innovation, such as electric transit networks and smart traffic grids, can reduce carbon emissions while boosting economic productivity. Although initial capital costs remain substantial, subsequent gains in air quality and urban mobility justify prioritizing green investments.'
    },
    {
      band: 'B2',
      stageOrder: 2,
      title: 'Analytical Evaluation for Organizational Resilience',
      level: 'B2',
      min_words: 100,
      max_words: 180,
      prompt_text: 'Bình luận về vai trò của nghiên cứu phân tích toàn diện và đánh giá có hệ thống trong việc xây dựng khả năng phục hồi của doanh nghiệp.',
      target_keywords: ['comprehensive', 'analytical', 'evaluate', 'subsequent', 'resilience'],
      outline_hints: [
        'Luận điểm chính: Sự bất định của thị trường đòi hỏi tư duy phân tích sắc bén.',
        'Phân tích: Kết hợp đánh giá dữ liệu toàn diện để phòng ngừa rủi ro.',
        'Kết luận: Khả năng phục hồi bền vững dựa trên quyết định có cơ sở.'
      ],
      model_answer: 'In an unpredictable global economy, organizational resilience depends heavily on comprehensive risk assessment and strong analytical capabilities. Leaders who systematically evaluate supply chain vulnerabilities before disruptions occur are far better prepared to adapt. Moreover, reviewing subsequent performance data after each crisis enables companies to refine their operations and emerge stronger.'
    }
  ];

  for (const wp of writingPromptsData) {
    const col = collectionMap[wp.band];
    const pathRow = await prisma.learning_paths.findFirst({
      where: { target_band: wp.band, is_delete: '0' }
    });
    const stageRow = pathRow
      ? await prisma.path_stages.findFirst({
          where: { path_id: pathRow.id, order_index: wp.stageOrder, is_delete: '0' }
        })
      : null;

    const existingPrompt = await prisma.writing_prompts.findFirst({
      where: { title: wp.title, is_delete: '0' }
    });

    const promptData = {
      title: wp.title,
      level: wp.level,
      prompt_text: wp.prompt_text,
      target_keywords: wp.target_keywords,
      outline_hints: wp.outline_hints,
      model_answer: wp.model_answer,
      min_words: wp.min_words,
      max_words: wp.max_words,
      collection_id: col ? col.id : null,
      stage_id: stageRow ? stageRow.id : null,
      is_delete: '0'
    };

    if (!existingPrompt) {
      await prisma.writing_prompts.create({ data: promptData });
    } else {
      await prisma.writing_prompts.update({
        where: { id: existingPrompt.id },
        data: promptData
      });
    }
  }

  const examTitle = 'Bài Thi Khảo Thí & Xếp Lớp CEFR / TOEIC Toàn Diện';
  let exam = await prisma.exams.findFirst({
    where: { title: examTitle, is_delete: '0' }
  });

  if (!exam) {
    exam = await prisma.exams.create({
      data: {
        title: examTitle,
        description: 'Đánh giá năng lực tiếng Anh đa chiều với thuật toán tính band chuẩn hoá',
        time_limit_minutes: 25,
        duration_minutes: 25,
        total_questions: 10,
        passing_score: 50,
        is_delete: '0'
      }
    });
  } else {
    exam = await prisma.exams.update({
      where: { id: exam.id },
      data: {
        description: 'Đánh giá năng lực tiếng Anh đa chiều với thuật toán tính band chuẩn hoá',
        time_limit_minutes: 25,
        duration_minutes: 25,
        total_questions: 10,
        passing_score: 50,
        is_delete: '0'
      }
    });
  }

  const examQuestionsData = [
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'My brother ___ to the local library every Saturday morning.',
      options: ['goes', 'go', 'going', 'gone'],
      correct_answer: 'goes',
      explanation: "Subject 'My brother' takes third-person singular present verb 'goes'."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'There are many fresh apples ___ the kitchen table.',
      options: ['on', 'at', 'into', 'from'],
      correct_answer: 'on',
      explanation: "Preposition of place 'on' indicates position on the surface of the table."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'Ms. Henderson requested that all team members submit their weekly reports ___ 5:00 PM on Friday.',
      options: ['by', 'until', 'during', 'while'],
      correct_answer: 'by',
      explanation: "Preposition of time 'by' indicates deadline or completion no later than 5:00 PM."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'If the weather ___ fine tomorrow, we will go hiking in the national park.',
      options: ['is', 'will be', 'was', 'were'],
      correct_answer: 'is',
      explanation: "First conditional 'if' clause uses present simple for real future conditions."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'Passengers ___ show their boarding passes before entering the aircraft.',
      options: ['must', 'might', 'could', 'would'],
      correct_answer: 'must',
      explanation: "Modal verb 'must' expresses mandatory airline obligation."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'The marketing committee has agreed to ___ the proposed advertising budget next Monday.',
      options: ['review', 'reviews', 'reviewing', 'reviewed'],
      correct_answer: 'review',
      explanation: "Infinitive with 'to' follows the verb 'agree': agree to + base verb."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'Although the project faced technical hurdles, the development team ___ delivered the software on time.',
      options: ['successfully', 'success', 'successful', 'succeed'],
      correct_answer: 'successfully',
      explanation: "Adverb 'successfully' modifies the verb 'delivered'."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'Our international partners are looking forward to ___ a bilateral cooperation agreement.',
      options: ['signing', 'sign', 'signed', 'signature'],
      correct_answer: 'signing',
      explanation: "The phrasal verb 'look forward to' requires a gerund (-ing)."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'Had the executive board ___ the market forecast earlier, the financial loss could have been mitigated.',
      options: ['analyzed', 'analyze', 'analyzing', 'analysis'],
      correct_answer: 'analyzed',
      explanation: "Inverted third conditional structure: 'Had + subject + past participle' for hypothetical past."
    },
    {
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'The CEO emphasized that corporate innovation must remain ___ with sustainable environmental practices.',
      options: ['compatible', 'preventable', 'vulnerable', 'hostile'],
      correct_answer: 'compatible',
      explanation: "'Compatible with' means capable of existing or performing harmoniously together."
    }
  ];

  for (let i = 0; i < examQuestionsData.length; i++) {
    const eq = examQuestionsData[i];
    let questionRow = await prisma.questions.findFirst({
      where: {
        question_text: eq.question_text,
        stage_id: null,
        is_delete: '0'
      }
    });

    if (!questionRow) {
      questionRow = await prisma.questions.create({
        data: {
          question_type: eq.question_type,
          question_text: eq.question_text,
          options: eq.options,
          correct_answer: eq.correct_answer,
          explanation: eq.explanation,
          is_approved: true,
          is_delete: '0'
        }
      });
    } else {
      questionRow = await prisma.questions.update({
        where: { id: questionRow.id },
        data: {
          question_type: eq.question_type,
          options: eq.options,
          correct_answer: eq.correct_answer,
          explanation: eq.explanation,
          is_approved: true,
          is_delete: '0'
        }
      });
    }

    let examQuestionLink = await prisma.exam_questions.findFirst({
      where: {
        exam_id: exam.id,
        question_id: questionRow.id
      }
    });

    if (!examQuestionLink) {
      await prisma.exam_questions.create({
        data: {
          exam_id: exam.id,
          question_id: questionRow.id,
          order_index: i + 1,
          is_delete: '0'
        }
      });
    } else {
      await prisma.exam_questions.update({
        where: { id: examQuestionLink.id },
        data: {
          order_index: i + 1,
          is_delete: '0'
        }
      });
    }
  }

  const videoTitle = 'Workplace Communication Essentials';
  let video = await prisma.interactive_videos.findFirst({
    where: { title: videoTitle, is_delete: '0' }
  });

  if (!video) {
    video = await prisma.interactive_videos.create({
      data: {
        title: videoTitle,
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration_s: 60,
        level: 'B1',
        category: 'Giao tiếp công sở',
        is_delete: '0'
      }
    });
  } else {
    video = await prisma.interactive_videos.update({
      where: { id: video.id },
      data: {
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration_s: 60,
        level: 'B1',
        category: 'Giao tiếp công sở',
        is_delete: '0'
      }
    });
  }

  await prisma.video_subtitles.deleteMany({
    where: { video_id: video.id }
  });

  await prisma.video_subtitles.createMany({
    data: [
      {
        video_id: video.id,
        start_time: 0,
        end_time: 15,
        text_en: 'Welcome to this specialized workplace communication session.',
        text_vi: 'Chào mừng các bạn đến với buổi học giao tiếp công sở chuyên sâu.'
      },
      {
        video_id: video.id,
        start_time: 16,
        end_time: 30,
        text_en: 'Today we will discuss how to negotiate project deadlines effectively.',
        text_vi: 'Hôm nay chúng ta sẽ thảo luận cách đàm phán thời hạn dự án hiệu quả.'
      }
    ]
  });

  await seedToeicFourSkills(prisma, { learner, admin, plans });
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { main };