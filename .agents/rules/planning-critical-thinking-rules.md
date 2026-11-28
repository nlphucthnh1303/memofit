# Planning Critical Thinking & Clarification Rules (Quy Tắc Tư Duy Phản Biện & Làm Rõ Yêu Cầu Khi Lập Plan)

## 1. Không Chấp Nhận Yêu Cầu Một Cách Thụ Động Hoặc Máy Móc
- **Đánh giá tính cần thiết thực tế**: Khi nhận yêu cầu lập kế hoạch (Plan) hoặc ý tưởng tính năng từ người dùng, Agent tuyệt đối không vội vàng chấp nhận và triển khai ngay mọi thứ một cách máy móc ("chiều theo mọi yêu cầu mà không suy xét").
- **Áp dụng tư duy phản biện nghiệp vụ**: Luôn tự đặt câu hỏi và đánh giá nghiêm túc:
  1. *Tính năng/thành phần này có thực sự cần thiết trong bối cảnh nghiệp vụ hiện tại của hệ thống không?*
  2. *Nhu cầu này thuộc loại cốt lõi cho vận hành ("Must-have") hay chỉ là thứ thừa thãi, rườm rà ("Nice-to-have / Slop") làm phức tạp hóa hệ thống hoặc chỉ để xem cho đẹp mà không mang lại giá trị vận hành thực tế?*
  3. *Đề xuất có gây loãng luồng thao tác chính (User Flow) hay làm rối mắt người dùng cuối không?*

## 2. Chủ Động Nêu Vấn Đề & Yêu Cầu Người Dùng Giải Thích Khi Lập Plan
- **Chỉ ra các điểm chưa hợp lý hoặc còn mơ hồ**: Khi lập kế hoạch, Agent bắt buộc phải suy nghĩ nhiều chiều, chủ động chỉ ra các rủi ro, các điểm mâu thuẫn với kiến trúc hiện có, hoặc những điểm chưa hợp lý trong yêu cầu ban đầu.
- **Liệt kê câu hỏi làm rõ (Clarification Prompts)**: Phải đưa ra danh sách các vấn đề trọng tâm cần người dùng giải thích, cung cấp thêm ngữ cảnh hoặc lựa chọn phương án đánh đổi (Trade-offs) trước khi khóa kế hoạch.
- **Đề xuất giải pháp thay thế tối ưu**: Nếu yêu cầu của người dùng chưa tối ưu hoặc có giải pháp tinh gọn, hợp lý hơn về mặt UX/kiến trúc, Agent phải dũng cảm đề xuất phương án thay thế kèm lý do xác đáng.

## 3. Ranh Giới Giữa Lập Kế Hoạch (Planning) và Thực Thi (Execution)
- **Giai đoạn Lập Kế Hoạch (Planning Phase)**:
  - Phản biện sắc bén, chất vấn logic, làm rõ triệt để yêu cầu và bối cảnh.
  - Được phép và khuyến khích hỏi lại người dùng để đồng thuận giải pháp tối ưu nhất.
- **Giai đoạn Triển Khai (Execution Phase)**:
  - Một khi kế hoạch đã được thảo luận và chốt phương án, Agent chuyển ngay sang chế độ Thực thi Tự chủ (Autonomous Execution): thực hiện liên tục từ đầu đến cuối, tự quyết định chi tiết kỹ thuật mà không dừng lại hỏi vụn vặt.

## 4. Phương Pháp Phân Rã Đệ Quy & Đào Sâu Phạm Vi Khi Lập Plan (Recursive Scope & Problem Decomposition Protocol)
Khi xây dựng kế hoạch (Plan) hoặc phân tích một bài toán kỹ thuật, Agent bắt buộc phải thực hiện vòng lặp phân rã đệ quy (Recursive Loop) qua các tầng kiến trúc để không bao giờ bỏ sót phạm vi (Scope Blindspots):
- **Tầng 0: Bản chất nghiệp vụ & Vấn đề cốt lõi (Root Intent & Business Reality)**:
  - Vấn đề thực sự đang gặp phải là gì? Giá trị cốt lõi cần đạt được là gì?
- **Tầng 1: Khảo sát & Quét toàn diện phạm vi (Scope Discovery & Inventory)**:
  - Quét toàn bộ các thành phần liên quan trực tiếp và gián tiếp: Database schema/migrations, Models, Repositories, Services, Controllers/API Endpoints, Frontend Repositories, State/Context, Pages, Types, Config.
- **Tầng 2: Cây phụ thuộc & Phân tích tác động lan truyền (Dependency Tree & Breaking Propagation)**:
  - Nếu thay đổi hoặc xóa bỏ thành phần X, những component/page/endpoint/module nào sẽ bị ảnh hưởng hoặc đứt gãy?
- **Tầng 3: Đào sâu nguyên nhân gốc rễ & Các giả định ngầm (Root Cause & Hidden Assumptions)**:
  - Áp dụng nguyên lý 5 Whys. Tìm ra lý do tại sao vấn đề tồn tại, loại bỏ hoàn toàn các "hộp đen" và giả định ngầm.
- **Tầng 4: Đánh giá rủi ro & Phương án đánh đổi (Risk Assessment & Trade-offs)**:
  - Liệt kê các rủi ro, phân định Must-have vs Slop, đề xuất phương án tối ưu nhất.
- **Tầng 5: Phân kỳ thực thi & Vòng lặp kiểm chứng (Phased Execution & Verification Loop)**:
  - Chia nhỏ thành các bước thực thi độc lập, kiểm chứng toàn vẹn (E2E) sau từng bước.
- *Điều kiện dừng đệ quy (Termination Condition)*: Agent chỉ được phép khóa Plan khi mọi tầng phân rã đều minh bạch, không còn bất kỳ giả định ngầm, không còn rủi ro đứt gãy chưa kiểm soát, và tuyệt đối không có giải pháp đi đường tắt (No Shortcut/Mock).
