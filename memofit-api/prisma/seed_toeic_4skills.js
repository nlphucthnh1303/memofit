async function seedToeicFourSkills(prisma, { learner, admin, plans }) {
  const { seedFoundationUnits } = require('./seed_foundation_units');
  const bcrypt = require('bcrypt');
  const proPasswordHash = await bcrypt.hash('Learner@123456', 10);

  const proLearner = await prisma.users.upsert({
    where: { email: 'prolearner@memofit.vn' },
    update: {
      username: 'prolearner',
      role: 'PRO_USER',
      status: 'ACTIVE',
      ai_credits_remaining: 999
    },
    create: {
      email: 'prolearner@memofit.vn',
      username: 'prolearner',
      password_hash: proPasswordHash,
      role: 'PRO_USER',
      status: 'ACTIVE',
      current_streak: 8,
      longest_streak: 14,
      ai_credits_remaining: 999
    }
  });

  const proPlan = await prisma.subscription_plans.findUnique({ where: { plan_code: 'PRO_6M' } });
  if (proPlan) {
    const existingSub = await prisma.user_subscriptions.findFirst({
      where: { user_id: proLearner.id, status: 'ACTIVE' }
    });
    if (!existingSub) {
      await prisma.user_subscriptions.create({
        data: {
          user_id: proLearner.id,
          plan_id: proPlan.id,
          start_date: new Date(),
          end_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE',
          is_auto_renew: false
        }
      });
    }
  }

  await prisma.subscription_plans.updateMany({
    where: { plan_code: 'PRO_1M' },
    data: {
      features: [
        'Mở khóa toàn bộ TOEIC Speaking & Writing chuyên sâu',
        'Không giới hạn AI chấm Rubric, sửa lỗi diff & Socratic Tutor',
        'Mở khóa toàn bộ chủ đề Nền tảng & Listening/Reading Part 3–7',
        'Lộ trình luyện lỗi sai cá nhân hóa (Adaptive Error Loop)'
      ]
    }
  });

  await prisma.subscription_plans.updateMany({
    where: { plan_code: 'PRO_6M' },
    data: {
      features: [
        'Toàn bộ quyền lợi PRO + AI Credits không giới hạn',
        'AI Roleplay Speaking Part 1–5 & TOEIC Writing Part 1–3',
        'Ngân hàng đề đồng dạng chuẩn hóa theo lỗi sai cá nhân',
        'Tiết kiệm 25% so với gia hạn từng tháng'
      ]
    }
  });

  const foundationTopics = [
    {
      title: 'Office & Workplace Essentials',
      description: 'Từ vựng và cấu trúc câu cốt lõi trong giao tiếp công sở, họp nhóm và báo cáo.',
      cefr_level: 'A2',
      access_tier: 'FREE',
      grammar_notes: [
        {
          title: 'Word Families (Từ loại hậu tố -tion / -ive / -ly)',
          formula: 'Adv + Verb | Adj + Noun | Verb + Adv',
          explanation: 'TOEIC Part 5 thường bẫy phân biệt danh từ, tính từ và trạng từ đứng cạnh động từ hoặc danh từ.',
          examples: [
            'The team completed the project efficiently.',
            'Strong collaboration leads to higher productivity.'
          ]
        },
        {
          title: 'Prepositions of Deadline (by vs. until)',
          formula: 'by + mốc thời gian (hạn chót) | until + mốc thời gian (kéo dài tới)',
          explanation: 'Dùng by cho hành động hoàn thành trước hạn; dùng until cho trạng thái duy trì liên tục.',
          examples: [
            'Please submit the report by Friday afternoon.',
            'The conference room will remain open until 6:00 PM.'
          ]
        }
      ],
      vocabularies: [
        { word: 'agenda', pos: 'noun', ipa: '/əˈdʒen.də/', meaning: 'chương trình nghị sự, lịch họp', example_sentence: 'Please review the meeting agenda before ten o’clock.', example_meaning: 'Vui lòng xem lại chương trình cuộc họp trước mười giờ.', collocations: [{ pair: 'set an agenda', meaning: 'lên lịch trình họp' }] },
        { word: 'memorandum', pos: 'noun', ipa: '/ˌmem.əˈræn.dəm/', meaning: 'thông báo nội bộ', example_sentence: 'The director issued a memorandum regarding remote work.', example_meaning: 'Giám đốc đã ban hành thông báo nội bộ về việc làm từ xa.', collocations: [{ pair: 'issue a memorandum', meaning: 'ban hành thông báo' }] },
        { word: 'submit', pos: 'verb', ipa: '/səbˈmɪt/', meaning: 'nộp, đệ trình', example_sentence: 'Employees must submit expense receipts by Friday.', example_meaning: 'Nhân viên phải nộp hóa đơn chi phí trước thứ Sáu.', collocations: [{ pair: 'submit a report', meaning: 'nộp báo cáo' }] },
        { word: 'supervise', pos: 'verb', ipa: '/ˈsuː.pə.vaɪz/', meaning: 'giám sát, quản lý', example_sentence: 'Ms. Tran will supervise the internship program.', example_meaning: 'Cô Trần sẽ giám sát chương trình thực tập.', collocations: [{ pair: 'supervise staff', meaning: 'giám sát nhân viên' }] },
        { word: 'efficient', pos: 'adjective', ipa: '/ɪˈfɪʃ.ənt/', meaning: 'hiệu quả, năng suất', example_sentence: 'The new filing system is much more efficient.', example_meaning: 'Hệ thống lưu trữ mới hiệu quả hơn nhiều.', collocations: [{ pair: 'cost-efficient solution', meaning: 'giải pháp tối ưu chi phí' }] },
        { word: 'colleague', pos: 'noun', ipa: '/ˈkɒl.iːɡ/', meaning: 'đồng nghiệp', example_sentence: 'I collaborated with a senior colleague on the proposal.', example_meaning: 'Tôi đã cộng tác với một đồng nghiệp cấp cao trong bản đề xuất.', collocations: [{ pair: 'senior colleague', meaning: 'đồng nghiệp lâu năm' }] }
      ]
    },
    {
      title: 'Business Travel & Transit',
      description: 'Từ vựng và mẫu câu công tác, đặt vé, khách sạn và lịch trình di chuyển.',
      cefr_level: 'A2',
      access_tier: 'FREE',
      grammar_notes: [
        {
          title: 'Passive Voice in Announcements (Câu bị động thông báo)',
          formula: 'be + V3/ed (has been delayed / will be relocated)',
          explanation: 'Thông báo sân bay, nhà ga và lịch trình công tác thường dùng bị động nhấn mạnh sự việc.',
          examples: [
            'Flight VN240 has been delayed due to heavy rain.',
            'All passengers are requested to proceed to Gate 12.'
          ]
        }
      ],
      vocabularies: [
        { word: 'itinerary', pos: 'noun', ipa: '/aɪˈtɪn.ə.rer.i/', meaning: 'lịch trình chuyến đi', example_sentence: 'The assistant emailed the finalized travel itinerary.', example_meaning: 'Trợ lý đã gửi email lịch trình công tác hoàn chỉnh.', collocations: [{ pair: 'travel itinerary', meaning: 'lịch trình du lịch/công tác' }] },
        { word: 'boarding', pos: 'noun', ipa: '/ˈbɔːr.dɪŋ/', meaning: 'việc lên tàu/máy bay', example_sentence: 'Passengers should keep their boarding passes ready.', example_meaning: 'Hành khách nên chuẩn bị sẵn thẻ lên máy bay.', collocations: [{ pair: 'boarding pass', meaning: 'thẻ lên máy bay' }] },
        { word: 'reservation', pos: 'noun', ipa: '/ˌrez.ɚˈveɪ.ʃən/', meaning: 'sự đặt chỗ trước', example_sentence: 'We made a hotel reservation near the convention center.', example_meaning: 'Chúng tôi đã đặt phòng khách sạn gần trung tâm hội nghị.', collocations: [{ pair: 'make a reservation', meaning: 'đặt chỗ trước' }] },
        { word: 'departure', pos: 'noun', ipa: '/dɪˈpɑːr.tʃɚ/', meaning: 'sự khởi hành', example_sentence: 'Check the departure gate on the monitor.', example_meaning: 'Hãy kiểm tra cổng khởi hành trên màn hình.', collocations: [{ pair: 'departure lounge', meaning: 'phòng chờ khởi hành' }] },
        { word: 'confirm', pos: 'verb', ipa: '/kənˈfɜːrm/', meaning: 'xác nhận', example_sentence: 'Please confirm your attendance before Wednesday.', example_meaning: 'Vui lòng xác nhận sự tham dự trước thứ Tư.', collocations: [{ pair: 'confirm attendance', meaning: 'xác nhận tham dự' }] },
        { word: 'accommodate', pos: 'verb', ipa: '/əˈkɑː.mə.deɪt/', meaning: 'đáp ứng, cung cấp chỗ ở', example_sentence: 'The auditorium can accommodate three hundred guests.', example_meaning: 'Hội trường có thể chứa ba trăm khách mời.', collocations: [{ pair: 'accommodate requests', meaning: 'đáp ứng yêu cầu' }] }
      ]
    },
    {
      title: 'Contracts & Negotiations',
      description: 'Từ vựng thương thảo hợp đồng, điều khoản pháp lý và gia hạn đối tác.',
      cefr_level: 'B1',
      access_tier: 'PRO',
      grammar_notes: [
        {
          title: 'Relative Clauses in Contracts (Mệnh đề quan hệ)',
          formula: 'Noun + which / that / whose + Clause',
          explanation: 'Dùng để bổ nghĩa chi tiết cho điều khoản, đối tác hoặc tài liệu trong TOEIC Part 5–7.',
          examples: [
            'The supplier whose shipment arrived late offered a discount.',
            'Please sign the agreement that outlines the payment terms.'
          ]
        }
      ],
      vocabularies: [
        { word: 'agreement', pos: 'noun', ipa: '/əˈɡriː.mənt/', meaning: 'hợp đồng, thỏa thuận', example_sentence: 'Both parties signed the distribution agreement yesterday.', example_meaning: 'Cả hai bên đã ký thỏa thuận phân phối hôm qua.', collocations: [{ pair: 'reach an agreement', meaning: 'đạt được thỏa thuận' }] },
        { word: 'clause', pos: 'noun', ipa: '/klɔːz/', meaning: 'điều khoản hợp đồng', example_sentence: 'Legal counsel reviewed the confidentiality clause carefully.', example_meaning: 'Cố vấn pháp lý đã rà soát kỹ điều khoản bảo mật.', collocations: [{ pair: 'confidentiality clause', meaning: 'điều khoản bảo mật' }] },
        { word: 'comply', pos: 'verb', ipa: '/kəmˈplaɪ/', meaning: 'tuân thủ', example_sentence: 'All vendors must comply with safety regulations.', example_meaning: 'Mọi nhà cung cấp phải tuân thủ quy định an toàn.', collocations: [{ pair: 'comply with regulations', meaning: 'tuân thủ quy định' }] },
        { word: 'renew', pos: 'verb', ipa: '/rɪˈnjuː/', meaning: 'gia hạn', example_sentence: 'The client decided to renew the service contract for two years.', example_meaning: 'Khách hàng quyết định gia hạn hợp đồng dịch vụ thêm hai năm.', collocations: [{ pair: 'renew a contract', meaning: 'gia hạn hợp đồng' }] },
        { word: 'proposal', pos: 'noun', ipa: '/prəˈpoʊ.zəl/', meaning: 'bản đề xuất', example_sentence: 'Her budget proposal received unanimous approval.', example_meaning: 'Bản đề xuất ngân sách của cô ấy được đồng thuận thông qua.', collocations: [{ pair: 'approve a proposal', meaning: 'phê duyệt đề xuất' }] },
        { word: 'obligation', pos: 'noun', ipa: '/ˌɑːb.lɪˈɡeɪ.ʃən/', meaning: 'nghĩa vụ, trách nhiệm', example_sentence: 'Contractual obligations take effect immediately after signing.', example_meaning: 'Các nghĩa vụ hợp đồng có hiệu lực ngay sau khi ký.', collocations: [{ pair: 'contractual obligation', meaning: 'nghĩa vụ hợp đồng' }] }
      ]
    },
    {
      title: 'Finance & Logistics',
      description: 'Từ vựng hóa đơn, tồn kho, chuỗi cung ứng và dự báo tài chính.',
      cefr_level: 'B2',
      access_tier: 'PRO',
      grammar_notes: [
        {
          title: 'Conditional Inversion (Đảo ngữ câu điều kiện)',
          formula: 'Should + S + V | Were + S + to V | Had + S + V3',
          explanation: 'Cấu trúc trang trọng xuất hiện thường xuyên trong email thương mại và TOEIC Part 5/6 điểm cao.',
          examples: [
            'Should you require further assistance, please contact billing.',
            'Had the warehouse updated inventory earlier, the shortage would not have occurred.'
          ]
        }
      ],
      vocabularies: [
        { word: 'invoice', pos: 'noun', ipa: '/ˈɪn.vɔɪs/', meaning: 'hóa đơn thanh toán', example_sentence: 'Please attach the original invoice to your reimbursement form.', example_meaning: 'Vui lòng đính kèm hóa đơn gốc vào mẫu hoàn tiền.', collocations: [{ pair: 'issue an invoice', meaning: 'xuất hóa đơn' }] },
        { word: 'inventory', pos: 'noun', ipa: '/ˈɪn.vən.tɔːr.i/', meaning: 'hàng tồn kho, kiểm kê', example_sentence: 'The logistics team conducts a monthly inventory audit.', example_meaning: 'Đội ngũ hậu cần thực hiện kiểm kê tồn kho hàng tháng.', collocations: [{ pair: 'inventory audit', meaning: 'kiểm kê kho' }] },
        { word: 'shipment', pos: 'noun', ipa: '/ˈʃɪp.mənt/', meaning: 'lô hàng vận chuyển', example_sentence: 'The overseas shipment cleared customs ahead of schedule.', example_meaning: 'Lô hàng quốc tế đã thông quan trước tiến độ.', collocations: [{ pair: 'expedite a shipment', meaning: 'đẩy nhanh giao hàng' }] },
        { word: 'reimburse', pos: 'verb', ipa: '/ˌriː.ɪmˈbɜːrs/', meaning: 'hoàn trả chi phí', example_sentence: 'The company will reimburse approved travel expenses.', example_meaning: 'Công ty sẽ hoàn trả các chi phí công tác được duyệt.', collocations: [{ pair: 'reimburse expenses', meaning: 'hoàn trả chi phí' }] },
        { word: 'forecast', pos: 'noun', ipa: '/ˈfɔːr.kæst/', meaning: 'dự báo', example_sentence: 'Quarterly revenue exceeded our initial forecast by eight percent.', example_meaning: 'Doanh thu quý vượt dự báo ban đầu tám phần trăm.', collocations: [{ pair: 'sales forecast', meaning: 'dự báo doanh số' }] },
        { word: 'procurement', pos: 'noun', ipa: '/prəˈkjʊr.mənt/', meaning: 'thu mua, cung ứng', example_sentence: 'The procurement department negotiates bulk pricing with suppliers.', example_meaning: 'Phòng thu mua đàm phán giá sỉ với nhà cung cấp.', collocations: [{ pair: 'procurement policy', meaning: 'chính sách thu mua' }] }
      ]
    }
  ];

  const topicCollectionMap = {};
  const seededFoundationVocabs = [];

  for (const topic of foundationTopics) {
    let col = await prisma.collections.findFirst({
      where: { title: topic.title, is_delete: '0' }
    });
    const colPayload = {
      title: topic.title,
      description: topic.description,
      skill_category: 'FOUNDATION',
      cefr_level: topic.cefr_level,
      access_tier: topic.access_tier,
      grammar_notes: topic.grammar_notes,
      is_public: true,
      is_system: true,
      is_delete: '0'
    };

    if (!col) {
      col = await prisma.collections.create({ data: colPayload });
    } else {
      col = await prisma.collections.update({ where: { id: col.id }, data: colPayload });
    }
    topicCollectionMap[topic.title] = col;

    for (const v of topic.vocabularies) {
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
          collocations: v.collocations,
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
          collocations: v.collocations,
          is_delete: '0'
        }
      });
      seededFoundationVocabs.push({ vocab, topic });
    }
  }

  for (const item of seededFoundationVocabs.slice(0, 4)) {
    const existing = await prisma.user_vocabulary_progress.findFirst({
      where: { user_id: learner.id, vocabulary_id: item.vocab.id }
    });
    if (!existing) {
      await prisma.user_vocabulary_progress.create({
        data: {
          user_id: learner.id,
          vocabulary_id: item.vocab.id,
          repetitions: 1,
          interval_days: 1,
          ease_factor: 2.3,
          next_review_date: new Date(Date.now() - 1800000),
          status: 'warning',
          is_delete: '0'
        }
      });
    }
  }

  const officeCol = topicCollectionMap['Office & Workplace Essentials'];
  const travelCol = topicCollectionMap['Business Travel & Transit'];
  const contractCol = topicCollectionMap['Contracts & Negotiations'];
  const financeCol = topicCollectionMap['Finance & Logistics'];

  const upsertPassage = async ({ title, level, content }) => {
    const found = await prisma.reading_passages.findFirst({ where: { title, is_delete: '0' } });
    if (!found) {
      return prisma.reading_passages.create({ data: { title, level, content, is_delete: '0' } });
    }
    return prisma.reading_passages.update({ where: { id: found.id }, data: { level, content, is_delete: '0' } });
  };

  const part6Passage = await upsertPassage({
    title: 'TOEIC Part 6 · Internal Office Software Rollout Memo',
    level: 'B1',
    content:
      'To: All Regional Staff\nFrom: Operations Management\nSubject: Cloud Scheduling Platform Update\n\nStarting next Monday, our headquarters will transition to a unified cloud scheduling platform to make interdepartmental coordination more [1]______. Every team lead must review the attached training agenda and submit department account requests [2]______ 4:00 PM this Thursday. [3]______. Should you encounter technical issues during onboarding, please contact the IT helpdesk immediately.'
  });

  const part7Passage = await upsertPassage({
    title: 'TOEIC Part 7 · Harbor Logistics Vendor Notice & Reply',
    level: 'B2',
    content:
      'Notice from Harbor Freight Solutions:\nDue to seasonal port congestion, container shipment #HF-882 originally scheduled to arrive on Tuesday will reach the central warehouse on Thursday morning instead. Our procurement team has waived storage surcharges for affected retail partners.\n\nReply from BrightHome Retail:\nThank you for the prompt update. Please confirm the revised unloading window so our warehouse crew can update our weekly inventory audit accordingly.'
  });

  const toeicQuestions = [
    {
      collection_id: officeCol.id,
      skill: 'FOUNDATION',
      toeic_part: 'VOCAB',
      cefr_level: 'A2',
      grammar_point: 'Business Collocations',
      vocabulary_tags: ['agenda', 'memorandum', 'submit', 'supervise'],
      question_type: 'COLLOCATION_MATCHING',
      question_text: 'Ghép động từ công sở với cụm danh từ đi liền tự nhiên nhất.',
      correct_answer: 'set an agenda | issue a memorandum | submit a report | supervise staff',
      metadata: {
        pairs: [
          { left: 'set', right: 'an agenda' },
          { left: 'issue', right: 'a memorandum' },
          { left: 'submit', right: 'a report' },
          { left: 'supervise', right: 'staff' }
        ]
      },
      explanation: 'Các cặp collocation chuẩn trong văn phong công sở TOEIC.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: officeCol.id,
      skill: 'FOUNDATION',
      toeic_part: 'GRAMMAR',
      cefr_level: 'A2',
      grammar_point: 'Prepositions of Time (by vs until)',
      vocabulary_tags: ['submit', 'deadline'],
      question_type: 'SENTENCE_BUILDING',
      question_text: 'Sắp xếp các từ thành câu hoàn chỉnh nhắc nộp báo cáo đúng hạn.',
      correct_answer: 'All staff must submit weekly reports by Friday',
      metadata: {
        tokens: ['Friday', 'must', 'weekly', 'All', 'by', 'reports', 'submit', 'staff'],
        translation: 'Tất cả nhân viên phải nộp báo cáo tuần trước thứ Sáu.'
      },
      explanation: 'Cấu trúc S + must + V(nguyên thể) + O + by + mốc thời gian.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: officeCol.id,
      skill: 'FOUNDATION',
      toeic_part: 'GRAMMAR',
      cefr_level: 'B1',
      grammar_point: 'Adverb vs Adjective Modification',
      vocabulary_tags: ['efficient', 'colleague'],
      question_type: 'ERROR_CORRECTION',
      question_text: 'Tìm và sửa lỗi sai từ loại trong câu sau: "The project team reviewed the budget proposal very efficient before the board meeting."',
      options: ['efficient -> efficiently', 'reviewed -> reviewing', 'proposal -> propose', 'before -> during'],
      correct_answer: 'efficient -> efficiently',
      metadata: {
        sentence: 'The project team reviewed the budget proposal very efficient before the board meeting.',
        errorTarget: 'efficient',
        correction: 'efficiently'
      },
      explanation: 'Cần trạng từ "efficiently" để bổ nghĩa cho động từ "reviewed".',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: officeCol.id,
      skill: 'LISTENING',
      toeic_part: 'PART_1',
      cefr_level: 'A2',
      grammar_point: 'Present Continuous Action Description',
      vocabulary_tags: ['colleague', 'agenda'],
      image_url: '/uploads/toeic/office-meeting.svg',
      transcript: 'Two colleagues are reviewing a chart together at a conference table with an open laptop.',
      question_type: 'LISTEN_SELECT',
      question_text: 'Nghe mô tả bức tranh và chọn đáp án chính xác nhất.',
      options: [
        'A. Two colleagues are reviewing documents at a table.',
        'B. A presenter is turning off the wall monitor.',
        'C. The conference chairs are stacked against the door.',
        'D. Everyone has already left the meeting room.'
      ],
      correct_answer: 'A. Two colleagues are reviewing documents at a table.',
      explanation: 'Hình ảnh cho thấy hai đồng nghiệp đang ngồi cùng bàn họp với laptop và biểu đồ.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: travelCol.id,
      skill: 'LISTENING',
      toeic_part: 'PART_2',
      cefr_level: 'A2',
      grammar_point: 'Wh-Question Response (Schedule)',
      vocabulary_tags: ['departure', 'confirm'],
      transcript: 'When is our flight to Singapore scheduled to depart tomorrow morning?',
      question_type: 'LISTEN_SELECT',
      question_text: 'Nghe câu hỏi ngắn và chọn câu hồi đáp tự nhiên nhất.',
      options: [
        'A. At 8:30 AM from Terminal Two.',
        'B. Yes, I confirmed the hotel invoice.',
        'C. The travel agency is on Main Street.'
      ],
      correct_answer: 'A. At 8:30 AM from Terminal Two.',
      explanation: 'Câu hỏi "When" yêu cầu thông tin về thời gian khởi hành.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: contractCol.id,
      skill: 'LISTENING',
      toeic_part: 'PART_3',
      cefr_level: 'B1',
      grammar_point: 'Workplace Conversation & Dictation',
      vocabulary_tags: ['agreement', 'renew', 'clause'],
      transcript: 'We need to finalize the renewal clause before sending the contract to our client.',
      question_type: 'DICTATION',
      question_text: 'Nghe đoạn hội thoại ngắn và chép chính tả chính xác câu bạn nghe được.',
      correct_answer: 'We need to finalize the renewal clause before sending the contract to our client.',
      explanation: 'Chú ý cụm "renewal clause" (điều khoản gia hạn) và "before sending".',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: financeCol.id,
      skill: 'LISTENING',
      toeic_part: 'PART_4',
      cefr_level: 'B2',
      grammar_point: 'Logistics Announcement Gap-Fill',
      vocabulary_tags: ['shipment', 'inventory', 'warehouse'],
      transcript: 'Attention warehouse staff: the afternoon shipment will arrive at bay three for immediate inventory inspection.',
      question_type: 'GAP_FILL_AUDIO',
      question_text: 'Nghe thông báo kho vận và điền cụm từ còn thiếu: "Attention warehouse staff: the afternoon ______ will arrive at bay three for immediate ______ inspection."',
      metadata: {
        templateSentence: 'Attention warehouse staff: the afternoon [___1___] will arrive at bay three for immediate [___2___] inspection.',
        answers: ['shipment', 'inventory']
      },
      correct_answer: 'shipment, inventory',
      explanation: 'Hai từ khóa chuyên ngành hậu cần: shipment (lô hàng) và inventory (tồn kho).',
      is_reference: true,
      access_tier: 'PRO',
      is_approved: true
    },
    {
      collection_id: officeCol.id,
      skill: 'READING',
      toeic_part: 'PART_5',
      cefr_level: 'B1',
      grammar_point: 'Word Family (-tion / -ive / -ly)',
      vocabulary_tags: ['efficient', 'submit'],
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'The operations department implemented a new workflow to process client invoices more ______.',
      options: ['efficient', 'efficiency', 'efficiently', 'efficiencies'],
      correct_answer: 'efficiently',
      explanation: 'Sau động từ "process" cần trạng từ "efficiently" để chỉ cách thức thực hiện hành động.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: contractCol.id,
      skill: 'READING',
      toeic_part: 'PART_5',
      cefr_level: 'B1',
      grammar_point: 'Preposition + Collocation (comply with)',
      vocabulary_tags: ['comply', 'obligation'],
      question_type: 'MULTIPLE_CHOICE',
      question_text: 'All external suppliers are legally required to ______ regional environmental safety standards.',
      options: ['comply with', 'depend on', 'insist in', 'attend to'],
      correct_answer: 'comply with',
      explanation: 'Cụm cố định "comply with + regulations/standards" nghĩa là tuân thủ quy chuẩn.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: officeCol.id,
      passage_id: part6Passage.id,
      skill: 'READING',
      toeic_part: 'PART_6',
      cefr_level: 'B1',
      grammar_point: 'Cohesion & Sentence Insertion',
      vocabulary_tags: ['agenda', 'submit', 'efficient'],
      question_type: 'SENTENCE_INSERTION',
      question_text: 'Chọn câu phù hợp nhất để chèn vào vị trí [3] trong thông báo triển khai phần mềm.',
      options: [
        'Logins created after that deadline will be processed during the second rollout phase.',
        'The cafeteria menu will feature seasonal dishes starting next Friday.',
        'Please discard all printed maps at the visitor reception desk.',
        'Our annual charity marathon raised record donations last summer.'
      ],
      correct_answer: 'Logins created after that deadline will be processed during the second rollout phase.',
      explanation: 'Câu liền trước nhắc tới hạn chót 4:00 PM thứ Năm, nên câu chèn phải nói tiếp về hệ quả sau thời hạn đó.',
      is_reference: true,
      access_tier: 'FREE',
      is_approved: true
    },
    {
      collection_id: financeCol.id,
      passage_id: part7Passage.id,
      skill: 'READING',
      toeic_part: 'PART_7',
      cefr_level: 'B2',
      grammar_point: 'Paraphrase & Inference in Multi-Text Reading',
      vocabulary_tags: ['shipment', 'inventory', 'procurement', 'confirm'],
      question_type: 'PARAPHRASE',
      question_text: 'Theo thông báo và phản hồi ở Part 7, câu nào diễn đạt lại đúng nhất cam kết của Harbor Freight Solutions?',
      options: [
        'Customers affected by the port delay will not be charged extra storage fees.',
        'All Tuesday deliveries were permanently canceled due to customs audits.',
        'BrightHome Retail refused to accept the Thursday unloading schedule.',
        'Harbor Freight Solutions will relocate its central warehouse next month.'
      ],
      correct_answer: 'Customers affected by the port delay will not be charged extra storage fees.',
      explanation: '"waived storage surcharges for affected retail partners" đồng nghĩa với miễn phụ phí lưu kho.',
      is_reference: true,
      access_tier: 'PRO',
      is_approved: true
    },
    {
      collection_id: contractCol.id,
      skill: 'READING',
      toeic_part: 'PART_5',
      cefr_level: 'B1',
      grammar_point: 'Conditional Inversion (Should)',
      vocabulary_tags: ['invoice', 'confirm'],
      question_type: 'MULTIPLE_CHOICE',
      question_text: '______ any discrepancy appear on the monthly invoice, please notify accounting within five business days.',
      options: ['Should', 'If', 'Unless', 'Were'],
      correct_answer: 'Should',
      explanation: 'Đảo ngữ điều kiện loại 1 dùng "Should + S + V(nguyên thể)" (động từ appear ở dạng nguyên thể).',
      is_ai_generated: true,
      is_approved: false,
      is_reference: false,
      access_tier: 'FREE'
    }
  ];

  for (const q of toeicQuestions) {
    const existing = await prisma.questions.findFirst({
      where: { question_text: q.question_text, is_delete: '0' }
    });
    if (!existing) {
      await prisma.questions.create({ data: { ...q, is_delete: '0' } });
    } else {
      await prisma.questions.update({ where: { id: existing.id }, data: { ...q, is_delete: '0' } });
    }
  }

  const toeicWritingPrompts = [
    {
      title: 'TOEIC Writing Part 1 · Mô tả cuộc họp văn phòng',
      toeic_part: 'WRITING_PART_1',
      level: 'A2',
      access_tier: 'FREE',
      is_reference: true,
      image_url: '/uploads/toeic/office-meeting.svg',
      collection_id: officeCol.id,
      min_words: 8,
      max_words: 45,
      target_keywords: ['colleague', 'agenda'],
      prompt_text: 'Viết 1–2 câu mô tả bức tranh cuộc họp công sở, bắt buộc sử dụng đủ 2 từ khóa cho trước.',
      outline_hints: [
        'Xác định chủ thể đang thực hiện hành động trong phòng họp.',
        'Lồng ghép tự nhiên cả từ "colleague" và "agenda".'
      ],
      model_answer: 'Two colleagues are reviewing the meeting agenda on a laptop in the conference room.'
    },
    {
      title: 'TOEIC Writing Part 2 · Phản hồi email chậm giao hàng',
      toeic_part: 'WRITING_PART_2',
      level: 'B1',
      access_tier: 'PRO',
      is_reference: true,
      collection_id: financeCol.id,
      min_words: 60,
      max_words: 150,
      target_keywords: ['shipment', 'confirm', 'inventory'],
      prompt_text:
        'Đọc yêu cầu từ khách hàng: "Our store still has not received shipment #402 needed for this weekend sale. Please let us know when it will arrive and how you will handle the delay." Hãy viết email phản hồi chuyên nghiệp giải quyết đủ 2 câu hỏi và dùng đủ từ khóa.',
      outline_hints: [
        'Lời chào & xin lỗi ngắn gọn vì sự chậm trễ lô hàng.',
        'Xác nhận lịch giao mới (confirm) và giải thích kế hoạch hỗ trợ tồn kho (inventory).'
      ],
      model_answer:
        'Dear Retail Partner, Thank you for contacting us regarding shipment #402. We sincerely apologize for the delay caused by regional customs inspection. I would like to confirm that your delivery will arrive at your store tomorrow at 9:00 AM. In the meantime, our logistics team has reserved backup inventory and waived expedited shipping fees so your weekend promotion runs smoothly. Best regards, Customer Operations.'
    },
    {
      title: 'TOEIC Writing Part 3 · Bài luận về làm việc kết hợp (Hybrid Work)',
      toeic_part: 'WRITING_PART_3',
      level: 'B2',
      access_tier: 'PRO',
      is_reference: true,
      collection_id: contractCol.id,
      min_words: 120,
      max_words: 260,
      target_keywords: ['efficient', 'colleague', 'agreement', 'comply'],
      prompt_text:
        'Many companies now allow employees to work from home two days a week. Do you agree or disagree that hybrid work improves long-term productivity? Write a structured opinion paragraph/essay using the target keywords.',
      outline_hints: [
        'Mở bài: Nêu rõ quan điểm đồng ý hoặc phản đối.',
        'Thân bài: Đưa 2 luận điểm kèm ví dụ về hiệu suất (efficient) và phối hợp đồng nghiệp (colleague).',
        'Kết luận: Tóm tắt lại lợi ích nếu tuân thủ thỏa thuận rõ ràng (agreement, comply).'
      ],
      model_answer:
        'I strongly agree that a hybrid work schedule improves long-term productivity for modern organizations. First, working remotely two days a week allows employees to complete analytical tasks more efficiently without daily commuting fatigue. Second, spending three days in the office preserves spontaneous collaboration with colleagues and strengthens team trust. However, clear guidelines are essential: when departments establish a transparent remote-work agreement and comply with core communication hours, companies achieve both higher employee satisfaction and stronger business results.'
    }
  ];

  for (const wp of toeicWritingPrompts) {
    const existing = await prisma.writing_prompts.findFirst({ where: { title: wp.title, is_delete: '0' } });
    if (!existing) {
      await prisma.writing_prompts.create({ data: { ...wp, is_delete: '0' } });
    } else {
      await prisma.writing_prompts.update({ where: { id: existing.id }, data: { ...wp, is_delete: '0' } });
    }
  }

  const speakingPromptsData = [
    {
      collection_id: travelCol.id,
      toeic_part: 'SPEAKING_PART_1',
      title: 'Speaking Part 1 · Read Aloud: Airport Boarding Notice',
      level: 'A2',
      access_tier: 'FREE',
      is_reference: true,
      prep_seconds: 30,
      speak_seconds: 45,
      target_keywords: ['boarding', 'departure', 'confirm'],
      prompt_text:
        'Good morning, passengers traveling on Flight 408 to Tokyo. Please confirm your seat assignment and have your boarding pass ready before proceeding to Departure Gate 9. Priority boarding will begin in ten minutes.',
      sample_answer:
        'Good morning, passengers traveling on Flight 408 to Tokyo. Please confirm your seat assignment and have your boarding pass ready before proceeding to Departure Gate 9. Priority boarding will begin in ten minutes.'
    },
    {
      collection_id: travelCol.id,
      toeic_part: 'SPEAKING_PART_2',
      title: 'Speaking Part 2 · Describe a Picture: Airport Departure Hall',
      level: 'B1',
      access_tier: 'FREE',
      is_reference: true,
      image_url: '/uploads/toeic/airport-departure.svg',
      prep_seconds: 30,
      speak_seconds: 45,
      target_keywords: ['departure', 'boarding', 'itinerary'],
      prompt_text:
        'Miêu tả chi tiết bức tranh khu vực sảnh khởi hành sân bay trong 45 giây (vị trí nhân vật, bảng lịch bay, hành lý và hoạt động chính).',
      sample_answer:
        'In this picture, two travelers are standing inside an airport departure hall beneath a large flight schedule monitor. One passenger is holding rolling luggage while checking the boarding gate and travel itinerary.'
    },
    {
      collection_id: officeCol.id,
      toeic_part: 'SPEAKING_PART_3',
      title: 'Speaking Part 3 · Respond to Workplace Questions',
      level: 'B1',
      access_tier: 'PRO',
      is_reference: true,
      prep_seconds: 15,
      speak_seconds: 30,
      target_keywords: ['agenda', 'efficient', 'colleague'],
      prompt_text:
        'How do you usually prepare before attending an important team meeting, and how does preparation help your colleagues work more efficiently?',
      sample_answer:
        'Before an important meeting, I always review the agenda and note key questions for my colleagues. Preparing in advance keeps the discussion focused and helps our team make decisions much more efficiently.'
    },
    {
      collection_id: officeCol.id,
      toeic_part: 'SPEAKING_PART_4',
      title: 'Speaking Part 4 · Respond Using Conference Schedule',
      level: 'B1',
      access_tier: 'PRO',
      is_reference: true,
      prep_seconds: 30,
      speak_seconds: 45,
      target_keywords: ['schedule', 'confirm', 'supervise'],
      context_text:
        'Annual Operations Workshop · Room B204\n09:00 AM - Opening Keynote (Ms. Linh Tran)\n10:30 AM - Logistics Automation Panel (Mr. David Park)\n01:30 PM - Budget Review Session (Finance Team)',
      prompt_text:
        'Một đồng nghiệp gọi hỏi lịch hội thảo buổi sáng và diễn giả phiên 10:30 AM là ai. Hãy trả lời đầy đủ dựa trên bảng thông tin.',
      sample_answer:
        'Good morning! I can confirm our workshop takes place in Room B204. The opening keynote starts at 9:00 AM with Ms. Linh Tran, followed by the Logistics Automation Panel at 10:30 AM led by Mr. David Park.'
    },
    {
      collection_id: financeCol.id,
      toeic_part: 'SPEAKING_PART_5',
      title: 'Speaking Part 5 · Propose a Solution: Delayed Shipment',
      level: 'B2',
      access_tier: 'PRO',
      is_reference: true,
      prep_seconds: 30,
      speak_seconds: 60,
      target_keywords: ['shipment', 'invoice', 'reimburse'],
      prompt_text:
        'Bạn là quản lý kho: một khách hàng lớn phàn nàn lô hàng bị giao trễ 2 ngày khiến sự kiện khai trương bị ảnh hưởng. Hãy đưa ra lời xin lỗi và giải pháp khắc phục cụ thể trong 60 giây.',
      sample_answer:
        'Hello, this is the logistics manager calling regarding your delayed shipment. I sincerely apologize for the inconvenience before your store opening. I have already arranged an express courier for tomorrow morning, and we will adjust your invoice and reimburse the express delivery fee immediately.'
    }
  ];

  for (const sp of speakingPromptsData) {
    const existing = await prisma.speaking_prompts.findFirst({ where: { title: sp.title, is_delete: '0' } });
    if (!existing) {
      await prisma.speaking_prompts.create({ data: { ...sp, is_delete: '0' } });
    } else {
      await prisma.speaking_prompts.update({ where: { id: existing.id }, data: { ...sp, is_delete: '0' } });
    }
  }

  const existingErrorLog = await prisma.user_error_logs.findFirst({
    where: { user_id: learner.id, resolved: false }
  });
  if (!existingErrorLog) {
    await prisma.user_error_logs.createMany({
      data: [
        {
          user_id: learner.id,
          skill: 'READING',
          toeic_part: 'PART_5',
          error_category: 'GRAMMAR',
          error_pattern: 'Nhầm trạng từ (-ly) và tính từ bổ nghĩa động từ',
          source_type: 'QUIZ',
          occurrence_count: 2,
          detail: { grammarPoint: 'Word Family (-tion / -ive / -ly)', example: 'process invoices efficiently' }
        },
        {
          user_id: learner.id,
          skill: 'LISTENING',
          toeic_part: 'PART_3',
          error_category: 'DICTATION',
          error_pattern: 'Nghe sót cụm danh từ ghép (renewal clause)',
          source_type: 'DICTATION',
          occurrence_count: 1,
          detail: { missedTokens: ['renewal', 'clause'] }
        }
      ]
    });
  }

  await seedFoundationUnits(prisma);
}

module.exports = { seedToeicFourSkills };
